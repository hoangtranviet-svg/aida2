// Bảng vẽ biểu đồ tương tác cho "Phòng số liệu" (Địa lí 11): HS kéo cột / điểm / ranh giới miền / ranh giới hình quạt
// đến đúng giá trị, bật đủ các yếu tố hoàn thiện (tên, chú giải, số liệu, đơn vị, khoảng cách năm, bán kính) rồi kiểm tra.
const NS = 'http://www.w3.org/2000/svg';
export const PAL = ['#1f6f98', '#e0782a', '#2c9a6a', '#8e5bb5', '#c9a227', '#b4442f'];
const W = 760, H = 430, L = 78, R = 682, T = 58, B = 338;
export const fmt = (v, dp = 1) => { if (v == null || isNaN(v)) return '–'; const s = Math.abs(v).toFixed(dp).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (v < 0 ? '-' : '') + s.join(','); };
const dpOf = arr => Math.max(0, ...arr.map(v => { const s = String(v); return s.includes('.') ? s.split('.')[1].length : 0; }));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function nice(lo, hi) { // thang chia đẹp
  if (hi === lo) hi = lo + 1;
  const raw = (hi - lo) / 5, p = 10 ** Math.floor(Math.log10(raw)); const st = [1, 2, 2.5, 5, 10].map(k => k * p).find(s => s >= raw) || 10 * p;
  return { min: Math.floor(lo / st) * st, max: Math.ceil(hi / st - 1e-9) * st, step: st };
}
// Các yếu tố hoàn thiện biểu đồ cần bật
export function finishes(ex) {
  const c = ex.chart, k = ex.kind, F = [['title', 'Tên biểu đồ']];
  const multi = k === 'pie' || k === 'stack' || k === 'area' || c.series.length > 1; if (multi) F.push(['legend', 'Chú giải']);
  F.push(['labels', 'Ghi số liệu lên biểu đồ']);
  if (k !== 'pie') F.push(['units', 'Đơn vị ở trục tung, tên trục hoành']);
  if (needProp(ex)) F.push(['prop', 'Khoảng cách năm đúng tỉ lệ']);
  if (k === 'pie' && c.pies.some(p => p.r !== 1)) F.push(['radius', 'Bán kính các hình tròn theo tỉ lệ đã tính']);
  return F;
}
export function needProp(ex) {
  const xn = ex.chart.xn; if (!xn || !['line', 'area', 'combo'].includes(ex.kind)) return false;
  const d = xn.slice(1).map((v, i) => v - xn[i]); return d.some(x => x !== d[0]);
}
// Danh sách "tay nắm" HS phải kéo: giá trị đích
export function targets(ex) {
  const c = ex.chart, k = ex.kind, H = [];
  if (k === 'pie') c.pies.forEach((p, pi) => { let s = 0; p.v.slice(0, -1).forEach((v, j) => { s += v; H.push({ p: pi, j, t: +s.toFixed(2) }); }); });
  else if (k === 'stack' || k === 'area') c.x.forEach((_, i) => { let s = 0; c.series.slice(0, -1).forEach((se, j) => { s += se.v[i]; H.push({ i, j, t: +s.toFixed(2) }); }); });
  else if (k === 'stackv') { c.x.forEach((_, i) => { let s = 0; c.series.forEach((se, j) => { if (se.t === 'line') return; s += se.v[i]; H.push({ i, j, t: +s.toFixed(4), st: 1 }); }); }); c.series.forEach((se, j) => { if (se.t === 'line') se.v.forEach((v, i) => H.push({ i, j, t: v })); }); }
  else c.series.forEach((se, j) => se.v.forEach((v, i) => H.push({ i, j, t: v })));
  return H;
}
function axes(ex) { // trục tung: [trục trái, trục phải]
  const c = ex.chart;
  if (ex.kind === 'pie' || ex.kind === 'stack' || ex.kind === 'area') return [{ min: 0, max: 100, step: 20 }];
  if (ex.kind === 'stackv') { const tot = c.x.map((_, i) => c.series.filter(s => s.t !== 'line').reduce((t, s) => t + s.v[i], 0)); const A = [nice(0, Math.max(...tot) * 1.1)]; const ln = c.series.filter(s => s.t === 'line').flatMap(s => s.v); if (ln.length) A.push(nice(0, Math.max(...ln) * 1.08)); return A; }
  return [0, 1].filter(a => c.series.some(s => (s.ax || 0) === a)).map(a => { const v = c.series.filter(s => (s.ax || 0) === a).flatMap(s => s.v); return nice(Math.min(0, ...v), Math.max(...v) * 1.08); });
}

export function mountChart(host, ex, st, onChange) {
  const c = ex.chart, k = ex.kind, AX = axes(ex), HD = targets(ex), FIN = finishes(ex);
  st.vals ||= HD.map(h => (k === 'pie' || k === 'stack' || k === 'area') ? null : 0);
  if (k === 'pie' || k === 'stack' || k === 'area') { // khởi đầu chia đều
    st.vals = st.vals.map((v, n) => { if (v != null) return v; const h = HD[n]; const parts = k === 'pie' ? c.pies[h.p].v.length : c.series.length; return +((h.j + 1) * 100 / parts).toFixed(1); });
  }
  if (k === 'stackv') { const nb = c.series.filter(s => s.t !== 'line').length; let q = 0; st.vals = st.vals.map((v, n) => { const h = HD[n]; if (!h.st) return v; if (st.vals.length === HD.length && st.vals.some((x, m) => HD[m].st && x)) return v; q = (q % nb) + 1; return +(AX[0].max * .45 * q / nb).toFixed(4); }); }
  st.tog ||= {};
  const snapOf = a => { const r = a.max - a.min; const p = 10 ** Math.floor(Math.log10(r / 300)); return p; };
  const xs = () => {
    const n = c.x.length, prop = st.tog.prop && c.xn;
    if (prop) { const a = c.xn[0], b = c.xn[n - 1], pad = 34; return c.xn.map(v => L + pad + (v - a) / (b - a) * (R - L - 2 * pad)); }
    return c.x.map((_, i) => L + (i + .5) * (R - L) / n);
  };
  const axOf = h => (k === 'stack' || k === 'area' || h.st ? 0 : (c.series[h.j].ax || 0));
  const Y = (v, a = 0) => { const A = AX[a]; return B - (v - A.min) / (A.max - A.min) * (B - T); };
  const V = (y, a = 0) => { const A = AX[a]; return A.min + (B - y) / (B - T) * (A.max - A.min); };
  let drag = null, focusN = -1, mark = null;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'hl-chart'); svg.setAttribute('role', 'application');
  svg.setAttribute('aria-label', 'Bảng vẽ biểu đồ: dùng chuột hoặc phím mũi tên để chỉnh giá trị');
  host.innerHTML = ''; host.appendChild(svg);

  function draw() {
    const o = []; const tg = st.tog;
    const ok = n => mark ? (mark[n] ? ' ok' : ' no') : '';
    if (tg.title) { const t = c.title; let a = t, b = ''; if (t.length > 88) { let cut = t.indexOf(' (năm'); if (cut < 0) cut = t.lastIndexOf(', giai đoạn'); if (cut < 0 || cut < 40) cut = t.lastIndexOf(' ', Math.ceil(t.length / 2)); a = t.slice(0, cut + (t[cut] === ',' ? 1 : 0)); b = t.slice(cut + 1).trim(); }
      o.push(b ? `<text x="${W / 2}" y="16" text-anchor="middle" class="t-title">${esc(a)}<tspan x="${W / 2}" dy="17">${esc(b)}</tspan></text>` : `<text x="${W / 2}" y="22" text-anchor="middle" class="t-title">${esc(a)}</text>`); }
    if (k === 'pie') drawPie(o, ok); else drawXY(o, ok);
    if (tg.legend) { // chú giải
      const names = k === 'pie' ? c.names : c.series.map(s => s.n); let x = 0; const items = names.map((n, j) => { const w = 26 + n.length * 6.3; const it = { n, j, x, w }; x += w + 14; return it; });
      const x0 = Math.max(10, (W - x + 14) / 2), y = H - 22;
      items.forEach(it => { const line = k !== 'pie' && c.series[it.j]?.t === 'line'; o.push(line ? `<line x1="${x0 + it.x}" y1="${y - 4}" x2="${x0 + it.x + 18}" y2="${y - 4}" stroke="${PAL[it.j]}" stroke-width="2.5"/><circle cx="${x0 + it.x + 9}" cy="${y - 4}" r="3.5" fill="${PAL[it.j]}"/>` : `<rect x="${x0 + it.x}" y="${y - 11}" width="16" height="12" rx="2" fill="${PAL[it.j]}"/>`, `<text x="${x0 + it.x + 22}" y="${y}" class="t-leg">${esc(it.n)}</text>`); });
    }
    svg.innerHTML = o.join('');
  }
  function drawXY(o, ok) {
    const X = xs(), tg = st.tog, n = c.x.length;
    AX.forEach((A, a) => { // lưới + nhãn trục
      for (let v = A.min; v <= A.max + 1e-9; v += A.step) { const y = Y(v, a); if (a === 0) o.push(`<line x1="${L}" y1="${y}" x2="${R}" y2="${y}" class="grid${Math.abs(v) < 1e-9 ? ' zero' : ''}"/>`); o.push(`<text x="${a ? R + 8 : L - 8}" y="${y + 4}" text-anchor="${a ? 'start' : 'end'}" class="t-ax">${fmt(+v.toFixed(6), dpOf([A.step]))}</text>`); }
      o.push(`<line x1="${a ? R : L}" y1="${T - 12}" x2="${a ? R : L}" y2="${B}" class="axis"/>`);
      if (tg.units) o.push(`<text x="${a ? R : L}" y="${T - 20}" text-anchor="${a ? 'end' : 'start'}" class="t-unit">${esc(c.u[a] || c.u[0])}</text>`);
    });
    o.push(`<line x1="${L}" y1="${Y(0)}" x2="${R + 8}" y2="${Y(0)}" class="axis"/>`);
    if (tg.units) o.push(`<text x="${R + 10}" y="${B + 30}" text-anchor="end" class="t-unit">${c.xn ? 'Năm' : ''}</text>`);
    let lastX = -99, alt = 0; c.x.forEach((x, i) => { alt = X[i] - lastX < 36 ? 1 - alt : 0; lastX = X[i]; o.push(`<text x="${X[i]}" y="${B + 18 + alt * 13}" text-anchor="middle" class="t-x">${esc(x.length > 16 ? x.split(' (')[0] : x)}</text>`); });
    const gap = n > 1 ? Math.min(...X.slice(1).map((x, i) => x - X[i])) : R - L;
    if (k === 'stack' || k === 'area') {
      const bw = Math.min(54, gap * .55); const ns = c.series.length; const base = i => [0, ...HD.map((h, m) => h.i === i ? st.vals[m] : null).filter(v => v != null), 100];
      if (k === 'stack') c.x.forEach((_, i) => { const b = base(i); for (let j = 0; j < ns; j++) { const y0 = Y(b[j]), y1 = Y(Math.max(b[j], b[j + 1])); o.push(`<rect x="${X[i] - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(0, y0 - y1)}" fill="${PAL[j]}" opacity=".88"/>`); if (tg.labels && y0 - y1 > 11) o.push(`<text x="${X[i]}" y="${(y0 + y1) / 2 + 4}" text-anchor="middle" class="t-in">${fmt(b[j + 1] - b[j])}</text>`); } });
      else { const B_ = c.x.map((_, i) => base(i)); for (let j = 0; j < ns; j++) { const top = X.map((x, i) => `${x},${Y(B_[i][j + 1])}`), bot = X.map((x, i) => `${x},${Y(B_[i][j])}`).reverse(); o.push(`<polygon points="${[...top, ...bot].join(' ')}" fill="${PAL[j]}" opacity=".85"/>`); if (tg.labels) X.forEach((x, i) => { const y0 = Y(B_[i][j]), y1 = Y(B_[i][j + 1]); const d = Math.min(7, (y0 - y1) / 2 - 8), sg = i < n - 1 && X[i + 1] - x < 46 ? -d : i > 0 && x - X[i - 1] < 46 ? d : 0; if (y0 - y1 > 11) o.push(`<text x="${x + (i === 0 ? 4 : i === n - 1 ? -4 : 0)}" y="${(y0 + y1) / 2 + 4 + sg}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" class="t-in">${fmt(B_[i][j + 1] - B_[i][j], dpOf(c.series[j].v))}</text>`); }); } o.push(`<line x1="${X[0]}" y1="${T}" x2="${X[0]}" y2="${B}" class="axis"/><line x1="${X[n - 1]}" y1="${T}" x2="${X[n - 1]}" y2="${B}" class="axis"/>`); }
      HD.forEach((h, m) => o.push(handle(m, X[h.i], Y(st.vals[m]), ok(m), `${c.x[h.i]}: ranh giới ${h.j + 1}`)));
      return;
    }
    if (k === 'stackv') {
      const bw = Math.min(54, gap * .55);
      c.x.forEach((_, i) => { const hs = HD.map((h, m) => [h, m]).filter(([h]) => h.st && h.i === i); let prev = 0;
        hs.forEach(([h, m]) => { const v = st.vals[m], y0 = Y(prev), y1 = Y(Math.max(prev, v)); o.push(`<rect x="${X[i] - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(0, y0 - y1)}" fill="${PAL[h.j]}" opacity=".9"/>`); if (tg.labels && y0 - y1 > 12) o.push(`<text x="${X[i]}" y="${(y0 + y1) / 2 + 4}" text-anchor="middle" class="t-in">${fmt(v - prev, dpOf(c.series[h.j].v))}</text>`); prev = Math.max(prev, v); });
        if (tg.labels && hs.length) o.push(`<text x="${X[i]}" y="${Y(prev) - 9}" text-anchor="middle" class="t-val">${fmt(prev, dpOf(c.series.filter(s => s.t !== 'line').flatMap(s => s.v)))}</text>`);
        hs.forEach(([h, m]) => o.push(handle(m, X[i], Y(st.vals[m]), ok(m), `${c.x[i]}: ranh giới ${h.j + 1} (cộng dồn)`))); });
    }
    const bars = k === 'stackv' ? [] : c.series.map((s, j) => [s, j]).filter(([s]) => s.t !== 'line'); const nb = bars.length; const bw = Math.min(46, gap * .7 / Math.max(1, nb));
    HD.forEach((h, m) => { const se = c.series[h.j]; if (se.t === 'line' || h.st) return; const bi = bars.findIndex(([, j]) => j === h.j); const a = se.ax || 0; const x = X[h.i] + (bi - (nb - 1) / 2) * bw; const v = st.vals[m]; const y = Y(v, a), y0 = Y(0, a);
      o.push(`<rect x="${x - bw / 2 + 1}" y="${Math.min(y, y0)}" width="${bw - 2}" height="${Math.abs(y0 - y)}" fill="${PAL[h.j]}" opacity=".9"/>`);
      if (tg.labels) o.push(`<text x="${x}" y="${v >= 0 ? y - 9 : y + 17}" text-anchor="middle" class="t-val">${fmt(v, dpOf(se.v))}</text>`);
      o.push(handle(m, x, y, ok(m), `${c.x[h.i]} – ${se.n}`)); });
    // dàn nhãn các đường tại cùng một năm: điểm trên cùng ghi phía trên, điểm dưới cùng ghi phía dưới, điểm kẹp giữa ghi sang bên; trùng nhau (năm gốc 100%) chỉ ghi một nhãn
    const LY = {}, LX = {}, HIDE = {}; c.x.forEach((_, i) => { const ls = HD.map((h, m) => [h, m]).filter(([h]) => h.i === i && c.series[h.j].t === 'line'); if (ls.length < 2) return; const ys = ls.map(([h, m]) => [m, Y(st.vals[m], c.series[h.j].ax || 0)]).sort((p, q) => p[1] - q[1]);
      const nL = ys.length, gp = i > 0 ? X[i] - X[i - 1] : 999, gn = i < n - 1 ? X[i + 1] - X[i] : 999;
      if (ys[nL - 1][1] - ys[0][1] < 2) { ys.forEach(([m], r) => { if (r) HIDE[m] = 1; else LY[m] = ys[0][1] - 10; }); return; }
      ys.forEach(([m, y], r) => { const up = r > 0 && y - ys[r - 1][1] < 26, dn = r < nL - 1 && ys[r + 1][1] - y < 26; let ly;
        if (up && dn) { const sd = gn >= gp ? 1 : -1; LX[m] = sd; ly = y + 4; } else if (up || (r === nL - 1 && r > 0)) ly = y + 20; else ly = y - 10;
        const prev = ys.slice(0, r).map(([q]) => q).filter(q => LX[q] == null && LY[q] != null).pop(); if (LX[m] == null && prev != null && ly < LY[prev] + 13) ly = LY[prev] + 13; LY[m] = ly; }); });
    c.series.forEach((se, j) => { if (se.t !== 'line') return; const a = se.ax || 0; const pts = HD.map((h, m) => [h, m]).filter(([h]) => h.j === j);
      o.push(`<polyline points="${pts.map(([h, m]) => `${X[h.i]},${Y(st.vals[m], a)}`).join(' ')}" fill="none" stroke="${PAL[j]}" stroke-width="2.5"/>`);
      let px = -99, flip = 0; pts.forEach(([h, m]) => { const y = Y(st.vals[m], a); flip = X[h.i] - px < 40 ? 1 - flip : 0; px = X[h.i]; { const bt = HD.map((g, n) => [g, n]).filter(([g]) => g.i === h.i && c.series[g.j].t !== 'line'); if (bt.length) { const ty = Math.min(...bt.map(([g, n]) => Y(st.vals[n], k === 'stackv' ? 0 : (c.series[g.j].ax || 0)))) - 9; if (Math.abs(ty - (y - 10)) < 20) flip = 1; } } if (tg.labels && !HIDE[m]) o.push(`<text x="${X[h.i] + (LX[m] ? LX[m] * 11 : 0)}" y="${LY[m] != null ? LY[m] : flip ? y + 20 : y - 10}" text-anchor="${LX[m] ? (LX[m] > 0 ? 'start' : 'end') : 'middle'}" class="t-val l">${fmt(st.vals[m], dpOf(se.v))}</text>`); o.push(handle(m, X[h.i], y, ok(m), `${c.x[h.i]} – ${se.n}`, true)); }); });
  }
  function pieGeo() {
    const np = c.pies.length, slot = (R - L + 60) / np, rmax = Math.max(...c.pies.map(p => st.tog.radius ? p.r : 1));
    const base = Math.min(105, slot / 2 - 26) / rmax;
    return c.pies.map((p, i) => ({ cx: L - 30 + slot * (i + .5), cy: 196, r: base * (st.tog.radius ? p.r : 1) }));
  }
  function drawPie(o, ok) {
    const G = pieGeo(), tg = st.tog;
    c.pies.forEach((p, pi) => { const g = G[pi]; const cum = [0, ...HD.map((h, m) => h.p === pi ? st.vals[m] : null).filter(v => v != null), 100];
      const pt = (v, rr = g.r) => { const a = v / 100 * 2 * Math.PI - Math.PI / 2; return [g.cx + rr * Math.cos(a), g.cy + rr * Math.sin(a)]; };
      for (let j = 0; j < cum.length - 1; j++) { const a0 = cum[j], a1 = Math.max(cum[j], cum[j + 1]); if (a1 - a0 <= 0) continue; const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
        o.push(a1 - a0 >= 99.99 ? `<circle cx="${g.cx}" cy="${g.cy}" r="${g.r}" fill="${PAL[j]}"/>` : `<path d="M${g.cx},${g.cy} L${x0},${y0} A${g.r},${g.r} 0 ${a1 - a0 > 50 ? 1 : 0} 1 ${x1},${y1} Z" fill="${PAL[j]}" stroke="#fff" stroke-width="1.2"/>`);
        if (tg.labels && a1 - a0 > 3) { const out = a1 - a0 < 9 || g.r < 72; const [lx, ly] = pt((a0 + a1) / 2, out ? g.r + (g.r < 72 ? 22 : 16) : g.r * .64); o.push(`<text x="${lx}" y="${ly + 4}" text-anchor="middle" class="${out ? 't-val' : 't-in'}">${fmt(a1 - a0, dpOf(p.v))}</text>`); } }
      o.push(`<circle cx="${g.cx}" cy="${g.cy}" r="${g.r}" fill="none" class="pie-o"/><line x1="${g.cx}" y1="${g.cy}" x2="${g.cx}" y2="${g.cy - g.r}" class="pie-12"/>`);
      o.push(`<text x="${g.cx}" y="${g.cy + g.r + 26}" text-anchor="middle" class="t-x b">${esc(p.lab)}</text>`);
      HD.forEach((h, m) => { if (h.p !== pi) return; const [x, y] = pt(st.vals[m]); o.push(handle(m, x, y, ok(m), `${p.lab}: ranh giới ${h.j + 1}`)); }); });
    if (tg.units) o.push(`<text x="${W - 12}" y="${H - 40}" text-anchor="end" class="t-unit">Đơn vị: %</text>`);
  }
  function handle(m, x, y, cls, label, round) {
    const on = m === focusN ? ' on' : '';
    return `<g class="hd${cls}${on}" data-n="${m}" tabindex="0" role="slider" aria-label="${esc(label)}" aria-valuenow="${st.vals[m]}"><circle cx="${x}" cy="${y}" r="15" class="hit"/>${round ? `<circle cx="${x}" cy="${y}" r="6.5" class="knob"/>` : `<rect x="${x - 9}" y="${y - 5}" width="18" height="10" rx="3" class="knob"/>`}${on ? `<text x="${x}" y="${y - 16}" text-anchor="middle" class="t-tip">${fmt(st.vals[m], k === 'pie' || k === 'stack' || k === 'area' ? 1 : dpOf(c.series[HD[m].j]?.v || [1]))}</text>` : ''}</g>`;
  }
  // tương tác
  const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  function setFrom(m, x, y) {
    const h = HD[m]; let v;
    if (k === 'pie') { const g = pieGeo()[h.p]; let a = Math.atan2(y - g.cy, x - g.cx) + Math.PI / 2; if (a < 0) a += 2 * Math.PI; v = a / (2 * Math.PI) * 100; }
    else v = V(y, axOf(h));
    const A = k === 'pie' ? { min: 0, max: 100 } : AX[axOf(h)]; const sn = k === 'pie' || k === 'stack' || k === 'area' ? .1 : snapOf(A);
    v = Math.round(v / sn) * sn; v = Math.max(A.min, Math.min(A.max, v));
    if (h.st) { const sib = HD.map((g, n) => [g, n]).filter(([g]) => g.st && g.i === h.i); const me = sib.findIndex(([, n]) => n === m); const lo = me > 0 ? st.vals[sib[me - 1][1]] : 0, hi = me < sib.length - 1 ? st.vals[sib[me + 1][1]] : A.max; v = Math.max(lo, Math.min(hi, v)); }
    if (k === 'pie' || k === 'stack' || k === 'area') { const sib = HD.map((g, n) => [g, n]).filter(([g]) => (k === 'pie' ? g.p === h.p : g.i === h.i)); const me = sib.findIndex(([, n]) => n === m); const lo = me > 0 ? st.vals[sib[me - 1][1]] : 0, hi = me < sib.length - 1 ? st.vals[sib[me + 1][1]] : 100; v = Math.max(lo, Math.min(hi, v)); }
    st.vals[m] = +v.toFixed(4); mark = null;
  }
  svg.addEventListener('pointerdown', e => { const g = e.target.closest('.hd'); if (!g) return; drag = +g.dataset.n; focusN = drag; svg.setPointerCapture(e.pointerId); e.preventDefault(); draw(); });
  svg.addEventListener('pointermove', e => { if (drag == null) return; const [x, y] = pt(e); setFrom(drag, x, y); draw(); });
  const up = () => { if (drag == null) return; drag = null; draw(); onChange?.(); svg.querySelector(`.hd[data-n="${focusN}"]`)?.focus({ preventScroll: true }); };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('focusin', e => { const g = e.target.closest('.hd'); if (g && +g.dataset.n !== focusN) { focusN = +g.dataset.n; draw(); svg.querySelector(`.hd[data-n="${focusN}"]`)?.focus({ preventScroll: true }); } });
  svg.addEventListener('keydown', e => {
    const g = e.target.closest('.hd'); if (!g) return; const m = +g.dataset.n; const h = HD[m];
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return; e.preventDefault();
    const A = k === 'pie' ? { min: 0, max: 100 } : AX[axOf(h)]; const sn = k === 'pie' || k === 'stack' || k === 'area' ? .1 : snapOf(A);
    const d = (e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : -1) * sn * (e.shiftKey ? 50 : 5);
    if (k === 'pie') { st.vals[m] = Math.max(0, Math.min(100, +(st.vals[m] + d).toFixed(4))); } else { const y = Y(st.vals[m] + d, axOf(h)); setFrom(m, 0, y); }
    mark = null; draw(); onChange?.(); svg.querySelector(`.hd[data-n="${m}"]`)?.focus({ preventScroll: true });
  });
  draw();
  return {
    redraw: draw,
    check() { // trả về {ratio, fin, ok}
      const tol = h => { if (k === 'pie' || k === 'stack' || k === 'area') return 1.6; const A = AX[axOf(h)]; return (A.max - A.min) * .02; };
      mark = HD.map((h, m) => Math.abs(st.vals[m] - h.t) <= tol(h)); draw();
      const r = mark.filter(Boolean).length / HD.length; const fr = FIN.filter(([q]) => st.tog[q]).length / FIN.length;
      return { ratio: r, fin: fr, ok: r === 1 && fr === 1, miss: FIN.filter(([q]) => !st.tog[q]).map(([, t]) => t) };
    },
    reveal() { st.vals = HD.map(h => h.t); FIN.forEach(([q]) => (st.tog[q] = true)); mark = HD.map(() => true); draw(); },
    clearMark() { mark = null; draw(); },
    n: HD.length,
  };
}

// Biểu đồ mẫu tĩnh (dùng cho GV xem nhanh, bản đồ kể chuyện…)
export function miniBars(ch, color = '#1f6f98') {
  const n = ch.l.length, w = 460, rh = 26, h = n * rh + 16, lw = 170, mx = Math.max(...ch.v.map(Math.abs)), neg = ch.v.some(v => v < 0); const z = neg ? lw + (w - lw - 50) / 2 : lw; const sc = (neg ? (w - lw - 50) / 2 : w - lw - 60) / mx;
  return `<svg viewBox="0 0 ${w} ${h}" class="hl-mini" role="img" aria-label="${esc(ch.t)}">${ch.l.map((l, i) => { const v = ch.v[i], y = 8 + i * rh, bw = Math.abs(v) * sc; return `<text x="${lw - 8}" y="${y + 16}" text-anchor="end" class="t-x">${esc(l.length > 26 ? l.split(' (')[0] : l)}</text><rect x="${v < 0 ? z - bw : z}" y="${y + 4}" width="${bw}" height="16" rx="3" fill="${v < 0 ? '#b4442f' : color}"/><text x="${v < 0 ? z - bw - 4 : z + bw + 4}" y="${y + 16}" text-anchor="${v < 0 ? 'end' : 'start'}" class="t-val">${fmt(v)}</text>`; }).join('')}<line x1="${z}" y1="4" x2="${z}" y2="${h - 4}" class="axis"/></svg>`;
}
