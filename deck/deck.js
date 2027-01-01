// AIDA 2.0 – bộ máy trình chiếu bài giảng (slide) trên web.
// Hai chế độ: "Trình chiếu" (GV dạy trên lớp: hiện từng ý, ghi chú cho GV, ẩn đáp án) và "Tự học" (HS xem, trả lời câu hỏi nhanh).
// Gửi dấu vết học tập lên trang cha theo cùng giao thức với phòng thí nghiệm 3D (source: 'aida-lab').
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const L = ['A', 'B', 'C', 'D'];

export async function runDeck(id) {
  const q = new URLSearchParams(location.search);
  const embedded = q.has('embed'); // nhúng trong trang học của HS
  if (embedded) document.body.classList.add('embed');
  let present = q.get('mode') === 'present' && !embedded;
  let def;
  try { def = (await import(`./decks/${id}.js?v=20270102a`)).default; } catch (e) { $('#loading').textContent = 'Không tìm thấy bài giảng “' + id + '”.'; return; }
  // bài có nội dung phiếu học tập: thêm dạy học 4 nhóm, đồng hồ, nhãn ghi phiếu
  try { const g = id.split('-')[0], m = await import(`./spec/${g}.js?v=20270102a`); if (m.default[id] && !q.has('goc')) (await import('./lop.js?v=20270102a')).lop(def, m.default[id]); } catch (e) { console.error('lop', e); }
  await Promise.all([def.css || []].flat().map(u => new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; l.onload = l.onerror = ok; document.head.append(l); })));   // kiểu riêng của bài
  document.title = def.title + ' – AIDA 2.0';
  $('#bar h1').textContent = def.title;
  if (def.pptx && !embedded) { const a = document.createElement('a'); a.className = 'btn'; a.href = def.pptx; a.download = ''; a.textContent = 'Tải PPTX'; a.title = 'Tải tệp PowerPoint gốc'; $('#fullBtn').before(a); if (q.has('ppt')) setTimeout(() => a.click(), 900); } $('#bar .code').textContent = def.code;
  const S = def.slides; const N = S.length; let cur = 0, frag = 0;
  const seen = new Set(), answered = {}; let completed = false; const t0 = Date.now();

  function track(type, payload = {}) {
    const msg = { source: 'aida-lab', module: def.code, lab: 'deck-' + def.id, type, payload, ts: Date.now() };
    try { if (window.parent !== window) window.parent.postMessage(msg, '*'); } catch (e) { /* */ }
  }
  const bucket = i => Math.min(5, Math.floor(i / N * 5) + 1);   // 5 chặng – tương thích cách tính "bước" của module 3D
  const toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 1800); };

  // ---------- dựng slide ----------
  const sc = $('#scaler'); sc.innerHTML = '';
  if (def.theme) { const T = def.theme; for (const [k, v] of Object.entries({ n: T.n, n2: T.n2, y: T.y, b: T.b, bt: T.bt, r: T.r, l: T.l, s1: T.st[0], s2: T.st[1], s3: T.st[2] })) sc.style.setProperty('--t' + k, v); }
  const api = { esc, toast, track, refit: el => { delete el.dataset.fit; el.fills = []; fitText(el); }, answer: (i, ok, extra = {}) => { answered[i] = ok; track('quick_check', { slide: i + 1, correct: ok, ...extra }); paintDots(); checkDone(); } };
  const make = (s, i, n = N) => {
    const el = document.createElement('section'); el.className = 'slide ' + (s.kind === 'cover' ? 'cover ' : '') + (s.kind === 'quiz' || s.kind === 'truefalse' ? 'quiz' : '') + (s.kind === 'eu' ? ' eu ' + (s.cls || '') : '');
    el.innerHTML = KIND[s.kind] ? KIND[s.kind](s, i, def) : `<div class="in">${s.html || ''}</div>`;
    if (s.kind !== 'cover' && s.kind !== 'img' && !s.bare) el.insertAdjacentHTML('beforeend', `<div class="s-foot"><span class="src">${s.src ? 'Nguồn: ' + esc(s.src) : ''}</span><span>${esc(def.short || def.title)} · ${i + 1}/${n}</span></div>`);
    if (s.kind === 'eu') { const w = document.createTreeWalker(el, 4); while (w.nextNode()) { const t = w.currentNode, v = t.data.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0'); if (v !== t.data) t.data = v; } }   // giữ số có dấu cách hàng nghìn trên cùng một dòng
    el.fills = s.fills; el.fillc = s.fillc; return el;
  };
  const els = S.map((s, i) => { const el = make(s, i); sc.append(el); return el; });
  els.forEach((el, i) => { const s = S[i]; MOUNT[s.kind]?.(el, s, i, api); s.mount?.(el, api, i); });
  $('#loading')?.remove();
  (def.links || []).forEach(([tx, href]) => { const a = document.createElement('a'); a.className = 'btn'; a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = tx; (embedded ? $('#nav #count') : $('#fullBtn')).before(a); });
  // tải bài giảng về máy dạng PowerPoint (tạo ngay trên trình duyệt)
  if (!def.pptx && !embedded && S.some(s => s.kind === 'eu')) {
    const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.id = 'pptBtn'; b.textContent = 'Tải PowerPoint'; b.title = 'Tải bài giảng về máy (.pptx), chữ và bảng sửa được'; $('#fullBtn').before(b);
    b.onclick = async () => { b.disabled = true; try { await (await import('./pptx.js?v=20270102a')).exportPptx(def, { make, fit: fitText, toast, host: sc }); } catch (e) { toast('Chưa tải được, thử lại nhé'); } b.disabled = false; };
    if (q.has('ppt')) setTimeout(() => b.click(), 900);
  }

  // ---------- điều hướng ----------
  const frags = i => [...els[i].querySelectorAll('.frag')];
  function show(i, f = 0) {
    document.querySelectorAll('video').forEach(v => { v.pause(); }); const was = els[cur], from = cur;
    cur = Math.max(0, Math.min(N - 1, i)); frag = f;
    els.forEach((el, k) => el.classList.toggle('on', k === cur));
    if (def.fx && was !== els[cur] && ready) trans(was, els[cur], S[Math.max(from, cur)].fx, cur < from);
    frags(cur).forEach((x, k) => x.classList.toggle('shown', !present || k < frag));
    $('#count').textContent = `${cur + 1}/${N}`; $('#prog').style.width = ((cur + 1) / N * 100) + '%';
    $('#prev').disabled = cur === 0 && frag === 0; $('#next').disabled = cur === N - 1 && (!present || frag >= frags(cur).length);
    $('#notes').innerHTML = S[cur].notes ? `<b>Ghi chú cho giáo viên</b><div style="margin-top:6px">${S[cur].notes}</div>` : '<b>Ghi chú cho giáo viên</b><div style="margin-top:6px;opacity:.7">Không có ghi chú cho trang này.</div>';
    if (!seen.has(cur)) { seen.add(cur); track('step', { step: bucket(cur), slide: cur + 1 }); }
    if (S[cur].kind === 'eu') fitText(els[cur]);
    els[cur + 1]?.querySelectorAll('img[loading=lazy]').forEach(m => (m.loading = 'eager'));
    S[cur].onShow?.(els[cur], api);
    paintDots(); checkDone();
    if (!embedded) history.replaceState(null, '', location.pathname + location.search + '#' + def.id + (cur ? '/' + (cur + 1) : ''));
  }
  // hiệu ứng chuyển cảnh: slide cũ nằm lại bên dưới trong lúc slide mới đi vào
  const FX = ['truot', 'mo', 'phong', 'rem', 'lat']; let ready = false, txq = 0;
  function trans(a, b, fx, back) { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; clearTimeout(txq); els.forEach(e => e.classList.remove('bye')); a.classList.add('bye'); sc.dataset.fx = ''; void sc.offsetWidth; sc.dataset.fx = fx || FX[cur % FX.length]; sc.classList.toggle('back', back); txq = setTimeout(() => { a.classList.remove('bye'); sc.dataset.fx = ''; }, 900); }
  function next() { const fs = frags(cur); if (present && frag < fs.length) { frag++; fs.forEach((x, k) => x.classList.toggle('shown', k < frag)); $('#next').disabled = cur === N - 1 && frag >= fs.length; $('#prev').disabled = false; return; } if (cur < N - 1) show(cur + 1, 0); }
  function prev() { if (present && frag > 0) { frag--; frags(cur).forEach((x, k) => x.classList.toggle('shown', k < frag)); return; } if (cur > 0) show(cur - 1, present ? frags(cur - 1).length : 0); }
  const quizIdx = S.map((s, i) => (s.kind === 'quiz' || s.kind === 'truefalse' || s.quiz) ? i : -1).filter(i => i >= 0);
  function checkDone() {
    if (completed) return;
    if (seen.size === N && quizIdx.every(i => i in answered)) { completed = true; track('module_complete', { ms: Date.now() - t0, correct: quizIdx.filter(i => answered[i]).length, total: quizIdx.length }); toast('Em đã hoàn thành bài giảng này!'); }
  }
  function paintDots() {
    $('#dots').innerHTML = S.map((s, k) => `<button type="button" title="${k + 1}. ${esc(s.title || s.kind)}" class="${k === cur ? 'on ' : ''}${seen.has(k) ? 'seen ' : ''}${quizIdx.includes(k) ? 'q' : ''}" data-k="${k}"></button>`).join('');
    $('#dots').querySelectorAll('button').forEach(b => (b.onclick = () => show(+b.dataset.k)));
  }
  $('#next').onclick = next; $('#prev').onclick = prev;
  // mở mô hình 3D ngay trong bài giảng
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-lab]'); if (!b) return; e.stopPropagation(); const o = document.createElement('div'); o.id = 'lab3'; o.innerHTML = `<iframe src="lab.html?m=${b.dataset.lab}&embed=1" title="Mô hình 3D" allow="fullscreen"></iframe><button type="button">✕ Về bài giảng</button>`; o.querySelector('button').onclick = () => o.remove(); document.body.append(o); }, true);
  addEventListener('keydown', e => { const L3 = document.getElementById('lab3'); if (L3) { if (e.key === 'Escape') L3.remove(); return; }
    if (e.target.closest('input,textarea,select')) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') show(0); else if (e.key === 'End') show(N - 1);
    else if (e.key === 'f' || e.key === 'F') full();
    else if ((e.key === 'n' || e.key === 'N') && present) $('#notes').classList.toggle('show');
  });
  let tx = null; $('#stage').addEventListener('touchstart', e => (tx = e.touches[0].clientX), { passive: true });
  $('#stage').addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 60) (dx < 0 ? next : prev)(); tx = null; });
  // HS bấm "xem lại" từ câu luyện tập → chuyển đến chặng tương ứng
  addEventListener('message', e => { const d = e.data || {}; if (d.aida === 'goStep' && d.step) { show(Math.floor((d.step - 1) / 5 * N)); track('review_from_quiz', { step: d.step }); } });

  // ---------- chế độ, toàn màn hình, co giãn ----------
  const modeBtn = $('#mode');
  const setMode = p => { present = p; document.body.classList.toggle('present', p); modeBtn.textContent = p ? 'Chế độ: Trình chiếu' : 'Chế độ: Tự học'; modeBtn.classList.toggle('on', p); $('#notesBtn').hidden = !p; if (!p) $('#notes').classList.remove('show'); show(cur, p ? 0 : 0); };
  modeBtn.onclick = () => { setMode(!present); toast(present ? 'Trình chiếu: bấm → để hiện từng ý, N để xem ghi chú' : 'Tự học: hiện đầy đủ nội dung'); };
  if (embedded) modeBtn.hidden = true;
  $('#notesBtn').onclick = () => $('#notes').classList.toggle('show');
  function full() { const d = document; if (!d.fullscreenElement) d.documentElement.requestFullscreen?.().catch(() => {}); else d.exitFullscreen?.(); }
  $('#fullBtn').onclick = full;
  function fit() { const st = $('#stage'); const k = Math.min((st.clientWidth - 20) / 1600, (st.clientHeight - 20) / 900); sc.style.transform = `translate(-50%, -50%) scale(${k})`; }
  addEventListener('resize', fit); new ResizeObserver(fit).observe($('#stage')); fit();
  track('open', { mode: present ? 'present' : 'study' });
  const start = +(location.hash.split('/')[1] || 1) - 1;
  setMode(present); show(start || 0); ready = true;
  window.AIDA_DECK = { show, next, prev, setMode, def };
}

// chọn cỡ chữ lớn nhất mà nội dung không tràn khung (để đọc rõ từ cuối lớp)
function fitText(el) {
  if (el.dataset.fit) return; const bd = el.querySelector('.bd'); if (!bd) return; const B = [bd, ...el.querySelectorAll('.card,.pan,.pg,.pl,.cl,.col,.col1,.q1.on,.mt,.tfs,.wp-m,.gc,.gst')]; const max = el.querySelector('.qz,.cw,.wide') ? 1.15 : 1.4;
  const over = () => B.some(b => b.offsetParent && (b.scrollHeight > b.clientHeight + 2 || b.scrollWidth > b.clientWidth + 4)) || [...bd.children].some(c => c.offsetTop + c.offsetHeight > bd.offsetTop + bd.clientHeight + 3 && c.offsetParent === bd.offsetParent) || [...el.querySelectorAll('.ev .card')].some(c => c.offsetTop < -2 || c.offsetTop + c.offsetHeight > c.offsetParent.clientHeight + 2) || [...el.querySelectorAll('.kvl b')].some(b => b.scrollWidth > b.clientWidth + 2);
  const run = () => { let f = max; for (; f > .72; f -= .04) { el.style.setProperty('--f', f.toFixed(2)); if (!over()) break; } return f; }; let f = run(); const au = [...el.querySelectorAll('.pf.au,.pgi')]; if (f < 1.02 && au.length) { au.forEach(a => a.remove()); f = run(); } el.dataset.fit = f.toFixed(2); fillGaps(el);
}
// chèn ảnh minh hoạ vào khoảng trống còn lại trong thẻ, cột, dưới biểu đồ (ảnh lấy từ s.fills)
function fillGaps(el) {
  const F = [...(el.fills || [])]; if (!F.length) return; const k = el.getBoundingClientRect().width / (el.offsetWidth || 1600) || 1, MIN = 86;
  const own = el.fillc || [], cs = [...el.querySelectorAll('.core>.card')];   // fc: ảnh chỉ định riêng cho từng thẻ kiến thức
  const put = (box, h) => { const t = document.createElement('div'), me = own[cs.indexOf(box)]; let p = me || F.find(z => !own.includes(z)); if (!p) return; const at = F.indexOf(p); if (at >= 0) F.splice(at, 1); t.innerHTML = p; const f = t.firstElementChild; f.style.cssText = `flex:none;height:${Math.round(h)}px;margin-top:14px`; f.querySelector('img')?.setAttribute('loading', 'eager'); box.append(f); };
  const gap = c => { const cs = getComputedStyle(c), R = c.getBoundingClientRect(), z = [...c.children].filter(x => x.offsetParent && getComputedStyle(x).position !== 'absolute'); if (!z.length) return 0; return (R.bottom - Math.max(...z.map(x => x.getBoundingClientRect().bottom))) / k - parseFloat(cs.paddingBottom); };
  for (const c of el.querySelectorAll('.g2.fill>.card,.gn.fill>.card,.core>.card,.pan,.cl')) { if (!F.length) return; if (c.querySelector('.pf') || !c.offsetParent) continue; if (c.classList.contains('cl')) c.classList.add('pk'); const g = gap(c); const rg = parseFloat(getComputedStyle(c).rowGap) || 0; if (g - rg >= MIN + 14) put(c, Math.min(g - 16 - rg, 470)); else c.classList.remove('pk'); }
  const ch = el.querySelector('.bd>.gn.fill>.figc>svg.ct') && el.querySelector('.bd>.gn.fill'); if (ch) { const fs = [...ch.querySelectorAll('.figc')], used = Math.max(...fs.map(x => { const v = x.querySelector('svg.ct'); if (!v) return 1e4; const b = v.viewBox.baseVal, w = v.getBoundingClientRect().width / k; return Math.min(x.offsetHeight, w * b.height / b.width + 40); })); const g = ch.offsetHeight - used; if (g >= 138) { const d = document.createElement('div'), n = Math.min(3, F.length); d.className = 'sp n' + n; d.style.flexBasis = Math.round(g - 20) + 'px'; d.innerHTML = F.splice(0, n).join(''); ch.after(d); } }
}
// ---------- các kiểu slide ----------
const head = s => `${s.kicker ? `<div class="s-kick">${s.kicker}</div>` : ''}${s.title ? `<h2 class="s-h">${s.title}</h2>` : ''}`;
const bullets = (b, frag = true) => `<ul class="b">${b.map(x => Array.isArray(x) ? `<li class="${frag ? 'frag' : ''}">${x[0]}<ul>${x.slice(1).map(y => `<li>${y}</li>`).join('')}</ul></li>` : `<li class="${frag ? 'frag' : ''}">${x}</li>`).join('')}</ul>`;
window.phatVideo = b => import('./vid.js?v=20270102a').then(m => m.playBtn(b));
const KIND = {
  eu: s => (s.bg || '') + (s.bare ? s.body : `<div class="in">${s.kick ? `<div class="k">${s.kick}</div>` : ''}<h2>${s.title}</h2><div class="bd">${s.body}</div></div>`),
  img: (s, i) => `<img class="full" src="${s.src}" alt="${esc(s.alt || '')}" ${i > 2 ? 'loading="lazy"' : ''} draggable="false">${s.video ? `<button class="vbtn" type="button" onclick="phatVideo(this)">▶ Xem video</button><video class="vid" data-src="${s.video}" controls preload="none" playsinline hidden></video>` : ''}`,
  cover: (s, i, d) => `${s.art || ''}<div class="in"><div class="s-kick">${s.kicker || ''}</div><h1>${s.title}</h1><div class="sub">${s.sub || ''}</div></div><div class="meta">${s.meta || ''}</div>`,
  goals: s => `<div class="in">${head(s)}<div class="s-body">${bullets(s.items, false)}${s.codes ? `<div style="align-self:end">${s.codes.map(c => `<span class="tag">${c}</span>`).join('')}</div>` : ''}</div></div>`,
  content: s => `<div class="in">${head(s)}<div class="s-body ${s.fig ? (s.layout || 'split') : ''}"><div>${s.bullets ? bullets(s.bullets) : ''}${s.after || ''}</div>${s.fig ? `<div style="min-height:0;display:flex;flex-direction:column">${s.fig}</div>` : ''}</div></div>`,
  html: s => `<div class="in">${head(s)}<div class="s-body">${s.body || ''}</div></div>`,
  quiz: (s, i) => `<div class="in">${s.kicker ? `<div class="s-kick">${s.kicker}</div>` : '<div class="s-kick">Câu hỏi nhanh</div>'}<p class="qs">${s.q}</p>
    <div class="qo">${s.a.map((t, k) => `<button type="button" data-k="${k}"><span class="l">${L[k]}</span><span>${t}</span></button>`).join('')}</div>
    <button class="reveal" type="button">Hiện đáp án</button><div class="qx"><b>${L[s.k]}.</b> ${s.x || ''}</div></div>`,
  truefalse: (s, i) => `<div class="in"><div class="s-kick">${s.kicker || 'Đúng hay sai?'}</div><p class="qs" style="margin-bottom:20px">${s.q}</p>
    <div class="ds">${s.items.map((it, k) => `<div class="r" data-k="${k}"><span>${String.fromCharCode(97 + k)}) ${it[0]}</span><button type="button" data-v="1">Đúng</button><button type="button" data-v="0">Sai</button><div class="why">${it[1] ? '✔ Đúng' : '✘ Sai'} – ${it[2] || ''}</div></div>`).join('')}</div>
    <button class="check-btn" type="button">Kiểm tra</button></div>`,
  summary: s => `<div class="in">${head(s)}<div class="mind"><div class="col">${s.left.map(n => `<div class="node frag"><h4>${n[0]}</h4><p>${n[1]}</p></div>`).join('')}</div><div class="core">${s.core}</div><div class="col">${s.right.map(n => `<div class="node frag"><h4>${n[0]}</h4><p>${n[1]}</p></div>`).join('')}</div></div></div>`,
};
const MOUNT = {
  quiz(el, s, i, api) {
    const bs = [...el.querySelectorAll('.qo button')]; const x = el.querySelector('.qx');
    bs.forEach(b => (b.onclick = () => { const k = +b.dataset.k; const ok = k === s.k; bs.forEach(o => { o.disabled = true; if (+o.dataset.k === s.k) o.classList.add('ok'); }); if (!ok) b.classList.add('no'); x.classList.add('show'); api.answer(i, ok, { choice: k }); }));
    el.querySelector('.reveal').onclick = () => { bs.forEach(o => { o.disabled = true; if (+o.dataset.k === s.k) o.classList.add('ok'); }); x.classList.add('show'); };
  },
  truefalse(el, s, i, api) {
    const pick = {}; el.querySelectorAll('.ds .r').forEach(r => r.querySelectorAll('button').forEach(b => (b.onclick = () => { if (el.querySelector('.ds').classList.contains('done')) return; r.querySelectorAll('button').forEach(o => o.classList.toggle('sel', o === b)); pick[r.dataset.k] = +b.dataset.v; })));
    el.querySelector('.check-btn').onclick = () => {
      if (Object.keys(pick).length < s.items.length) { api.toast('Chọn Đúng hoặc Sai cho tất cả các ý'); return; }
      let nOk = 0; el.querySelectorAll('.ds .r').forEach(r => { const it = s.items[r.dataset.k]; const ok = pick[r.dataset.k] === (it[1] ? 1 : 0); if (ok) nOk++; r.classList.add(ok ? 'ok' : 'no'); });
      el.querySelector('.ds').classList.add('done'); el.querySelector('.check-btn').textContent = `Em đúng ${nOk}/${s.items.length} ý`; el.querySelector('.check-btn').disabled = true;
      api.answer(i, nOk === s.items.length, { nOk, n: s.items.length });
    };
  },
};
