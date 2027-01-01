// AIDA 2.0 – xuất bài giảng ra PowerPoint (.pptx) ngay trên máy người dùng.
// Đọc bố cục thật của từng slide trên web rồi dựng lại: chữ, bảng, thẻ là đối tượng PowerPoint sửa được;
// ảnh giữ nguyên kèm tác giả, giấy phép; lược đồ, biểu đồ, biểu tượng là ảnh nét cao.
const PX = 120, PT = .6;   // 1600 px = 13,333 inch → 120 px/inch; 1 px = 0,6 pt
const FONT = 'Arial';
const wait = ms => new Promise(r => setTimeout(r, ms));
const lib = () => new Promise((ok, no) => { if (window.PptxGenJS) return ok(window.PptxGenJS); const s = document.createElement('script'); s.src = 'deck/lib/pptxgen.js?v=20270102b'; s.onload = () => ok(window.PptxGenJS); s.onerror = () => no(new Error('Không tải được bộ tạo PowerPoint.')); document.head.append(s); });

// ---------- màu ----------
const hex = a => a.slice(0, 3).map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
function col(t) {   // → [r, g, b, a] hoặc null
  if (!t || t === 'transparent' || t === 'none') return null; let m = t.match(/^rgba?\(([^)]+)\)/);
  if (m) { const v = m[1].split(/[,/\s]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; }
  m = t.match(/^color\(srgb ([^)]+)\)/); if (m) { const v = m[1].split(/[/\s]+/).filter(Boolean).map(Number); return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1]; }
  if (t[0] === '#') { const h = t.length < 7 ? [...t.slice(1)].map(c => c + c).join('') : t.slice(1); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(1); }
  return null;
}
const stops = g => (g.match(/rgba?\([^)]+\)|color\(srgb [^)]+\)/g) || []).map(col).filter(Boolean);
function fillOf(cs) {
  const g = /gradient/.test(cs.backgroundImage) ? stops(cs.backgroundImage) : []; let c = null;
  if (g.length) c = [0, 1, 2, 3].map(i => g.reduce((s, x) => s + x[i], 0) / g.length); else c = col(cs.backgroundColor);
  return c && c[3] > .04 ? c : null;
}

// ---------- ảnh ----------
const blobs = new Map();
async function getBlob(u) {
  if (!blobs.has(u)) blobs.set(u, (async () => { for (let k = 0; k < 4; k++) { try { const r = await fetch(u, { mode: 'cors' }); if (r.ok) return await r.blob(); if (r.status === 404) return null; } catch (e) { /* thử lại */ } await wait(500 * 2 ** k); } return null; })());
  return blobs.get(u);
}
const bmp = new Map();
async function getImg(u) {
  if (!bmp.has(u)) bmp.set(u, (async () => { const b = await getBlob(u); if (!b) return null; const o = URL.createObjectURL(b); const im = new Image(); im.src = o; try { await im.decode(); return im; } catch (e) { return null; } })());
  return bmp.get(u);
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
function cover(ctx, im, w, h, fit = 'cover') { const iw = im.naturalWidth || 400, ih = im.naturalHeight || 300, k = (fit === 'contain' ? Math.min : Math.max)(w / iw, h / ih); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k); }

const SP = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'paint-order', 'opacity', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'letter-spacing', 'vector-effect', 'display'];
const data = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
const icons = new Map();
async function svgPng(el, w, h, q, jpg) {
  const color = getComputedStyle(el).color, key = el.classList.contains('ic') || w < 160 ? el.innerHTML + color + Math.round(w) : null; if (key && icons.has(key)) return icons.get(key);
  const c = el.cloneNode(true), A = [el, ...el.querySelectorAll('*')], B = [c, ...c.querySelectorAll('*')];
  A.forEach((a, i) => { if (a.closest('defs') || a.tagName === 'svg' && i) return; const cs = getComputedStyle(a); let s = ''; for (const p of SP) { const v = cs.getPropertyValue(p); if (v) s += `${p}:${v};`; } if (a.tagName === 'text' || a.tagName === 'tspan') s += `font-family:${FONT},sans-serif;`; B[i].setAttribute('style', (i ? '' : `color:${color};`) + s); });
  for (const im of c.querySelectorAll('image')) { const u = im.getAttribute('href'); if (u && !u.startsWith('data:')) { const b = await getBlob(new URL(u, location.href).href); if (b) im.setAttribute('href', await data(b)); } }
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w * q); c.setAttribute('height', h * q); c.style.width = c.style.height = c.style.position = '';
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); try { await im.decode(); } catch (e) { return null; } if (c.querySelector('image')) await wait(60);
  const k = canvas(w * q, h * q), x = k.getContext('2d'); if (jpg) { x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); } x.drawImage(im, 0, 0, k.width, k.height); const out = jpg ? k.toDataURL('image/jpeg', .86) : k.toDataURL('image/png'); if (key) icons.set(key, out); return out;
}

// ---------- phần viết tay của phiếu học tập: chụp thành ảnh để giữ đúng kiểu chữ ----------
const CP = 'display position left top right bottom width height min-width min-height max-width box-sizing margin padding border-top border-right border-bottom border-left border-radius border-collapse border-spacing background-color background-image box-shadow color font-family font-size font-weight font-style line-height letter-spacing text-align text-transform text-decoration-line white-space vertical-align flex-direction flex-wrap flex-grow flex-shrink flex-basis align-items align-self align-content justify-content justify-items justify-self place-content gap grid-template-columns grid-template-rows grid-column-start grid-column-end grid-row-start grid-row-end grid-auto-rows table-layout object-fit overflow opacity transform transform-origin z-index fill stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-opacity fill-opacity paint-order text-anchor list-style-type visibility'.split(' ');
let fontTay; const layFont = () => (fontTay ||= (async () => { const V = new URL(import.meta.url).search; let css = await (await fetch(new URL('phieu.css' + V, import.meta.url))).text(); css = (css.match(/@font-face\{[^}]+\}/g) || []).join(''); for (const u of new Set([...css.matchAll(/url\(([^)]+)\)/g)].map(m => m[1]))) { const b = await getBlob(new URL(u, import.meta.url).href); if (b) css = css.replaceAll(`url(${u})`, `url(${await data(b)})`); } return css; })());
async function chupPhieu(el, w, h, q = 1.6) {
  const c = el.cloneNode(true), A = [el, ...el.querySelectorAll('*')], B = [c, ...c.querySelectorAll('*')];
  A.forEach((a, i) => { if (a.closest('defs')) return; const cs = getComputedStyle(a); let s = ''; for (const p of CP) { const v = cs.getPropertyValue(p); if (v && v !== 'none' && v !== 'normal' && v !== 'auto') s += `${p}:${v};`; } if (cs.display === 'none') s += 'display:none;'; if (!i) s += `position:static;margin:0;transform:none;width:${w}px;height:${h}px;`; B[i].removeAttribute('class'); B[i].setAttribute('style', s); });
  for (const im of c.querySelectorAll('image,img')) { const k = im.tagName.toLowerCase() === 'img' ? 'src' : 'href', u = im.getAttribute(k); if (u && !u.startsWith('data:')) { const b = await getBlob(new URL(u, location.href).href); if (b) im.setAttribute(k, await data(b)); } }
  c.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml'); const M = 6, W = w + 2 * M, H = h + 2 * M, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * q}" height="${H * q}" viewBox="${-M} ${-M} ${W} ${H}"><style>${await layFont()}</style><foreignObject x="${-M}" y="${-M}" width="${W}" height="${H}"><div xmlns="http://www.w3.org/1999/xhtml" style="padding:${M}px">${new XMLSerializer().serializeToString(c)}</div></foreignObject></svg>`;
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); try { await im.decode(); } catch (e) { return null; } await wait(90); const k = canvas(W * q, H * q), x = k.getContext('2d'); x.drawImage(im, 0, 0, k.width, k.height); return { d: k.toDataURL('image/png'), m: M };
}

// ---------- nền slide ----------
const bgs = new Map();
async function background(el) {
  const g = el.querySelector(':scope>.bgb'); if (!g) { const c = fillOf(getComputedStyle(el)) || [255, 255, 255, 1]; return { color: hex(c) }; }
  const cs = getComputedStyle(el), v = n => cs.getPropertyValue(n).trim(), full = g.classList.contains('full'), u = (g.querySelector('i')?.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/) || [])[1], key = [u, full, v('--n')].join('|'); if (bgs.has(key)) return bgs.get(key);
  const W = full ? 1440 : 960, H = W * 9 / 16, k = canvas(W, H), x = k.getContext('2d'), n = col(v('--n')) || [20, 60, 120, 1], n2 = col(v('--n2')) || n, s2 = col(v('--ts2')) || [255, 255, 255, 1], l = col(v('--l')) || [238, 243, 255, 1], rgba = (c, a) => `rgba(${c.slice(0, 3).map(Math.round).join()},${a})`;
  let G = x.createLinearGradient(0, 0, W, H); G.addColorStop(0, rgba(full ? n : l, 1)); G.addColorStop(1, full ? rgba(n2, 1) : '#fff'); x.fillStyle = G; x.fillRect(0, 0, W, H);
  const im = u && await getImg(new URL(u, location.href).href);
  if (im && full) cover(x, im, W, H); else if (im) { let a = canvas(24, 14); cover(a.getContext('2d'), im, 24, 14); for (const m of [96, 320]) { const b = canvas(m, m * 9 / 16); b.getContext('2d').imageSmoothingQuality = 'high'; b.getContext('2d').drawImage(a, 0, 0, b.width, b.height); a = b; } x.imageSmoothingQuality = 'high'; x.drawImage(a, -40, -24, W + 80, H + 48); }
  if (full) { if (im) { const d = n.map((c, i) => (i < 3 ? c * .8 : c)); G = x.createLinearGradient(0, 0, W, 0); G.addColorStop(0, rgba(d, .78)); G.addColorStop(.5, rgba(n, .4)); G.addColorStop(1, 'rgba(0,0,0,.05)'); x.fillStyle = G; x.fillRect(0, 0, W, H); G = x.createLinearGradient(0, H, 0, H * .55); G.addColorStop(0, 'rgba(0,0,0,.42)'); G.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = G; x.fillRect(0, 0, W, H); } }
  else { G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, 'rgba(255,255,255,.74)'); G.addColorStop(1, 'rgba(255,255,255,.56)'); x.fillStyle = G; x.fillRect(0, 0, W, H); for (const [cx, cy, r, c, a] of [[W, 0, W * .55, s2, .24], [0, H, W * .6, n2, .28]]) { G = x.createRadialGradient(cx, cy, 0, cx, cy, r); G.addColorStop(0, rgba(c, a)); G.addColorStop(.7, rgba(c, 0)); x.fillStyle = G; x.fillRect(0, 0, W, H); } }
  const o = { data: k.toDataURL('image/jpeg', full ? .84 : .8) }; bgs.set(key, o); return o;
}

// ---------- chữ ----------
const INL = new Set(['B', 'I', 'EM', 'STRONG', 'SPAN', 'SUB', 'SUP', 'U', 'A', 'SMALL', 'BR', 'TSPAN']);
const isInl = e => INL.has(e.tagName) && (e.tagName === 'BR' || (getComputedStyle(e).display === 'inline' && !fillOf(getComputedStyle(e))));
const tcase = (t, cs) => (cs.textTransform === 'uppercase' ? t.toUpperCase() : t);
function style(cs) { const c = col(cs.color) || [30, 40, 60, 1]; return { fontSize: Math.max(6, Math.round(parseFloat(cs.fontSize) * PT * 2) / 2), bold: +cs.fontWeight >= 600, italic: cs.fontStyle === 'italic', color: hex(c), fontFace: FONT }; }
function runs(node, out = []) {
  for (const n of node.childNodes) {
    if (n.nodeType === 3) { const t = n.textContent.replace(/[\s\n]+/g, ' '); if (t.trim() || (t && out.length)) { const p = n.parentElement, cs = getComputedStyle(p); const o = style(cs); if (p.closest('sup')) o.superscript = true; if (p.closest('sub')) o.subscript = true; out.push({ text: tcase(t, cs), options: o }); } }
    else if (n.nodeType === 1) { if (n.tagName === 'BR') { if (out.length) out[out.length - 1].options.breakLine = true; } else if (getComputedStyle(n).display !== 'none') runs(n, out); }
  }
  return out;
}
const trim = r => { if (r.length) { r[0].text = r[0].text.replace(/^ /, ''); r[r.length - 1].text = r[r.length - 1].text.replace(/ $/, ''); } return r.filter(q => q.text); };

// ---------- dựng lại một slide ----------
async function build(sl, el) {
  const R0 = el.getBoundingClientRect(), k = R0.width / 1600; const box = r => ({ x: (r.left - R0.left) / k, y: (r.top - R0.top) / k, w: r.width / k, h: r.height / k }); const I = b => ({ x: b.x / PX, y: b.y / PX, w: Math.max(.01, b.w / PX), h: Math.max(.01, b.h / PX) });
  const rad = cs => parseFloat(cs.borderTopLeftRadius) || 0;
  const shape = (b, c, r, line) => { const m = Math.min(b.w, b.h), pc = r && String(r).includes('%'); const round = r >= m / 2 - 1; sl.addShape(round && Math.abs(b.w - b.h) < 3 ? 'ellipse' : r > 1 ? 'roundRect' : 'rect', { ...I(b), ...(c ? { fill: { color: hex(c), transparency: Math.round((1 - c[3]) * 100) } } : {}), ...(line ? { line } : { line: { type: 'none' } }), ...(r > 1 && !pc ? { rectRadius: Math.min(r, m / 2) / PX } : {}) }); };
  const lineOf = cs => { const w = parseFloat(cs.borderTopWidth), c = col(cs.borderTopColor); return w >= 1 && c && c[3] > .1 && cs.borderTopStyle !== 'none' ? { color: hex(c), width: Math.max(.5, w * PT), transparency: Math.round((1 - c[3]) * 100), ...(cs.borderTopStyle === 'dashed' ? { dashType: 'dash' } : {}) } : null; };
  const put = (rs, b, cs, o = {}) => { if (!rs.length) return; const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3; const fz = parseFloat(cs.fontSize); if (o.lt != null) { const y = o.lt + (lh - 1.15 * fz) / 2 + .905 * fz - .84 * lh; b = { ...b, h: b.y + b.h - y, y }; delete o.lt; } sl.addText(rs, { ...I(b), margin: 0, fontFace: FONT, lineSpacing: Math.round(lh * PT * 10) / 10, valign: 'top', align: { center: 'center', right: 'right', end: 'right' }[cs.textAlign] || 'left', wrap: true, ...o }); };
  const textBlock = e => {   // phần tử chỉ chứa chữ và thẻ nội dòng
    const cs = getComputedStyle(e), rs = trim(runs(e)); if (!rs.length) return; const rg = document.createRange(); rg.selectNodeContents(e); const r = box(rg.getBoundingClientRect()), E = box(e.getBoundingClientRect()), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3; const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
    const ctr = cs.textAlign === 'center' || (/flex|grid/.test(cs.display) && Math.abs((r.x + r.w / 2) - (E.x + E.w / 2)) < 3 && E.w - r.w > 6);
    if (r.h < lh * 1.55) { const pad = 14; put(rs, { x: ctr ? r.x - pad : r.x, y: r.y + r.h / 2 - lh / 2, w: r.w + (ctr ? 2 * pad : pad * 2), h: lh }, cs, { valign: 'middle', wrap: false, align: ctr ? 'center' : cs.textAlign === 'right' ? 'right' : 'left', lineSpacing: undefined }); return; }
    put(rs, { x: E.x + pl, y: r.y, w: E.w - pl - pr + 8, h: r.h + 6 }, cs, { lt: r.y - (lh - 1.15 * parseFloat(cs.fontSize)) / 2, ...(ctr ? { align: 'center' } : {}) });
  };
  const list = ul => {
    const L = [...ul.children].filter(x => getComputedStyle(x).display !== 'none'); if (!L.length) return; const U = box(ul.getBoundingClientRect()), F = box(L[0].getBoundingClientRect()), cs = getComputedStyle(L[0]), Z = L[L.length - 1].getBoundingClientRect(); const mk = col(getComputedStyle(L[0], '::marker').color); const pad = parseFloat(cs.paddingLeft) || 0, ind = Math.max(16, F.x + pad - U.x), out = []; let pb = null;
    for (const li of L) { const rs = trim(runs(li)); if (!rs.length) continue; const b = box(li.getBoundingClientRect()); const gap = pb == null ? 0 : Math.max(0, b.y - pb) * PT; pb = b.y + b.h; rs.forEach(q => Object.assign(q.options, { bullet: { indent: Math.round(ind * PT), ...(mk ? { color: hex(mk) } : {}) }, paraSpaceBefore: Math.round(gap * 10) / 10, breakLine: false })); rs[rs.length - 1].options.breakLine = true; out.push(...rs); }
    put(out, { x: U.x, y: F.y, w: U.w + 6, h: box(Z).y + box(Z).h - F.y + 6 }, cs, { lt: F.y });
  };
  const table = t => {
    const b = box(t.getBoundingClientRect()), rows = [...t.rows]; const cw = [...rows[0].cells].map(c => box(c.getBoundingClientRect()).w / PX), rh = rows.map(r => box(r.getBoundingClientRect()).h / PX); const bw = { type: 'solid', pt: .75, color: 'D5DCE8' }, none = { type: 'none' };
    sl.addTable(rows.map((r, i) => [...r.cells].map(c => { const cs = getComputedStyle(c), f = fillOf(cs) || fillOf(getComputedStyle(r)) || fillOf(getComputedStyle(r.parentElement)) || [255, 255, 255, .8]; return { text: trim(runs(c)), options: { fill: { color: hex(f), transparency: Math.round((1 - f[3]) * 100) }, valign: 'middle', align: cs.textAlign === 'center' ? 'center' : 'left', margin: [3, parseFloat(cs.paddingRight) * PT * .8, 3, parseFloat(cs.paddingLeft) * PT], border: [none, none, i ? bw : none, none], colspan: c.colSpan > 1 ? c.colSpan : undefined } }; })), { x: b.x / PX, y: b.y / PX, w: b.w / PX, colW: cw, rowH: rh, fontFace: FONT });
  };
  const image = async (e, b, r) => {
    const cs = getComputedStyle(e), u = e.currentSrc || e.src, im = u && await getImg(u); if (!im) return; const svg = /\.svg/.test(u), q = svg ? 2 : Math.min(1.35, Math.max(.6, im.naturalWidth / b.w)), c = canvas(b.w * q, b.h * q), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); cover(x, im, c.width, c.height, cs.objectFit === 'contain' ? 'contain' : 'cover');
    sl.addImage({ data: c.toDataURL('image/jpeg', .84), ...I(b), altText: e.alt || '', ...(r > 1 ? { rounding: Math.min(1, r / (Math.min(b.w, b.h) / 2)) } : {}) });
  };
  const SKIP = '.ck-c,.bt,.sd-b,.inp,.bgb,.act,input,.s-foot,.vbtn,video,script,.dots,.qn,button[hidden]';
  async function walk(e) {
    if (e.matches(SKIP)) return; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return; const b = box(e.getBoundingClientRect()); const tag = e.tagName;
    if (e.matches('.ph-o')) { if (b.w > 2 && b.h > 2) { const r = await chupPhieu(e, e.offsetWidth, e.offsetHeight); const z = b.w / e.offsetWidth; if (r) sl.addImage({ data: r.d, ...I({ x: b.x - r.m * z, y: b.y - r.m * z, w: b.w + 2 * r.m * z, h: b.h + 2 * r.m * z }), altText: 'Phiếu học tập' }); } return; }
    if (e.matches('.p9-t')) { const g = e.querySelector('.pg'), r = g && await chupPhieu(g, g.offsetWidth, g.offsetHeight, 1); shape(b, [255, 255, 255, 1], 0, { color: 'C6D3D8', width: .75 }); if (r) sl.addImage({ data: r.d, ...I(b), altText: 'Phiếu học tập' }); return; }
    if (tag === 'IMG') { if (b.w > 2 && b.h > 2) { const p = e.parentElement, pc = getComputedStyle(p); await image(e, b, rad(cs) || (p.matches('.pf,.myst,.pzi') ? rad(pc) : 0)); } return; }
    if (tag === 'svg' || tag === 'SVG') { if (b.w > 2 && b.h > 2) { const mp = e.classList.contains('mp'), r = mp ? rad(getComputedStyle(e.parentElement)) || rad(getComputedStyle(e.closest('.figc') || e)) : 0, d = await svgPng(e, b.w, b.h, mp ? 1.7 : b.w < 160 ? 3 : 2, mp); if (d) sl.addImage({ data: d, ...I(b), ...(r > 1 ? { rounding: Math.min(1, r / (Math.min(b.w, b.h) / 2)) } : {}) }); } return; }
    if (tag === 'TABLE') { table(e); return; }
    if ((tag === 'UL' || tag === 'OL') && !/grid|flex/.test(getComputedStyle(e.firstElementChild || e).display)) { list(e); return; }
    const f = fillOf(cs), ln = lineOf(cs); if (e !== el && (f || ln) && b.w > 1 && b.h > 1) shape(b, f, rad(cs), ln);
    if (e.matches('.k')) { const v = n => col(cs.getPropertyValue(n).trim()); ['--ts1', '--ts2', '--ts3'].forEach((n, i) => { const c = v(n); if (c) shape({ x: b.x + i * 15.3, y: b.y + b.h / 2 - 4, w: 15.4, h: 8 }, c, 0); }); }
    if (e.matches('.pc')) shape({ x: b.x, y: b.y + 26, w: 7, h: b.h - 52 }, e.matches('.no') ? [200, 64, 47, 1] : [31, 138, 85, 1], 0);
    if (e.matches('.tl')) shape({ x: b.x, y: b.y + b.h / 2 - 3, w: b.w, h: 6 }, col(cs.getPropertyValue('--n').trim()) || [30, 60, 120, 1], 0);
    const kids = [...e.children].filter(x => getComputedStyle(x).display !== 'none'), txt = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (e.textContent.trim() && kids.every(isInl) && !kids.some(x => x.querySelector('svg,img'))) { textBlock(e); return; }
    if (txt) {   // chữ xen thẻ khối: gom các đoạn nội dòng liền nhau
      let g = []; const flush = () => { if (!g.length) return; const rg = document.createRange(); rg.setStartBefore(g[0]); rg.setEndAfter(g[g.length - 1]); const r = box(rg.getBoundingClientRect()); const w = document.createElement('span'); const rs = trim(g.flatMap(n => (n.nodeType === 3 ? (() => { const t = n.textContent.replace(/\s+/g, ' '); return t.trim() || t === ' ' ? [{ text: tcase(t, cs), options: style(cs) }] : []; })() : runs(n)))); g = []; if (rs.length && r.w > 1) { const lh = parseFloat(cs.lineHeight) || 28, one = r.h < lh * 1.55; put(rs, { x: r.x, y: r.y, w: r.w + (one ? 28 : 10), h: r.h + 4 }, cs, one ? { wrap: false, valign: 'middle', lineSpacing: undefined, align: 'left' } : { lt: r.y - (lh - 1.15 * parseFloat(cs.fontSize)) / 2 }); } };
      for (const n of e.childNodes) { if (n.nodeType === 3 || (n.nodeType === 1 && isInl(n) && !n.querySelector('svg,img'))) { if (n.nodeType === 3 && !n.textContent.trim() && !g.length) continue; g.push(n); } else { flush(); if (n.nodeType === 1) await walk(n); } } flush(); return;
    }
    const z = x => +getComputedStyle(x).zIndex || 0; for (const c of [...e.children].map((x, i) => [x, i]).sort((p, q) => z(p[0]) - z(q[0]) || p[1] - q[1])) await walk(c[0]);
  }
  sl.background = await background(el); await walk(el);
  for (const ft of el.querySelectorAll(':scope>.s-foot>span')) if (ft.textContent.trim()) textBlock(ft);
}

// ---------- slide tương tác → các trang dạy được trong PowerPoint ----------
const AL = 'ABCD';
function expand(s) {
  const mk = (kick, title, body, o = {}) => ({ kind: 'eu', kick, title, body, bg: s.bg, cls: s.cls, src: s.src, fills: [...(s.fills || [])], fillc: s.fillc, ...o }), ul = a => `<ul class="e">${a.map(t => `<li>${t}</li>`).join('')}</ul>`, x = s.x || {};
  const K = s.kick, card = (n, h, b = '') => `<div class="card tall"><span class="num">${n}</span><b class="nv">${h}</b>${b}</div>`, grid = (a, n = a.length) => `<div class="gn n${n} fill">${a.join('')}</div>`, row = (n, h, b, y) => `<div class="card row"><span class="num ${y ? 'y' : ''}">${n}</span><div class="tx"><b class="nv">${h}</b><p>${b}</p></div></div>`, rows = a => `<div class="gc c2">${a.join('')}</div>`;
  if (s.moi && /data-da="0"/.test(s.body)) return [s, { ...s, kick: 'Đáp án · ' + s.kick, post: el => el.querySelectorAll('[data-da]').forEach(o => (o.dataset.da = 1)) }];
  if (x.words) return [mk(K, s.title, rows(x.words.map(([w, c], i) => row(i + 1, `${[...w.replace(/[\s\-–.]/g, '')].length} chữ cái`, c)))), mk('Đáp án · Khởi động', s.title, rows(x.words.map(([w, c], i) => row(i + 1, w, c, 1))) + `<div class="bar2">Chủ đề bài học: <b>${x.topic}</b></div>`)];
  if (x.mc) { const Q = x.mc.map(([q, a, why], k) => { const p = (k * 3 + q.length) % a.length, o = a.slice(1); o.splice(p, 0, a[0]); return { q, o, p, why }; }), out = []; for (let i = 0; i < Q.length; i += 3) out.push(mk(K, `${s.title} (${i + 1} – ${Math.min(i + 3, Q.length)})`, grid(Q.slice(i, i + 3).map((z, j) => card(i + j + 1, z.q, `<div>${z.o.map((t, m) => `<p><b>${AL[m]}.</b> ${t}</p>`).join('')}</div>`)), 3))); out.push(mk('Đáp án · Khởi động', s.title, rows(Q.map((z, i) => row(i + 1, `${AL[z.p]}. ${z.o[z.p]}`, z.why || '', 1))) + `<div class="bar2">Chủ đề bài học: <b>${x.topic}</b></div>`)); return out; }
  if (x.pics) { const P = (ans) => `<div class="gn n${x.pics.length} fill">${x.pics.map((p, i) => `<div class="card tall hp">${x.fig(p[0], ans)}<b class="nv">${ans ? p[1] : `Hình ${i + 1}: ${[...p[1].replace(/[\s\-–.]/g, '')].length} chữ cái`}</b><p>${p[2]}</p></div>`).join('')}</div>`; return [mk(K, s.title, P(0)), mk('Đáp án · Khởi động', s.title, P(1))]; }
  if (x.clues) return [mk(K, s.title, rows(x.clues.map((c, i) => row(i + 1, `${50 - i * 10} điểm`, c)))), mk('Đáp án · Khởi động', s.title, `<div class="g2 fill"><div class="card">${ul(x.clues)}</div><div class="card dk ct hp">${x.fig || ''}<span class="pill y">Chủ đề bài học</span><h3>${x.topic}</h3></div></div>`)];
  if (x.cross) return [s, mk(K, 'Câu hỏi hàng ngang', rows(x.cross.map(([a, c], i) => row(i + 1, `${[...a.replace(/[\s\-–.]/g, '')].length} chữ cái`, c)))), { ...s, kick: 'Đáp án · Khởi động', post: el => el.querySelector('[data-a=all]')?.click() }];
  if (x.quiz) return [...x.quiz.map((q, k) => ({ ...s, title: `${s.title}: câu ${k + 1}/${x.quiz.length}`, post: el => el.querySelectorAll('.qn button')[k]?.click() })), mk('Đáp án · Luyện tập', s.title, rows(x.quiz.map(([q, a, z, why], i) => row(i + 1, `${AL[z]}. ${a[z]}`, why || '', 1))))];
  if (s.quiz && !s.gm) return [s, { ...s, kick: `Đáp án · ${String(s.kick).split(' · ')[0]}`, post: el => el.querySelector('[data-a=show]')?.click() }];
  return [s];
}

const ascii = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
export async function exportPptx(def, { make, fit, toast, host }) {
  const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-content:center;gap:14px;text-align:center;background:rgba(12,18,34,.94);color:#fff;font:600 19px/1.5 inherit;padding:24px'; ov.innerHTML = '<div id="pxT">Đang chuẩn bị tệp PowerPoint…</div><div style="width:min(420px,80vw);height:10px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden"><div id="pxB" style="height:100%;width:0;background:#ffcd00;transition:width .2s"></div></div><small style="opacity:.7;font-weight:500">Giữ trang này mở, thường mất dưới 1 phút.</small>'; ov.insertAdjacentHTML('beforeend', `<style>.xp,.xp *:not(.ph-o,.ph-o *){font-family:${FONT},sans-serif!important}.xp,.xp *{transition:none!important;animation:none!important}</style>`); document.body.append(ov);
  const say = (t, p) => { ov.querySelector('#pxT').textContent = t; ov.querySelector('#pxB').style.width = p + '%'; };
  try {
    const P = await lib(), px = new P(); px.defineLayout({ name: 'AIDA', width: 1600 / PX, height: 900 / PX }); px.layout = 'AIDA'; px.title = def.title; px.author = 'ThS. Trần Việt Hoàng – AIDA 2.0'; px.company = 'AIDA 2.0'; px.theme = { headFontFace: FONT, bodyFontFace: FONT };
    const S = def.slides.flatMap(expand), N = S.length;
    // tải trước ảnh, tối đa 5 ảnh một lúc
    const urls = [...new Set(S.flatMap(s => [...((s.bg || '') + (s.body || '') + (s.fills || []).slice(0, s.fillc ? 8 : 4).join('')).matchAll(/<img[^>]*src="([^"]+)"|url\('([^']+)'\)/g)].map(m => new URL((m[1] || m[2]).replace(/&amp;/g, '&'), location.href).href)))]; let d = 0; const q = [...urls]; await Promise.all(Array.from({ length: 5 }, async () => { while (q.length) { await getImg(q.shift()); say(`Đang tải ảnh ${++d}/${urls.length}`, d / urls.length * 45); } }));
    for (let i = 0; i < N; i++) {
      const s = S[i], el = make(s, i, N); el.classList.add('on', 'xp'); el.style.animation = 'none'; host.append(el); el.querySelectorAll('.frag').forEach(x => x.classList.add('shown')); el.querySelectorAll('img').forEach(m => (m.loading = 'eager'));
      s.mount?.(el, { toast() {}, track() {}, answer() {}, refit: z => { delete z.dataset.fit; fit(z); } }, 0); if (s.moi) s.onShow?.(el, { toast() {} }, 0); else s.ne?.(el); s.post?.(el); delete el.dataset.fit; fit(el); el.querySelectorAll('.card,.pf,.figc').forEach(x => (x.style.transition = 'none'));
      const sl = px.addSlide(); await build(sl, el); sl.addNotes([s.notes ? String(s.notes).replace(/<[^>]+>/g, ' ') : '', s.src ? 'Nguồn: ' + s.src : '', i === N - 1 ? (def.sources || []).join('\n') : ''].filter(Boolean).join('\n') || ' '); el.remove(); say(`Đang dựng trang ${i + 1}/${N}`, 45 + (i + 1) / N * 50); await wait(0);
    }
    say('Đang đóng gói tệp…', 98); const name = `${ascii(def.short || def.id)}_${ascii(def.title.replace(/^.*?[:·]\s*/, '')).slice(0, 60)}.pptx`; const out = await px.write({ outputType: 'blob' }); if (window.AIDA_PPTX_TEST) { window.AIDA_PPTX_TEST(out, name); } else { const a = document.createElement('a'); a.href = URL.createObjectURL(out); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
    toast('Đã tải tệp PowerPoint về máy');
  } catch (e) { console.error(e); toast('Chưa tạo được tệp: ' + e.message); } finally { ov.remove(); }
}
