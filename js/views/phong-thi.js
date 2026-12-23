// Phòng thi mô phỏng: HSG (120 phút, 20 điểm – đúng khối HS đang học), tốt nghiệp THPT (50 phút, 28 câu – chỉ lớp 12)
// và Đề minh hoạ cho lớp 9, 10, 11, 12 (50 phút: 18 câu ABCD, 4 câu tự luận ngắn, 6 câu tính toán)
// HS: chọn bài/chuyên đề → vào thi ngay, tạo đề tự động, làm lại đề tự luyện, làm đề GV giao. Đồng hồ, tự lưu, đếm số lần rời trang.
// Sau khi nộp: chấm tự động phần trắc nghiệm; tự luận HS tự chấm theo hướng dẫn chấm, GV chấm lại. Phân tích điểm yếu, tiến bộ, xếp hạng.
// Lưu trữ: bài làm = attempt kind 'pt' (nhật kí của HS); tự chấm = attempt kind 'pts'; GV chấm lại = notes/{sid}.pt[id]; đề giao = tests kind 'pt'.
import * as D from '../core/data.js?v=20261223e';
import { $, $$, esc, toast, modal, uid, n1, dtime, dfull, store, toNum } from '../core/util.js?v=20261223e';
import { ic } from '../core/icons.js?v=20261223e';
import { line } from '../core/charts.js?v=20261223e';

const V = new URL(import.meta.url).searchParams.get('v') || '';
const VQ = V ? '?v=' + V : '';
const HSG_G = [9, 10, 11];
const ROOM = {
  hsg: { name: 'Phòng thi học sinh giỏi', short: 'HSG', min: 120, total: 20 },
  thpt: { name: 'Phòng thi tốt nghiệp THPT', short: 'TN THPT', min: 50, total: 10 },
  mh: { name: 'Đề minh hoạ', short: 'Đề minh hoạ', min: 50, total: 10 },
};
const MH_G = [9, 10, 11, 12];
const PART = { mc: 'Trắc nghiệm nhiều phương án lựa chọn', ds: 'Trắc nghiệm đúng/sai', tln: 'Trắc nghiệm trả lời ngắn', tl: 'Tự luận' };
const PART_MH = { mc: 'Trắc nghiệm nhiều phương án lựa chọn', tl: 'Tự luận ngắn', tln: 'Tính toán' };
const partOf = (room, t) => (room === 'mh' && PART_MH[t]) || PART[t];
const orderOf = room => room === 'mh' ? ['mc', 'tl', 'tln'] : ['mc', 'ds', 'tln', 'tl'];
const unitWord = room => room === 'hsg' ? 'bài' : room === 'mh' ? 'phần' : 'chuyên đề';
const DS_RULE = [0, 0.1, 0.25, 0.5, 1];
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const vn = v => String(Math.round(v * 100) / 100).replace('.', ',');
const mmss = ms => { ms = Math.max(0, ms); const h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1e3); return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };
const mins = ms => Math.max(1, Math.round(ms / 6e4)) + ' phút';
let BUSY = false;

// ---------------- dữ liệu ----------------
const cache = {};
const getJ = u => fetch(u + VQ).then(r => { if (!r.ok) throw new Error('Không tải được ' + u); return r.json(); });
function loadHsg(g) {
  return (cache['h' + g] ||= getJ(`hsg/${g}.json`).then(d => {
    const units = d.units.map(u => ({ id: u.id, title: u.title, ch: u.ch })); const Q = {};
    d.units.forEach(u => u.qs.forEach(q => {
      const b = { id: q.id, u: u.id };
      if (q.tn) Object.assign(b, { t: 'mc', h: q.q, a: ['A', 'B', 'C', 'D'].map(k => q.opts[k]), k: 'ABCD'.indexOf(q.key), x: q.exp || '' });
      else if (q.items) Object.assign(b, { t: 'ds', h: q.lead || q.q, st: q.items, k: [...q.dkey].map(c => c === 'Đ'), x: q.exp || '' });
      else if (+q.type === 9) { const m = (q.ans || '').match(/Đáp án:\s*(?:<\/?\w+>\s*)*(-?\d[\d .,]*)/); if (!m) return; Object.assign(b, { t: 'tln', h: q.q, k: m[1].replace(/\s/g, '').replace(/[.,]$/, ''), x: q.ans }); }
      else Object.assign(b, { t: 'tl', h: q.q, ans: q.ans || '', type: +q.type, figs: q.figs || null });
      Q[q.id] = b;
    }));
    return { g, units, chapters: d.chapters, Q };
  }));
}
function loadThpt() {
  return (cache.t ||= getJ('onthi/thpt/bank.json').then(d => {
    const Q = {}; d.qs.forEach(q => (Q[q.id] = { ...q, u: q.cd || null }));
    return { units: d.cds, chapters: d.chapters, de: d.de, Q };
  }));
}
// Đề minh hoạ: câu tự luận ngắn, câu tính toán ở minhhoa/{g}.json; câu ABCD lấy từ ngân hàng của khối (phương án được đảo cố định theo mã câu)
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const mixOpts = q => { const p = shuffle([0, 1, 2, 3], rng(hash(q.id))); return { ...q, a: p.map(i => q.a[i]), k: p.indexOf(q.k) }; };
const NOT_ALONE = /\b(bảng|hình|biểu đồ)\s*\d|(theo|dựa vào|căn cứ|cho) (bảng|hình|biểu đồ)|tính đến năm/i;
function loadMh(g) {
  return (cache['m' + g] ||= getJ(`minhhoa/${g}.json`).then(async d => {
    const Q = {}; const unitOf = n => d.m?.[+n] || null; const put = q => { if (q.u && !Q[q.id]) Q[q.id] = q; };
    d.qs.forEach(q => put(q.t === 'mc' ? mixOpts(q) : q));
    if (g === 10 || g === 11) {
      const list = g === 10 ? [...(await import('../../app/bank.js' + VQ)).BANK, ...(await import('../../app/bank2.js' + VQ)).EXTRA] : (await import('../../app/bank11.js' + VQ)).BANK11;
      list.forEach(q => { const u = unitOf((q.m || '').slice(-2)); const h = `<p>${esc(q.q)}</p>`; const t = q.t || 'mc';
        if (t === 'mc') put(mixOpts({ id: q.id, t, u, h, a: q.a, k: q.k, x: q.x ? `<p>${esc(q.x)}</p>` : '', m: q.m }));
        else if (t === 'tln' && !NOT_ALONE.test(q.q) ) put({ id: q.id, t, u, tol: q.tol || 0, h: `<p>${esc(q.q)}${q.unit && !q.q.includes('(' + q.unit) ? ` <em>(đơn vị: ${esc(q.unit)})</em>` : ''}</p>`, k: String(q.k).replace('.', ','), unit: q.unit, x: `<p>${esc(q.x || '')}</p>` });
        else if (t === 'tlu' && !NOT_ALONE.test(q.q) && q.rubric.length >= 2) put({ id: q.id, t: 'tl', u, h, type: 1, ans: q.rubric.map(r => `<p class="y1">${esc(r.d)}</p>`).join('') }); });
    } else if (g === 12) {
      const B = await loadThpt(); Object.values(B.Q).forEach(q => { const n = (q.src || '').match(/^cd(\d+)$/)?.[1]; if (!n || !['mc', 'tln'].includes(q.t) || NOT_ALONE.test(q.h) || /<(img|table)/.test(q.h)) return; put({ ...(q.t === 'mc' ? mixOpts(q) : q), u: unitOf(n) }); });
    }
    return { g, units: d.units, chapters: d.chapters, de: d.de.map(x => ({ ...x, qs: x.qs.filter(id => Q[id]) })), Q };
  }));
}

// ---------------- sinh đề ----------------
function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s ^= s >>> 16) >>> 0) / 4294967296); }
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// lấy n câu trải đều theo các bài (vòng tròn)
function spread(lists, n, r) { const L = lists.map(x => shuffle(x, r)).filter(x => x.length); const out = []; let i = 0; while (out.length < n && L.some(x => x.length)) { const x = L[i++ % L.length]; if (x.length) out.push(x.shift()); } return out; }
function ptsSplit(total, n, unit = 0.5) { if (!n) return []; const base = Math.floor(total / n / unit) * unit; const p = Array(n).fill(base); let left = Math.round((total - base * n) / unit); for (let i = 0; left > 0; i = (i + 1) % n, left--) p[i] += unit; return p; }

function makeHsg(B, units, seed) {
  const r = rng(seed); const U = units.length ? units : B.units.map(u => u.id);
  const of = t => U.map(u => Object.values(B.Q).filter(q => q.u === u && q.t === t));
  const mc = of('mc'), ds = of('ds'), tln = of('tln');
  const nMC = Math.min(B.g === 9 ? 8 : 12, mc.flat().length), nDS = ds.flat().length >= 2 ? 2 : 0, nTLN = tln.flat().length >= 4 ? 4 : 0;
  const items = [];
  spread(mc, nMC, r).forEach(q => items.push({ qid: q.id, t: 'mc', pts: 0.25 }));
  spread(ds, nDS, r).forEach(q => items.push({ qid: q.id, t: 'ds', pts: 1 }));
  spread(tln, nTLN, r).forEach(q => items.push({ qid: q.id, t: 'tln', pts: 0.5 }));
  const obj = items.reduce((a, it) => a + it.pts, 0);
  // tự luận: đa dạng dạng câu hỏi, 1 câu kĩ năng nếu có
  const TL = U.map(u => shuffle(Object.values(B.Q).filter(q => q.u === u && q.t === 'tl' && q.type !== 7), r)).filter(x => x.length);
  const KN = shuffle(U.flatMap(u => Object.values(B.Q).filter(q => q.u === u && q.t === 'tl' && q.type === 7)), r);
  const nTL = obj >= 5 ? 4 : 5; const kn = KN.length ? 1 : 0; const pick = []; const types = new Set(); let k = 0, guard = 0;
  while (pick.length < nTL - kn && TL.some(x => x.length) && guard++ < 999) { const L = TL[k++ % TL.length]; if (!L.length) continue; const i = L.findIndex(q => !types.has(q.type)); const q = L.splice(i >= 0 ? i : 0, 1)[0]; types.add(q.type); if (types.size >= 5) types.clear(); pick.push(q); }
  if (kn) pick.push(KN[0]);
  const P = ptsSplit(ROOM.hsg.total - obj, pick.length);
  pick.forEach((q, i) => items.push({ qid: q.id, t: 'tl', pts: P[i] }));
  return items;
}
function makeThpt(B, units, seed) {
  const r = rng(seed); const U = units.length ? units : B.units.map(u => u.id);
  const of = t => U.map(u => Object.values(B.Q).filter(q => q.u === u && q.src === u && q.t === t));
  const items = [];
  spread(of('mc'), 18, r).forEach(q => items.push({ qid: q.id, t: 'mc', pts: 0.25 }));
  spread(of('ds'), 4, r).forEach(q => items.push({ qid: q.id, t: 'ds', pts: 1 }));
  spread(of('tln'), 6, r).forEach(q => items.push({ qid: q.id, t: 'tln', pts: 0.25 }));
  return items;
}
function makeMh(B, units, seed) {
  const r = rng(seed); const U = B.units.filter(u => !units.length || units.includes(u.id)); const all = Object.values(B.Q);
  const pool = (u, t) => shuffle(all.filter(q => q.u === u.id && q.t === t), r); const items = [];
  // 18 câu ABCD theo tỉ trọng từng phần; tránh hai câu cùng một mục tiêu khi còn câu khác
  const sum = U.reduce((a, u) => a + u.n, 0) || 1; const L = U.map(u => pool(u, 'mc')); const want = U.map(u => Math.max(1, Math.round(u.n / sum * 18)));
  const mc = []; const key = q => q.id.replace(/-(Q|mc)?\d+$/, ''); const seen = new Set();
  const take = i => { if (!L[i].length) return false; let j = L[i].findIndex(q => !seen.has(key(q))); if (j < 0) j = 0; const q = L[i].splice(j, 1)[0]; seen.add(key(q)); mc.push([i, q]); return true; };
  want.forEach((n, i) => { while (n-- > 0 && mc.length < 18) if (!take(i)) break; });
  for (let i = 0, g = 0; mc.length < 18 && g < 400; g++, i = (i + 1) % U.length) take(i);
  mc.sort((a, b) => a[0] - b[0]).forEach(([, q]) => items.push({ qid: q.id, t: 'mc', pts: 0.25 }));
  spread(shuffle(U, r).map(u => pool(u, 'tl')), 4, r).forEach(q => items.push({ qid: q.id, t: 'tl', pts: 1 }));
  spread(shuffle(U, r).map(u => pool(u, 'tln')), 6, r).forEach(q => items.push({ qid: q.id, t: 'tln', pts: 0.25 }));
  return items;
}
const makeOf = (R, units, seed) => R.room === 'thpt' ? makeThpt(R.B, units, seed) : R.room === 'mh' ? makeMh(R.B, units, seed) : makeHsg(R.B, units, seed);
const deItems = (B, de) => de.qs.map(id => ({ qid: id, t: B.Q[id].t, pts: ['ds', 'tl'].includes(B.Q[id].t) ? 1 : 0.25 }));
const maxOf = items => items.reduce((a, it) => a + it.pts, 0);

// ---------------- chấm ----------------
function gradeObj(q, a, pts) {
  if (!q) return 0;
  if (a == null || a === '' || (Array.isArray(a) && a.every(v => v == null))) return 0;
  if (q.t === 'mc') return +a === q.k ? pts : 0;
  if (q.t === 'ds') { const n = q.k.filter((v, i) => a[i] != null && a[i] === v).length; return +(pts * DS_RULE[n]).toFixed(3); }
  if (q.t === 'tln') { const x = toNum(a), k = toNum(q.k); return x != null && k != null && Math.abs(x - k) <= (q.tol || 0) + 1e-9 ? pts : 0; }
  return 0;
}
const answered = (it, a) => { if (a == null || a === '') return false; if (it.t === 'ds') return Array.isArray(a) && a.every(v => v != null); if (it.t === 'tl') return !!(a.tx || '').trim() || !!a.ch?.k; return true; };

// gom các lần thi của một HS (kèm điểm tự chấm, điểm GV chấm lại)
function attemptsOf(c, sid) {
  const A = (c.attempts || []).filter(a => a.s === sid); const self = {};
  A.filter(a => a.kind === 'pts').forEach(a => { if (!self[a.id] || self[a.id].ts < a.ts) self[a.id] = a; });
  const gvg = c.notes?.[sid]?.pt || {};
  const seen = new Set(); return A.filter(a => a.kind === 'pt' && !seen.has(a.id) && seen.add(a.id)).map(a => finalOf(a, self[a.id]?.self || null, gvg[a.id] || null)).sort((x, y) => y.end - x.end);
}
function finalOf(a, self, gv) {
  let obj = 0, tl = 0, max = 0, pend = 0; const tlIt = a.items.filter(it => it.t === 'tl');
  a.items.forEach(it => { max += it.pts; if (it.t !== 'tl') obj += a.auto?.[it.qid] || 0; });
  tlIt.forEach(it => { const g = gv?.tl?.[it.qid] ?? self?.[it.qid]; if (g == null) pend++; else tl += +g; });
  const score = obj + tl; return { ...a, self, gv, obj, tl, max, pend, score, s10: score / max * 10, graded: gv ? 'gv' : self ? 'self' : tlIt.length ? 'none' : 'auto' };
}

// ---------------- biểu đồ trong câu kĩ năng ----------------
const CHT = { cot: 'Cột', cotchong: 'Cột chồng', duong: 'Đường', tron: 'Tròn', mien: 'Miền', kethop: 'Kết hợp cột và đường' };
const lc = s => s ? s[0].toLowerCase() + s.slice(1) : s;
function figEx(q) {
  const f = q.figs?.length === 1 ? q.figs[0] : null; if (!f) return null;
  const x = (f.x || []).map(String); const xn = (f.x || []).map(Number); const numX = xn.every(v => v > 1000 && v < 3000);
  let kind, chart;
  if (f.type === 'tron') { kind = 'pie'; chart = { pies: f.pies.map(p => ({ lab: p.n, v: p.v, r: 1 })), names: f.parts, u: ['%'], title: 'Biểu đồ ' + lc(f.title.replace(/\s*\(%\)\s*$/, '')) }; }
  else if (f.type === 'kethop') { kind = 'combo'; chart = { x, xn: numX ? xn : null, series: [{ n: f.bar.n, v: f.bar.v, ax: 0, t: 'bar' }, { n: f.line.n, v: f.line.v, ax: 1, t: 'line' }], u: [lc(f.bar.unit), lc(f.line.unit)], title: 'Biểu đồ ' + lc(f.title) }; }
  else {
    const sum100 = f.s.length > 1 && x.every((_, i) => Math.abs(f.s.reduce((a, s) => a + s.v[i], 0) - 100) < 0.6);
    kind = { cot: 'bar', duong: 'line', mien: 'area', cotchong: sum100 ? 'stack' : 'stackv' }[f.type];
    chart = { x, xn: numX && ['line', 'area'].includes(kind) ? xn : null, series: f.s.map(s => ({ n: s.n, v: s.v, ax: 0, t: kind === 'line' ? 'line' : 'bar' })), u: [lc(f.unit || '')], title: 'Biểu đồ ' + lc(f.title) };
  }
  if (!kind) return null;
  return { id: q.id, kind, chart, key: f.type };
}

// ---------------- hiển thị câu hỏi ----------------
function qBlock(q, it, no, ans, mode, extra = '') {
  const rv = mode === 'review'; const pts = `<span class="tag">${vn(it.pts)} điểm</span>`;
  let body = '';
  if (q.t === 'mc') body = `<div class="opts">${q.a.map((t, i) => { const sel = ans != null && +ans === i; let cls = sel ? 'sel' : ''; if (rv) { if (i === q.k) cls = 'ok'; else if (sel) cls = 'no'; } return `<button type="button" class="opt ${cls}" data-mc="${i}" ${rv ? 'disabled' : ''}><span class="l">${'ABCD'[i]}</span><span>${esc(t)}</span></button>`; }).join('')}</div>`;
  else if (q.t === 'ds') body = `<div style="margin-top:8px">${q.st.map((s, i) => { const v = ans?.[i]; return `<div class="ds-row"><b class="mono">${'abcd'[i]})</b><span>${esc(s)}${rv ? ` <span class="pill ${q.k[i] ? 'p-good' : 'p-bad'} plain">${q.k[i] ? 'Đúng' : 'Sai'}</span>` : ''}</span><div class="seg" role="group"><button type="button" data-ds="${i}" data-v="1" class="${v === true ? 'on' + (rv ? (q.k[i] ? ' ok' : ' no') : '') : ''}" ${rv ? 'disabled' : ''}>Đúng</button><button type="button" data-ds="${i}" data-v="0" class="${v === false ? 'on' + (rv ? (!q.k[i] ? ' ok' : ' no') : '') : ''}" ${rv ? 'disabled' : ''}>Sai</button></div></div>`; }).join('')}</div>`;
  else if (q.t === 'tln') body = `<div class="row" style="margin-top:12px;gap:10px"><input class="inp mono pt-tln" data-tln inputmode="decimal" placeholder="Ghi số, ví dụ 12,5" value="${esc(ans ?? '')}" ${rv ? 'disabled' : ''}>${q.unit ? `<span class="muted">${esc(q.unit)}</span>` : ''}${rv ? `<span class="pill p-good plain">Đáp án: ${esc(q.k)}</span>` : ''}</div>`;
  else body = rv ? `<div class="pt-mine"><div class="lab">Bài làm của em</div><div class="pt-tx">${esc(ans?.tx || '') || '<span class="muted">(bỏ trống)</span>'}</div></div>` : `<textarea class="inp pt-ta" data-tl rows="10" placeholder="${esc(q.id.startsWith('mh') || q.id.includes('-TU') ? 'Trả lời ngắn gọn 4 – 6 dòng, đủ các ý chính…' : 'Trình bày bài làm: ý lớn – ý nhỏ, có số liệu dẫn chứng…')}">${esc(ans?.tx || '')}</textarea>`;
  let res = '';
  if (rv && q.t !== 'tl') { const g = gradeObj(q, ans, it.pts); res = `<div class="row" style="margin-top:8px;gap:6px">${!answered(it, ans) ? '<span class="pill p-lock">Bỏ trống</span>' : g >= it.pts - 1e-9 ? '<span class="pill p-good">Đúng</span>' : g > 0 ? `<span class="pill p-warn">Đúng ${q.k.filter((v, i) => ans?.[i] === v).length}/4 ý</span>` : '<span class="pill p-bad">Sai</span>'}<span class="muted" style="font-size:12.5px">${vn(g)}/${vn(it.pts)} điểm</span></div>${q.x ? `<div class="explain">${q.x}</div>` : ''}`; }
  return `<div class="q pt-q" id="q-${no}" data-qid="${esc(q.id)}" data-no="${no}"><div class="q-h"><b>Câu ${no}</b>${pts}${mode === 'answer' ? `<button type="button" class="pt-flag" data-flag="${no}" title="Đánh dấu để xem lại">${ic('pin')} Xem lại</button>` : ''}</div><div class="q-stem pt-stem hsg-rich">${q.h}</div>${body}${extra}${res}</div>`;
}

// ================= VIEW =================
export default {
  title: 'Phòng thi mô phỏng',
  onData: why => !BUSY && !why?.silent,
  async render(el, ctx, p) {
    BUSY = false;
    const u = D.me(); const c = D.cls(); const gv = u.role === 'gv';
    if (!c) { el.innerHTML = `<div class="empty">${ic('users')}<b>Chưa có lớp</b></div>`; return; }
    const roomOf = g => g === 12 ? 'thpt' : HSG_G.includes(g) ? 'hsg' : null;
    const pick = gv || !!c.open; // lớp trải nghiệm công khai: HS chọn phòng HSG 9, 10, 11 hoặc TN THPT
    const base = roomOf(c.grade); // phòng thi chính của khối; đề minh hoạ mở cho mọi khối 9 – 12
    let room = pick ? (p.room || base || 'hsg') : p.room === 'mh' && MH_G.includes(c.grade) ? 'mh' : base;
    let g = room === 'hsg' ? (pick && HSG_G.includes(+p.g) ? +p.g : HSG_G.includes(c.grade) ? c.grade : 9) : room === 'mh' ? (pick && MH_G.includes(+p.g) ? +p.g : MH_G.includes(c.grade) ? c.grade : 10) : 12;
    // xem lại / làm tiếp một bài: lấy đúng phòng và khối của bài đó
    const src = p.view ? attemptsOf(c, p.sid || u.uid).find(x => x.id === p.view) : p.run ? store.get(draftKey(u.uid, p.run))?.exam : null;
    if (src && (pick || src.room === room || src.room === base || (src.room === 'mh' && src.g === c.grade))) { room = src.room; g = src.room === 'thpt' ? 12 : src.g; }
    if (!room) { el.innerHTML = `<div class="empty">${ic('lock')}<b>Lớp ${esc(c.name)} chưa có phòng thi</b><span>Phòng thi mở cho lớp 9, 10, 11, 12.</span></div>`; return; }
    el.innerHTML = `<div class="empty">${ic('clock')}<b>Đang mở phòng thi…</b></div>`;
    let B; try { B = room === 'thpt' ? await loadThpt() : room === 'mh' ? await loadMh(g) : await loadHsg(g); } catch (e) { el.innerHTML = `<div class="empty">${ic('alert')}<b>${esc(e.message)}</b></div>`; return; }
    const ctxRoom = { el, ctx, c, u, gv, room, g, B };
    if (p.run) return runExam(ctxRoom, p.run);
    if (p.view) { const a = attemptsOf(c, p.sid || u.uid).find(x => x.id === p.view); if (a) return review(ctxRoom, a, p.sid && p.sid !== u.uid); }
    if (gv) gvLobby(ctxRoom); else lobby(ctxRoom);
    if (room === 'mh' && p.de) { const d = B.de.find(x => x.id === p.de); if (d) startDe(ctxRoom, d); }
  },
};

// ---------------- sảnh (HS) ----------------
function head(R, sub) {
  const RM = ROOM[R.room];
  return `<div class="card pt-hero"><div class="pt-hero-l"><span class="eyebrow">${R.room === 'hsg' ? `Địa lí ${R.g} · Kì thi chọn học sinh giỏi` : R.room === 'mh' ? `Địa lí ${R.g} · Luyện đề` : 'Địa lí 12 · Kì thi tốt nghiệp THPT'}</span><h2>${RM.name}</h2>
    <p class="muted">${R.room === 'hsg' ? `Thời gian làm bài <b>120 phút</b> · thang <b>20 điểm</b> · trắc nghiệm chấm ngay, tự luận em tự chấm theo hướng dẫn chấm rồi thầy/cô chấm lại.` : R.room === 'mh' ? `Thời gian làm bài <b>50 phút</b> · <b>28 câu</b>, thang <b>10 điểm</b>: 18 câu nhiều lựa chọn (4,5 điểm), 4 câu tự luận ngắn (4 điểm), 6 câu tính toán (1,5 điểm). Trắc nghiệm và tính toán chấm ngay; tự luận ngắn em tự chấm theo hướng dẫn rồi thầy/cô chấm lại.` : `Thời gian làm bài <b>50 phút</b> · <b>28 câu</b> đúng cấu trúc của Bộ: 18 câu nhiều lựa chọn, 4 câu đúng/sai, 6 câu trả lời ngắn · chấm ngay theo thang điểm 10.`}</p>${sub || ''}</div>
    <div class="pt-clock" aria-hidden="true">${ic('clock')}<b>${RM.min}</b><span>phút</span></div></div>`;
}
function lobby(R) {
  const { el, ctx, c, u, room, B } = R; const A = attemptsOf(c, u.uid).filter(a => a.room === room && (room === 'thpt' || a.g === R.g));
  const now = Date.now(); const P = (c.ptests || []).filter(t => t.room === room && (room === 'thpt' || t.g === R.g) && t.status !== 'draft');
  const doneT = id => A.find(a => a.tid === id);
  const asg = P.length ? `<section class="card"><div class="hsg-ans-h">${ic('megaphone')} Đề thầy/cô giao</div><div class="pt-list">${P.sort((a, b) => (b.open || 0) - (a.open || 0)).map(t => { const d = doneT(t.id); const st = d ? 'done' : t.open > now ? 'soon' : t.due < now ? 'over' : 'open';
      return `<div class="pt-row"><div style="min-width:0"><b>${esc(t.title)}</b><div class="muted" style="font-size:12.5px">${t.min} phút · mở ${dtime(t.open)} · đóng ${dtime(t.due)}</div></div>
        ${st === 'done' ? `<span class="pill p-good">Đã nộp · ${d.pend ? 'chờ chấm tự luận' : n1(d.s10) + ' điểm'}</span><button class="btn sm" data-view="${d.id}">${ic('eye')} Xem bài</button>` : st === 'open' ? `<button class="btn pri sm" data-asg="${t.id}">${ic('play')} Vào thi</button>` : st === 'soon' ? '<span class="pill p-lock">Chưa đến giờ</span>' : '<span class="pill p-bad">Đã đóng</span>'}
        ${t.released && t.rank ? `<button class="btn sm" data-rank="${t.id}">${ic('grade')} Xếp hạng</button>` : ''}</div>`; }).join('')}</div></section>` : '';
  const de = B.de ? `<div class="card pt-way"><span class="pt-way-ic">${ic('file')}</span><h3>${room === 'mh' ? 'Đề minh hoạ có sẵn' : 'Làm lại đề tự luyện'}</h3><p class="muted">${room === 'mh' ? 'Đề soạn sẵn đủ 18 – 4 – 6 câu, có đáp án, lời giải và hướng dẫn chấm.' : 'Đề hoàn chỉnh 28 câu, có đáp án và lời giải chi tiết.'}</p><div class="pt-de">${B.de.map(d => `<button class="btn sm" data-de="${d.id}">${esc(d.title)}</button>`).join('')}</div></div>` : '';
  const drafts = Object.keys(localStorage).filter(k => k.startsWith(draftKey(u.uid, ''))).map(k => ({ k, d: store.get(k) })).filter(x => x.d?.exam?.room === room && !A.some(a => a.id === x.d.exam.id));
  const resume = drafts.length ? `<section class="card pt-callout">${ic('clock')}<div style="flex:1"><b>Em đang thi dở: ${esc(drafts[0].d.exam.title)}</b><div class="muted" style="font-size:13px">Bắt đầu ${dtime(drafts[0].d.start)} · đồng hồ vẫn chạy, còn ${mmss(drafts[0].d.start + drafts[0].d.exam.min * 6e4 - Date.now())}. Hết giờ, bài được nộp ngay khi em mở lại.</div></div><button class="btn pri" data-resume="${esc(drafts[0].d.exam.id)}">${ic('play')} Tiếp tục làm bài</button></section>` : '';
  const roomSel = R.c.open ? `<p class="muted" style="margin:8px 0 0;font-size:13px">Lớp trải nghiệm: em chọn phòng thi muốn thử</p>${roomBtns(R, 'TN THPT')}`
    : `<div class="seg pt-tabs" style="margin-top:12px" role="group" aria-label="Chọn phòng thi">${[[c.grade === 12 ? 'thpt' : 'hsg', c.grade === 12 ? 'Thi tốt nghiệp THPT' : 'Thi học sinh giỏi'], ['mh', 'Đề minh hoạ']].map(([k, n]) => `<button type="button" class="${room === k ? 'on' : ''}" data-room="${k}" data-g="${c.grade}">${n}</button>`).join('')}</div>`;
  el.innerHTML = head(R, roomSel) + `<div class="stack" style="gap:16px;margin-top:16px">${resume}${asg}
    <div class="pt-ways"><div class="card pt-way"><span class="pt-way-ic">${ic('layers')}</span><h3>Chọn ${unitWord(room)} để thi</h3><p class="muted">Tích các ${unitWord(room)} em muốn ôn, máy tạo đề đúng cấu trúc từ các phần đó rồi vào thi ngay.</p><button class="btn pri" data-act="pick">${ic('checks')} Chọn ${unitWord(room)}</button></div>
      <div class="card pt-way"><span class="pt-way-ic">${ic('wand')}</span><h3>Tạo đề tự động</h3><p class="muted">Đề ngẫu nhiên trải đều toàn bộ chương trình${room === 'thpt' ? ' theo ma trận 24 chuyên đề' : ''}, mỗi lần một đề mới.</p><button class="btn pri" data-act="auto">${ic('shuffle')} Tạo đề và vào thi</button></div>${de}</div>
    ${resultsBlock(R, A)}</div>`;
  wireLobby(R, A);
}
const roomBtns = (R, tn) => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${HSG_G.map(k => `<button class="btn sm ${R.room === 'hsg' && R.g === k ? 'pri' : ''}" data-room="hsg" data-g="${k}">HSG Địa lí ${k}</button>`).join('')}<button class="btn sm ${R.room === 'thpt' ? 'pri' : ''}" data-room="thpt">${tn}</button></div>
  <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${MH_G.map(k => `<button class="btn sm ${R.room === 'mh' && R.g === k ? 'pri' : ''}" data-room="mh" data-g="${k}">Đề minh hoạ lớp ${k}</button>`).join('')}</div>`;
const startDe = (R, d) => rules(R, { id: uid('pt'), room: R.room, g: R.g, mode: 'de', title: d.title, units: [], items: deItems(R.B, d), min: ROOM[R.room].min });
function resultsBlock(R, A) {
  if (!A.length) return `<section class="card"><div class="hsg-ans-h">${ic('chart')} Kết quả của em</div><p class="muted" style="margin:0">Em chưa thi đề nào ở phòng thi này. Kết quả, biểu đồ tiến bộ và phân tích điểm yếu sẽ hiện ở đây sau lần thi đầu tiên.</p></section>`;
  const sc = A.filter(a => !a.pend); const best = sc.length ? Math.max(...sc.map(a => a.s10)) : null; const avg = sc.length ? sc.reduce((s, a) => s + a.s10, 0) / sc.length : null;
  const pts = sc.slice(0, 10).reverse().map((a, i) => ({ label: dfull(a.end).slice(0, 5) + (i ? '' : ''), value: Math.round(a.s10 * 10) / 10 }));
  const W = weak(R, A);
  return `<section class="card"><div class="hsg-ans-h">${ic('chart')} Kết quả của em</div>
    <div class="kpis"><div class="kpi"><span class="k">Số đề đã thi</span><span class="v num">${A.length}</span></div><div class="kpi"><span class="k">Điểm trung bình (thang 10)</span><span class="v num">${avg == null ? '–' : n1(avg)}</span></div><div class="kpi"><span class="k">Điểm cao nhất</span><span class="v num">${best == null ? '–' : n1(best)}</span></div><div class="kpi"><span class="k">Chờ chấm tự luận</span><span class="v num">${A.filter(a => a.pend).length}</span></div></div>
    ${pts.length >= 2 ? `<h4 class="pt-h4">Tiến bộ qua các lần thi (thang 10)</h4><div class="pt-line">${line(pts, { max: 10, fmt: v => String(v).replace('.', ',') })}</div>` : ''}
    ${W.length ? `<h4 class="pt-h4">Phần em cần ôn lại</h4><p class="muted" style="margin:0 0 8px;font-size:13px">Tính trên tất cả các lần thi: tỉ lệ điểm đạt được ở từng ${unitWord(R.room)} (tự luận lấy điểm thầy/cô chấm, nếu chưa có thì lấy điểm em tự chấm).</p>
      <div class="pt-weak">${W.slice(0, 6).map(w => `<div class="pt-wk"><span class="t">${esc(w.title)}</span><span class="bar"><i style="width:${Math.round(w.r * 100)}%;background:${w.r >= .8 ? 'var(--land)' : w.r >= .5 ? 'var(--ocean-2)' : 'var(--bad)'}"></i></span><b class="num">${Math.round(w.r * 100)}%</b>${R.room === 'mh' ? '' : `<button class="btn sm" data-ont="${w.id}">${ic('book')} Ôn lại</button>`}</div>`).join('')}</div>` : ''}
    <h4 class="pt-h4">Các lần thi</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Đề</th><th>Ngày</th><th class="r">Thời gian</th><th class="r">Điểm</th><th>Chấm tự luận</th><th></th></tr></thead><tbody>
    ${A.map(a => `<tr><td>${esc(a.title)}</td><td>${dtime(a.end)}</td><td class="r">${mins(a.end - a.start)}</td><td class="r num"><b>${vn(a.score)}</b>/${vn(a.max)}${a.pend ? '' : ` <span class="muted">(${n1(a.s10)})</span>`}</td>
      <td>${a.graded === 'gv' ? '<span class="pill p-good">Thầy/cô đã chấm</span>' : a.graded === 'self' ? '<span class="pill p-warn">Em tự chấm</span>' : a.graded === 'none' ? '<span class="pill p-bad">Chưa chấm</span>' : '<span class="pill">Tự động</span>'}</td><td class="r"><button class="btn sm" data-view="${a.id}">${ic('eye')} Xem</button></td></tr>`).join('')}</tbody></table></div></section>`;
}
function weak(R, A) {
  const S = {}; A.forEach(a => a.items.forEach(it => { const q = R.B.Q[it.qid]; if (!q?.u) return; let got;
    if (it.t === 'tl') { got = a.gv?.tl?.[it.qid] ?? a.self?.[it.qid]; if (got == null) return; } else got = a.auto?.[it.qid] || 0;
    const s = (S[q.u] ||= { got: 0, max: 0 }); s.got += +got; s.max += it.pts; }));
  return Object.entries(S).filter(([, s]) => s.max >= 0.5).map(([id, s]) => ({ id, r: s.got / s.max, title: R.B.units.find(x => x.id === id)?.title || id })).sort((a, b) => a.r - b.r);
}
function wireLobby(R, A) {
  const { el, ctx, room, B, c } = R;
  const go = exam => rules(R, exam);
  $('[data-act="auto"]', el).onclick = () => go(newExam(R, 'auto', []));
  $('[data-act="pick"]', el).onclick = () => pickUnits(R, ids => go(newExam(R, 'chon', ids)));
  $$('[data-de]', el).forEach(b => (b.onclick = () => { const d = B.de.find(x => x.id === b.dataset.de); startDe(R, d); }));
  $$('[data-asg]', el).forEach(b => (b.onclick = () => { const t = c.ptests.find(x => x.id === b.dataset.asg); if (Date.now() > t.due) { toast('Đề đã đóng', 'alert'); return; } go({ id: 'pt-' + t.id + '-' + R.u.uid.slice(-6), tid: t.id, room, g: t.g, mode: 'giao', title: t.title, units: t.units || [], items: t.items, min: t.min, due: t.due }); }));
  $$('[data-view]', el).forEach(b => (b.onclick = () => ctx.go('phong-thi', { view: b.dataset.view })));
  $$('[data-resume]', el).forEach(b => (b.onclick = () => ctx.go('phong-thi', { run: b.dataset.resume, room, g: R.g })));
  $$('[data-room]', el).forEach(b => (b.onclick = () => ctx.go('phong-thi', { room: b.dataset.room, g: +b.dataset.g || 12 })));
  $$('[data-rank]', el).forEach(b => (b.onclick = () => showRank(c.ptests.find(x => x.id === b.dataset.rank), R.u.uid)));
  $$('[data-ont]', el).forEach(b => (b.onclick = () => ctx.go(room === 'thpt' ? 'on-thi-thpt' : 'on-thi-hsg', { u: b.dataset.ont, g: R.g })));
}
function newExam(R, mode, ids) {
  const seed = Date.now() % 2147483647; const items = makeOf(R, ids, seed);
  const names = ids.map(id => R.B.units.find(u => u.id === id)?.title).filter(Boolean);
  const title = mode === 'auto' ? (R.room === 'mh' ? `Đề minh hoạ tạo tự động – Địa lí ${R.g}` : R.room === 'thpt' ? 'Đề tạo tự động – toàn chương trình' : `Đề HSG tạo tự động – Địa lí ${R.g}`) : (names.length === 1 ? names[0] : `Đề theo ${names.length} ${unitWord(R.room)} đã chọn`);
  return { id: uid('pt'), room: R.room, g: R.g, mode, title, units: ids, items, min: ROOM[R.room].min };
}
function unitList(R, sel) {
  let last = -1; return R.B.units.map(x => { const ch = x.ch !== last ? `<div class="hsg-ch">${esc(R.B.chapters[R.room === 'thpt' ? x.ch - 1 : x.ch] || '')}</div>` : ''; last = x.ch; return ch + `<label class="hsg-ck"><input type="checkbox" value="${x.id}" ${sel.includes(x.id) ? 'checked' : ''}><span>${esc(x.title)}</span></label>`; }).join('');
}
function pickUnits(R, done) {
  const m = modal({ title: `Chọn ${unitWord(R.room)} đưa vào đề thi`, wide: true,
    body: `<div class="row" style="gap:6px;margin-bottom:8px"><button class="btn sm" data-all="1">Chọn tất cả</button><button class="btn sm" data-all="0">Bỏ chọn</button></div><div class="pt-units">${unitList(R, [])}</div><p class="muted" style="font-size:12.5px;margin:10px 0 0" id="ptNote"></p>`,
    foot: `<button class="btn" data-no>Huỷ</button><button class="btn pri" data-ok>${ic('play')} Tạo đề và vào thi</button>` });
  const sel = () => $$('input[type=checkbox]', m.el).filter(i => i.checked).map(i => i.value);
  const note = () => { const s = sel(); const items = makeOf(R, s, 1); const n = { mc: 0, ds: 0, tln: 0, tl: 0 }; items.forEach(it => n[it.t]++);
    $('#ptNote', m.el).innerHTML = s.length ? `Đề sẽ có: ${[n.mc && n.mc + ' câu nhiều lựa chọn', n.ds && n.ds + ' câu đúng/sai', n.tl && R.room === 'mh' && n.tl + ' câu tự luận ngắn', n.tln && n.tln + (R.room === 'mh' ? ' câu tính toán' : ' câu trả lời ngắn'), n.tl && R.room !== 'mh' && n.tl + ' câu tự luận'].filter(Boolean).join(', ')}.${(R.room === 'thpt' && (n.mc < 18 || n.ds < 4 || n.tln < 6)) || (R.room === 'mh' && (n.mc < 18 || n.tl < 4 || n.tln < 6)) ? ' <b>Phần đã chọn chưa đủ câu cho đề 28 câu – em chọn thêm ${unitWord(R.room)} để có đề đầy đủ.</b>' : ''}` : 'Hãy chọn ít nhất một phần.'; };
  $$('input[type=checkbox]', m.el).forEach(i => (i.onchange = note)); $$('[data-all]', m.el).forEach(b => (b.onclick = () => { $$('input[type=checkbox]', m.el).forEach(i => (i.checked = b.dataset.all === '1')); note(); })); note();
  $('[data-no]', m.el).onclick = m.close; $('[data-ok]', m.el).onclick = () => { const s = sel(); if (!s.length) { toast('Hãy chọn ít nhất một phần', 'alert'); return; } m.close(); done(s); };
}
function rules(R, exam) {
  const n = { mc: 0, ds: 0, tln: 0, tl: 0 }; exam.items.forEach(it => n[it.t]++);
  const m = modal({ title: 'Quy chế phòng thi', body: `<div class="stack" style="gap:10px"><div><span class="eyebrow">${esc(ROOM[exam.room].name)}</span><h3 style="margin:2px 0 0">${esc(exam.title)}</h3></div>
    <div class="row" style="gap:6px;flex-wrap:wrap"><span class="tag">${exam.min} phút</span><span class="tag">${exam.items.length} câu</span><span class="tag">Tổng ${vn(maxOf(exam.items))} điểm</span>${Object.entries(n).filter(([, v]) => v).map(([k, v]) => `<span class="tag">${v} câu ${partOf(exam.room, k).toLowerCase()}</span>`).join('')}</div>
    <ul style="margin:0;padding-left:18px;line-height:1.75"><li>Đồng hồ chạy ngay khi em bấm <b>Bắt đầu</b>; hết giờ bài được <b>nộp tự động</b>.</li><li>Bài làm được lưu liên tục trên máy: tải lại trang hay mất mạng vẫn làm tiếp được.</li>
    <li><b>Chế độ thi nghiêm túc:</b> không xem tài liệu, đáp án khi đang thi; mỗi lần em rời khỏi trang thi đều bị ghi lại và thầy/cô nhìn thấy.</li>${n.ds ? '<li>Câu đúng/sai: chọn Đúng hoặc Sai cho cả 4 ý.</li>' : ''}${n.tln ? `<li>Câu ${exam.room === 'mh' ? 'tính toán' : 'trả lời ngắn'}: chỉ ghi kết quả bằng số, dùng dấu phẩy cho phần thập phân, làm tròn đúng yêu cầu của câu hỏi.</li>` : ''}${n.tl ? '<li>Tự luận: gõ bài làm vào ô trả lời. ' + (exam.room === 'mh' ? 'Mỗi câu 1 điểm, trả lời ngắn gọn đủ các ý chính.' : 'Câu vẽ biểu đồ: chọn dạng biểu đồ rồi kéo các cột, điểm, ranh giới đến đúng giá trị.') + '</li>' : ''}</ul></div>`,
    foot: `<button class="btn" data-no>Để sau</button><button class="btn pri" data-ok>${ic('play')} Bắt đầu làm bài</button>` });
  $('[data-no]', m.el).onclick = m.close;
  $('[data-ok]', m.el).onclick = () => { m.close(); const k = draftKey(R.u.uid, exam.id); if (!store.get(k)) store.set(k, { exam, ans: {}, start: Date.now(), blur: 0, flags: [] }); R.ctx.go('phong-thi', { run: exam.id, room: R.room, g: R.g }); };
}
const draftKey = (sid, id) => 'aida-pt-' + sid + '-' + id;

// ---------------- phòng thi ----------------
async function runExam(R, id) {
  const { el, ctx, u, B } = R; const k = draftKey(u.uid, id); const S = store.get(k);
  if (!S) { ctx.go('phong-thi', {}); return; }
  if (attemptsOf(R.c, u.uid).some(a => a.id === id)) { store.set(k, null); ctx.go('phong-thi', { view: id }); return; }
  BUSY = true; const ex = S.exam; const end = Math.min(S.start + ex.min * 6e4, ex.due || Infinity);
  const CH = ex.items.some(it => it.t === 'tl' && B.Q[it.qid]?.figs) ? await import('./hl11-chart.js' + VQ) : null;
  const order = orderOf(ex.room); let no = 0; const nos = {};
  const parts = order.filter(t => ex.items.some(it => it.t === t));
  const body = parts.map((t, pi) => { const its = ex.items.filter(it => it.t === t); const sumP = its.reduce((a, it) => a + it.pts, 0);
    return `<h3 class="pt-part">PHẦN ${ROM[pi]}. ${partOf(ex.room, t).toUpperCase()} <span class="muted">(${its.length} câu · ${vn(sumP)} điểm)</span></h3>` + its.map(it => { no++; nos[it.qid] = no; const q = B.Q[it.qid]; const fe = it.t === 'tl' ? figEx(q) : null;
      return qBlock(q, it, no, S.ans[it.qid], 'answer', fe && CH ? `<div class="pt-draw" data-draw="${esc(it.qid)}"><div class="lab">${ic('chart')} Vẽ biểu đồ trên máy</div><div class="pt-types">${Object.entries(CHT).map(([kk, n]) => `<button type="button" class="chip ${S.ans[it.qid]?.ch?.k === kk ? 'on' : ''}" data-cht="${kk}">${n}</button>`).join('')}</div><div class="pt-board"></div><div class="hl-fin"></div></div>` : ''); }).join(''); }).join('');
  el.innerHTML = `<div class="pt-top card"><div style="min-width:0"><span class="eyebrow">${esc(ROOM[ex.room].name)}</span><b class="pt-tt">${esc(ex.title)}</b></div><span class="pill p-warn" id="ptBlur">${ic('eye')} Rời trang: ${S.blur || 0}</span></div>
    <div class="exam pt-exam"><div class="stack" style="gap:14px">${body}<button class="btn pri lg" id="sub2" style="align-self:flex-start">${ic('check')} Nộp bài</button></div>
    <aside class="exam-side"><div class="card stack" style="gap:10px"><span class="muted" style="font-size:12.5px">Thời gian còn lại</span><div class="timer" id="timer">--:--</div>
      <div class="qmap" id="qmap">${ex.items.map(it => `<button type="button" data-jump="${nos[it.qid]}" class="${answered(it, S.ans[it.qid]) ? 'done' : ''} ${S.flags?.includes(nos[it.qid]) ? 'flag' : ''}">${nos[it.qid]}</button>`).join('')}</div>
      <span class="muted" style="font-size:12.5px" id="cnt"></span><span class="muted" style="font-size:12px" id="saved">Đã lưu trên máy</span><button class="btn pri" id="sub">${ic('check')} Nộp bài</button></div></aside></div>`;
  const save = () => { store.set(k, S); const s = $('#saved', el); if (s) s.textContent = 'Đã lưu ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
  const mark = it => { const b = $(`[data-jump="${nos[it.qid]}"]`, el); b && b.classList.toggle('done', answered(it, S.ans[it.qid])); $('#cnt', el).textContent = `Đã làm ${ex.items.filter(x => answered(x, S.ans[x.qid])).length}/${ex.items.length} câu`; };
  ex.items.forEach(it => {
    const box = el.querySelector(`.pt-q[data-qid="${CSS.escape(it.qid)}"]`); if (!box) return; const set = v => { S.ans[it.qid] = v; mark(it); save(); };
    $$('[data-mc]', box).forEach(b => (b.onclick = () => { $$('[data-mc]', box).forEach(x => x.classList.toggle('sel', x === b)); set(+b.dataset.mc); }));
    $$('[data-ds]', box).forEach(b => (b.onclick = () => { const cur = (S.ans[it.qid] || [null, null, null, null]).slice(); cur[+b.dataset.ds] = b.dataset.v === '1'; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); set(cur); }));
    const t = $('[data-tln]', box); if (t) t.oninput = () => set(t.value.trim());
    const ta = $('[data-tl]', box); if (ta) ta.oninput = () => set({ ...(S.ans[it.qid] || {}), tx: ta.value });
    const dr = $('[data-draw]', box); if (dr && CH) wireDraw(CH, dr, B.Q[it.qid], () => S.ans[it.qid] ||= {}, () => { mark(it); save(); });
  });
  $$('[data-flag]', el).forEach(b => { const n = +b.dataset.flag; b.classList.toggle('on', S.flags?.includes(n)); b.onclick = () => { S.flags ||= []; const i = S.flags.indexOf(n); if (i >= 0) S.flags.splice(i, 1); else S.flags.push(n); b.classList.toggle('on', i < 0); $(`[data-jump="${n}"]`, el)?.classList.toggle('flag', i < 0); save(); }; });
  $$('[data-jump]', el).forEach(b => (b.onclick = () => document.getElementById('q-' + b.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'center' })));
  mark(ex.items[0]);
  let lastBlur = 0; const onHide = () => { if (Date.now() - lastBlur < 1500) return; lastBlur = Date.now(); S.blur = (S.blur || 0) + 1; save(); const b = $('#ptBlur', el); if (b) b.innerHTML = ic('eye') + ' Rời trang: ' + S.blur; toast(`Em vừa rời khỏi trang thi (lần ${S.blur}). Thầy/cô sẽ thấy số lần này.`, 'alert'); };
  const vis = () => { if (document.visibilityState === 'hidden') onHide(); }; const noCopy = e => { if (!e.target.closest('textarea,input')) e.preventDefault(); };
  document.addEventListener('visibilitychange', vis); addEventListener('blur', onHide); el.addEventListener('copy', noCopy); el.addEventListener('contextmenu', noCopy);
  const tick = () => { const left = end - Date.now(); const tm = $('#timer', el); if (!tm) return; tm.textContent = mmss(left); tm.classList.toggle('low', left < 5 * 6e4); if (left <= 0) submit(true); };
  const iv = setInterval(tick, 500); tick();
  let sent = false;
  const submit = force => {
    if (sent) return;
    const go = () => { sent = true; clearInterval(iv); const auto = {}; ex.items.forEach(it => { if (it.t !== 'tl') auto[it.qid] = gradeObj(B.Q[it.qid], S.ans[it.qid], it.pts); });
      const a = { kind: 'pt', id: ex.id, tid: ex.tid || null, room: ex.room, g: ex.g, mode: ex.mode, title: ex.title, units: ex.units, items: ex.items, min: ex.min, ans: S.ans, auto, start: S.start, end: Date.now(), blur: S.blur || 0 };
      if (R.gv) { toast('Bài làm thử của giáo viên không được lưu', 'info'); } else D.act.addAttempt(a);
      const mine = { ...a, s: R.u.uid, ts: Date.now() }; if (!R.gv && !(R.c.attempts ||= []).some(x => x.kind === 'pt' && x.id === a.id && x.s === R.u.uid)) R.c.attempts.push(mine); store.set(k, null); BUSY = false;
      toast(force ? 'Hết giờ – bài đã được nộp tự động' : 'Đã nộp bài', 'check');
      if (R.gv) review(R, finalOf(mine, null, null), false); else ctx.go('phong-thi', { view: ex.id, room: R.room, g: R.g }); };
    if (force) return go();
    const left = ex.items.filter(it => !answered(it, S.ans[it.qid])).length; const fl = S.flags?.length || 0;
    const m = modal({ title: 'Nộp bài?', body: `<p>${left ? `Em còn <b>${left} câu</b> chưa làm.` : 'Em đã làm tất cả các câu.'}${fl ? ` Có <b>${fl} câu</b> em đánh dấu để xem lại.` : ''} Còn <b>${mmss(end - Date.now())}</b>. Sau khi nộp sẽ không sửa được nữa.</p>`, foot: `<button class="btn" data-no>Làm tiếp</button><button class="btn pri" data-ok>${ic('check')} Nộp bài</button>` });
    $('[data-no]', m.el).onclick = m.close; $('[data-ok]', m.el).onclick = () => { m.close(); go(); };
  };
  $('#sub', el).onclick = () => submit(false); $('#sub2', el).onclick = () => submit(false);
  return () => { clearInterval(iv); BUSY = false; document.removeEventListener('visibilitychange', vis); removeEventListener('blur', onHide); };
}
function wireDraw(CH, box, q, getA, onChange) {
  const fe = figEx(q); const board = $('.pt-board', box), finBox = $('.hl-fin', box); let ctl = null;
  const paint = () => { const a = getA(); if (!a.ch?.k) { board.innerHTML = '<p class="muted" style="margin:6px 0 0;font-size:13px">Chọn dạng biểu đồ thích hợp để mở bảng vẽ.</p>'; finBox.innerHTML = ''; return; }
    const st = (a.ch.st ||= {}); const ex = { ...fe, kind: a.ch.k === fe.key ? fe.kind : null };
    if (!ex.kind) { board.innerHTML = '<p class="muted" style="margin:6px 0 0;font-size:13px">Em đã chọn dạng biểu đồ này. Nếu muốn vẽ trên máy, hãy kiểm tra lại: dạng em chọn chưa thể hiện đúng yêu cầu của đề.</p>'; finBox.innerHTML = ''; return; }
    board.innerHTML = ''; ctl = CH.mountChart(board, ex, st, onChange); const F = CH.finishes(ex); st.tog ||= {};
    finBox.innerHTML = `<span class="lab">Hoàn thiện biểu đồ:</span>` + F.map(([k2, t]) => `<button type="button" class="chip ${st.tog[k2] ? 'on' : ''}" data-fin="${k2}">${st.tog[k2] ? ic('check') : ic('plus')} ${t}</button>`).join('');
    $$('[data-fin]', finBox).forEach(b => (b.onclick = () => { const k2 = b.dataset.fin; st.tog[k2] = !st.tog[k2]; b.classList.toggle('on', st.tog[k2]); b.innerHTML = (st.tog[k2] ? ic('check') : ic('plus')) + ' ' + F.find(f => f[0] === k2)[1]; ctl.redraw(); onChange(); })); };
  $$('[data-cht]', box).forEach(b => (b.onclick = () => { const a = getA(); if (a.ch?.k === b.dataset.cht) return; a.ch = { k: b.dataset.cht }; $$('[data-cht]', box).forEach(x => x.classList.toggle('on', x === b)); paint(); onChange(); }));
  paint();
}
// kết quả biểu đồ HS vẽ (để tự chấm): đúng dạng? số tay nắm đúng? hoàn thiện?
async function drawResult(q, a) {
  const fe = figEx(q); if (!fe || !a?.ch?.k) return null; if (a.ch.k !== fe.key) return { type: false, need: CHT[fe.key], got: CHT[a.ch.k] };
  const CH = await import('./hl11-chart.js' + VQ); const host = document.createElement('div'); const st = JSON.parse(JSON.stringify(a.ch.st || {}));
  const ctl = CH.mountChart(host, fe, st, () => {}); const r = ctl.check(); return { type: true, ratio: r.ratio, fin: r.fin, miss: r.miss, svg: host.innerHTML };
}

// ---------------- xem lại & tự chấm ----------------
function scoredAns(ans, p) {
  const box = document.createElement('div'); box.innerHTML = ans;
  let items = [...box.querySelectorAll(':scope > p.y1')]; if (!items.length) items = [...box.querySelectorAll(':scope > ul > li')]; if (!items.length) items = [...box.children];
  if (!items.length) return ans; const q = Math.round(p * 4); const each = Math.floor(q / items.length); let extra = q - each * items.length;
  items.forEach(it => { const v = (each + (extra > 0 ? 1 : 0)) / 4; if (extra > 0) extra--; it.insertAdjacentHTML('beforeend', ` <b class="hsg-pt">(${vn(v)} đ)</b>`); });
  return box.innerHTML;
}
async function review(R, a, asGv) {
  const { el, ctx, B, gv } = R; BUSY = false;
  const nos = {}; a.items.forEach((it, i) => (nos[it.qid] = i + 1));
  const tl = a.items.filter(it => it.t === 'tl'); const objMax = a.items.filter(it => it.t !== 'tl').reduce((s, it) => s + it.pts, 0);
  const byU = {}; a.items.forEach(it => { const q = B.Q[it.qid]; if (!q?.u) return; const got = it.t === 'tl' ? (a.gv?.tl?.[it.qid] ?? a.self?.[it.qid]) : a.auto?.[it.qid] || 0; if (got == null) return; const s = (byU[q.u] ||= { got: 0, max: 0 }); s.got += +got; s.max += it.pts; });
  const W = Object.entries(byU).map(([id, s]) => ({ id, r: s.got / s.max, title: B.units.find(x => x.id === id)?.title || id })).sort((x, y) => x.r - y.r);
  const order = orderOf(a.room); const parts = order.filter(t => a.items.some(it => it.t === t));
  const drawn = {}; for (const it of tl) { const q = B.Q[it.qid]; if (q?.figs) drawn[it.qid] = await drawResult(q, a.ans?.[it.qid]); }
  const canSelf = !gv && !asGv && tl.length && !a.self && !a.gv;
  const tlBlock = it => { const q = B.Q[it.qid]; const an = a.ans?.[it.qid]; const d = drawn[it.qid]; const sv = a.self?.[it.qid]; const gvv = a.gv?.tl?.[it.qid];
    return `<div class="q pt-q" id="q-${nos[it.qid]}"><div class="q-h"><b>Câu ${nos[it.qid]}</b><span class="tag">${vn(it.pts)} điểm</span>${gvv != null ? `<span class="pill p-good">Thầy/cô chấm: ${vn(gvv)}</span>` : ''}${sv != null ? `<span class="pill p-warn">Em tự chấm: ${vn(sv)}</span>` : ''}</div>
      <div class="q-stem pt-stem hsg-rich">${q.h}</div><div class="pt-mine"><div class="lab">Bài làm của em</div><div class="pt-tx">${esc(an?.tx || '') || '<span class="muted">(không có phần viết)</span>'}</div>
      ${d ? (d.type ? `<div class="pt-drawres"><div class="lab">Biểu đồ em vẽ trên máy: đúng dạng · đúng ${Math.round(d.ratio * 100)}% số liệu · hoàn thiện ${Math.round(d.fin * 100)}%${d.miss?.length ? ` (còn thiếu: ${esc(d.miss.join(', '))})` : ''}</div>${d.svg}</div>` : `<div class="pt-drawres"><span class="pill p-bad">Chọn sai dạng biểu đồ: em chọn ${esc(d.got)}, cần vẽ biểu đồ ${esc(d.need.toLowerCase())}</span></div>`) : ''}</div>
      <details class="hsg-tip" ${canSelf || asGv ? 'open' : ''}><summary>${ic('book')} Hướng dẫn chấm (đáp án mẫu)</summary><div class="hsg-ans">${scoredAns(q.ans, it.pts)}</div></details>
      ${canSelf ? `<label class="pt-self"><span>Em tự chấm câu này:</span><input class="inp mono" inputmode="decimal" data-self="${esc(it.qid)}" placeholder="0 – ${vn(it.pts)}"><span class="muted">/ ${vn(it.pts)} điểm</span></label>` : ''}
      ${a.gv?.cm?.[it.qid] ? `<div class="explain"><b>Thầy/cô nhận xét:</b> ${esc(a.gv.cm[it.qid])}</div>` : ''}</div>`; };
  const sum = `<div class="card pt-res"><div class="pt-res-l"><span class="eyebrow">${esc(ROOM[a.room].name)} · nộp ${dtime(a.end)}</span><h2>${esc(a.title)}</h2>
      <div class="row" style="gap:6px;flex-wrap:wrap"><span class="tag">Làm trong ${mins(a.end - a.start)} / ${a.min} phút</span><span class="tag ${a.blur ? 'p-warn' : ''}">Rời trang ${a.blur || 0} lần</span>${objMax ? `<span class="tag">Trắc nghiệm: ${vn(a.obj)}/${vn(objMax)} điểm</span>` : ''}${tl.length ? `<span class="tag">Tự luận: ${a.pend ? 'chưa chấm đủ' : vn(a.tl) + '/' + vn(a.max - objMax) + ' điểm'}</span>` : ''}</div></div>
    <div class="pt-score"><span class="muted">Điểm ${a.pend ? 'phần đã chấm' : ''}</span><b class="num">${vn(a.score)}<small>/${vn(a.max)}</small></b>${a.pend ? '<span class="pill p-warn">Chờ chấm tự luận</span>' : `<span class="muted">Thang 10: <b>${n1(a.s10)}</b></span>`}</div></div>`;
  const weakH = W.length ? `<section class="card"><div class="hsg-ans-h">${ic('target')} Phân tích theo ${unitWord(a.room)}</div><div class="pt-weak">${W.map(w => `<div class="pt-wk"><span class="t">${esc(w.title)}</span><span class="bar"><i style="width:${Math.round(w.r * 100)}%;background:${w.r >= .8 ? 'var(--land)' : w.r >= .5 ? 'var(--ocean-2)' : 'var(--bad)'}"></i></span><b class="num">${Math.round(w.r * 100)}%</b>${!gv && a.room !== 'mh' ? `<button class="btn sm" data-ont="${w.id}">${ic('book')} Ôn lại</button>` : ''}</div>`).join('')}</div></section>` : '';
  el.innerHTML = `<div class="row" style="margin-bottom:12px;gap:8px"><button class="btn" data-back>${ic('arrowL')} Về phòng thi</button></div>${sum}
    ${canSelf ? `<div class="card pt-callout">${ic('pen')} <div><b>Bước tiếp theo: tự chấm phần tự luận.</b> Đọc hướng dẫn chấm của từng câu, so với bài làm của em rồi cho điểm từng câu (bội số 0,25). Thầy/cô sẽ xem và chấm lại.</div></div>` : ''}
    <div class="stack" style="gap:14px;margin-top:14px">${weakH}${parts.map((t, pi) => `<h3 class="pt-part">PHẦN ${ROM[pi]}. ${partOf(a.room, t).toUpperCase()}</h3>` + a.items.filter(it => it.t === t).map(it => it.t === 'tl' ? tlBlock(it) : qBlock(B.Q[it.qid], it, nos[it.qid], a.ans?.[it.qid], 'review')).join('')).join('')}
    ${canSelf ? `<div class="row" style="gap:8px"><button class="btn pri lg" data-saveself>${ic('check')} Lưu điểm tự chấm</button></div>` : ''}</div>`;
  $('[data-back]', el).onclick = () => ctx.go('phong-thi', { room: R.room, g: R.g });
  $$('[data-ont]', el).forEach(b => (b.onclick = () => ctx.go(a.room === 'thpt' ? 'on-thi-thpt' : 'on-thi-hsg', { u: b.dataset.ont, g: a.g })));
  const sb = $('[data-saveself]', el); if (sb) sb.onclick = () => {
    const self = {}; let bad = false; $$('[data-self]', el).forEach(i => { const it = tl.find(x => x.qid === i.dataset.self); const v = toNum(i.value); if (v == null || v < 0 || v > it.pts || Math.abs(v * 4 - Math.round(v * 4)) > 1e-9) { bad = true; i.classList.add('bad'); } else { i.classList.remove('bad'); self[it.qid] = v; } });
    if (bad) { toast('Mỗi câu cho điểm từ 0 đến điểm tối đa, là bội số của 0,25', 'alert'); return; }
    const rec = { kind: 'pts', id: a.id, self }; D.act.addAttempt(rec); if (!(R.c.attempts ||= []).some(x => x.kind === 'pts' && x.id === a.id && x.s === R.u.uid)) R.c.attempts.push({ ...rec, s: R.u.uid, ts: Date.now() }); toast('Đã lưu điểm tự chấm', 'check'); review(R, finalOf(a, self, a.gv), false);
  };
}
function showRank(t, me) {
  modal({ title: 'Bảng xếp hạng – ' + t.title, body: `<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="r">Hạng</th><th>Học sinh</th><th class="r">Điểm</th><th class="r">Thời gian</th></tr></thead><tbody>${t.rank.map((r, i) => `<tr class="${r.sid === me ? 'pt-me' : ''}"><td class="r num">${i + 1}</td><td>${esc(r.name)}${r.sid === me ? ' <span class="pill p-good">Em</span>' : ''}</td><td class="r num"><b>${vn(r.score)}</b>/${vn(r.max)}</td><td class="r">${r.min} phút</td></tr>`).join('')}</tbody></table></div><p class="muted" style="font-size:12.5px;margin:8px 0 0">Công bố ${dtime(t.rankAt)}. Bằng điểm thì xếp theo thời gian làm bài ngắn hơn.</p>` });
}

// ---------------- giáo viên ----------------
function gvLobby(R) {
  const { el, ctx, c, room, B } = R; const S = D.students(c); const name = id => S.find(s => s.id === id)?.name || D.userName(id);
  const all = S.flatMap(s => attemptsOf(c, s.id).filter(a => a.room === room && (room === 'thpt' || a.g === R.g)).map(a => ({ ...a, sid: s.id })));
  const P = (c.ptests || []).filter(t => t.room === room && (room === 'thpt' || t.g === R.g)).sort((a, b) => (b.created || 0) - (a.created || 0));
  const now = Date.now();
  const roomSel = roomBtns(R, 'TN THPT (lớp 12)');
  const prac = {}; all.filter(a => !a.tid && !a.pend).forEach(a => { const p = (prac[a.sid] ||= { n: 0, sum: 0, best: 0 }); p.n++; p.sum += a.s10; p.best = Math.max(p.best, a.s10); });
  const lb = Object.entries(prac).map(([sid, p]) => ({ sid, n: p.n, avg: p.sum / p.n, best: p.best })).sort((a, b) => b.avg - a.avg || b.n - a.n);
  const needGrade = all.filter(a => a.items.some(it => it.t === 'tl') && !a.gv);
  el.innerHTML = head(R, `<p class="muted" style="margin:6px 0 0;font-size:13px">Học sinh ${esc(c.name)} chỉ thấy phòng thi đúng khối của lớp. Thầy/cô chọn phòng để xem, giao đề hoặc làm thử:</p>${roomSel}`) + `<div class="stack" style="gap:16px;margin-top:16px">
    <section class="card"><div class="row between" style="gap:8px;flex-wrap:wrap"><div class="hsg-ans-h" style="margin:0">${ic('megaphone')} Đề giao cho lớp</div><div class="row" style="gap:8px"><button class="btn" data-act="try">${ic('play')} Làm thử như học sinh</button><button class="btn pri" data-act="new">${ic('plus')} Giao đề mới</button></div></div>
      ${P.length ? `<div class="pt-list" style="margin-top:10px">${P.map(t => { const sub = all.filter(a => a.tid === t.id); const st = t.open > now ? ['Chưa mở', 'p-lock'] : t.due < now ? ['Đã đóng', ''] : ['Đang mở', 'p-good']; const done = sub.filter(a => !a.pend);
        return `<div class="pt-row"><div style="min-width:0"><b>${esc(t.title)}</b><div class="muted" style="font-size:12.5px">${t.min} phút · ${t.items.length} câu · mở ${dtime(t.open)} – đóng ${dtime(t.due)}</div></div><span class="pill ${st[1]}">${st[0]}</span><span class="tag">${sub.length}/${S.length} đã nộp${done.length ? ' · TB ' + n1(done.reduce((s, a) => s + a.s10, 0) / done.length) : ''}</span>
          <button class="btn sm" data-board="${t.id}">${ic('grade')} Bảng điểm</button><button class="btn sm" data-pub="${t.id}">${ic('spark')} ${t.released ? 'Cập nhật xếp hạng' : 'Công bố xếp hạng'}</button>${t.due > now ? `<button class="btn sm" data-close="${t.id}">${ic('lock')} Đóng đề</button>` : ''}<button class="btn sm" data-del="${t.id}" title="Xoá đề">${ic('trash')}</button></div>`; }).join('')}</div>` : '<p class="muted" style="margin:10px 0 0">Chưa giao đề nào. Đề giao có giờ mở, giờ đóng; cả lớp làm chung một đề, thầy/cô xem bảng điểm và công bố xếp hạng.</p>'}</section>
    ${room === 'mh' ? `<section class="card"><div class="hsg-ans-h">${ic('file')} Đề minh hoạ có sẵn</div><p class="muted" style="margin:0 0 8px;font-size:13px">Mỗi đề 18 câu ABCD, 4 câu tự luận ngắn, 6 câu tính toán. Thầy/cô xem trước đề kèm đáp án, hướng dẫn chấm; muốn giao cho lớp thì bấm <b>Giao đề mới</b> rồi chọn <b>Đề minh hoạ có sẵn</b>.</p><div class="row" style="gap:8px;flex-wrap:wrap">${B.de.map(d => `<button class="btn" data-pre="${d.id}">${ic('eye')} ${esc(d.title)}</button>`).join('')}</div></section>` : ''}
    <section class="card"><div class="hsg-ans-h">${ic('pen')} Bài cần chấm lại tự luận <span class="tag">${needGrade.length}</span></div>
      ${needGrade.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Học sinh</th><th>Đề</th><th>Nộp lúc</th><th class="r">Rời trang</th><th class="r">Trắc nghiệm</th><th>Tự luận</th><th></th></tr></thead><tbody>${needGrade.slice(0, 60).map(a => `<tr><td>${esc(name(a.sid))}</td><td>${esc(a.title)}${a.tid ? ' <span class="tag">đề giao</span>' : ''}</td><td>${dtime(a.end)}</td><td class="r ${a.blur ? 'pt-warn' : ''}">${a.blur}</td><td class="r num">${vn(a.obj)}</td><td>${a.self ? `<span class="pill p-warn">HS tự chấm ${vn(a.tl)}</span>` : '<span class="pill p-bad">HS chưa tự chấm</span>'}</td><td class="r"><button class="btn sm pri" data-grade="${a.sid}|${a.id}">${ic('pen')} Chấm</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted" style="margin:0">Không có bài nào đang chờ thầy/cô chấm lại.</p>'}</section>
    <section class="card"><div class="hsg-ans-h">${ic('grade')} Xếp hạng luyện tập</div><p class="muted" style="margin:0 0 8px;font-size:13px">Tính trên các đề học sinh tự luyện đã chấm xong (thang 10).</p>
      ${lb.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="r">Hạng</th><th>Học sinh</th><th class="r">Số đề</th><th class="r">Điểm TB</th><th class="r">Cao nhất</th></tr></thead><tbody>${lb.map((r, i) => `<tr><td class="r num">${i + 1}</td><td>${esc(name(r.sid))}</td><td class="r">${r.n}</td><td class="r num"><b>${n1(r.avg)}</b></td><td class="r num">${n1(r.best)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted" style="margin:0">Chưa có dữ liệu.</p>'}</section>
    <section class="card"><div class="hsg-ans-h">${ic('chart')} Tất cả bài làm <span class="tag">${all.length}</span></div>${all.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Học sinh</th><th>Đề</th><th>Nộp lúc</th><th class="r">Thời gian</th><th class="r">Rời trang</th><th class="r">Điểm</th><th></th></tr></thead><tbody>${all.slice(0, 150).map(a => `<tr><td>${esc(name(a.sid))}</td><td>${esc(a.title)}</td><td>${dtime(a.end)}</td><td class="r">${mins(a.end - a.start)}</td><td class="r ${a.blur ? 'pt-warn' : ''}">${a.blur}</td><td class="r num"><b>${vn(a.score)}</b>/${vn(a.max)}${a.pend ? ' <span class="pill p-warn">chờ chấm</span>' : ''}</td><td class="r"><button class="btn sm" data-gview="${a.sid}|${a.id}">${ic('eye')} Xem</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted" style="margin:0">Chưa có học sinh nào thi.</p>'}</section></div>`;
  $$('[data-room]', el).forEach(b => (b.onclick = () => ctx.go('phong-thi', { room: b.dataset.room, g: +b.dataset.g || 12 })));
  $('[data-act="try"]', el).onclick = () => { const m = modal({ title: 'Làm thử như học sinh', body: '<p>Thầy/cô vào phòng thi giống học sinh để kiểm tra đề. Bài làm thử không được lưu.</p>', foot: `<button class="btn" data-a="pick">${ic('layers')} Chọn ${unitWord(room)}</button><button class="btn pri" data-a="auto">${ic('shuffle')} Đề tự động</button>` });
    $('[data-a="auto"]', m.el).onclick = () => { m.close(); rules(R, newExam(R, 'auto', [])); }; $('[data-a="pick"]', m.el).onclick = () => { m.close(); pickUnits(R, ids => rules(R, newExam(R, 'chon', ids))); }; };
  $('[data-act="new"]', el).onclick = () => assign(R);
  $$('[data-pre]', el).forEach(b => (b.onclick = () => { const d = B.de.find(x => x.id === b.dataset.pre); const items = deItems(B, d); let no = 0;
    modal({ title: `${d.title} – Địa lí ${R.g}`, wide: true, body: `<div class="stack" style="gap:12px">${orderOf(room).filter(t => items.some(it => it.t === t)).map((t, pi) => `<h3 class="pt-part">PHẦN ${ROM[pi]}. ${partOf(room, t).toUpperCase()}</h3>` + items.filter(it => it.t === t).map(it => { no++; const q = B.Q[it.qid]; return `<div class="q pt-q"><div class="q-h"><b>Câu ${no}</b><span class="tag">${vn(it.pts)} điểm</span></div><div class="q-stem pt-stem hsg-rich">${q.h}</div>${t === 'mc' ? `<div class="opts">${q.a.map((o, i) => `<button type="button" class="opt ${i === q.k ? 'ok' : ''}" disabled><span class="l">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div>` : t === 'tln' ? `<p style="margin:8px 0 0"><span class="pill p-good plain">Đáp án: ${esc(q.k)} ${esc(q.unit || '')}</span></p>` : ''}<div class="explain hsg-rich">${t === 'tl' ? scoredAns(q.ans, it.pts) : q.x || ''}</div></div>`; }).join('')).join('')}</div>` }); }));
  $$('[data-board]', el).forEach(b => (b.onclick = () => boardOf(R, c.ptests.find(t => t.id === b.dataset.board), all, name)));
  $$('[data-pub]', el).forEach(b => (b.onclick = () => { const t = c.ptests.find(x => x.id === b.dataset.pub); const sub = all.filter(a => a.tid === t.id);
    const pend = sub.filter(a => a.pend).length; const rank = sub.filter(a => !a.pend).map(a => ({ sid: a.sid, name: name(a.sid), score: Math.round(a.score * 100) / 100, max: a.max, min: Math.max(1, Math.round((a.end - a.start) / 6e4)) })).sort((x, y) => y.score - x.score || x.min - y.min);
    if (!rank.length) { toast('Chưa có bài nào chấm xong để xếp hạng', 'alert'); return; }
    D.act.savePT({ ...t, released: true, rank, rankAt: Date.now() }); toast(`Đã công bố xếp hạng ${rank.length} học sinh${pend ? ` (${pend} bài chưa chấm xong chưa được xếp)` : ''}`, 'check'); }));
  $$('[data-close]', el).forEach(b => (b.onclick = () => { const t = c.ptests.find(x => x.id === b.dataset.close); D.act.savePT({ ...t, due: Date.now() }); toast('Đã đóng đề', 'check'); }));
  $$('[data-del]', el).forEach(b => (b.onclick = () => { const t = c.ptests.find(x => x.id === b.dataset.del); const m = modal({ title: 'Xoá đề giao?', body: `<p>Xoá “${esc(t.title)}”. Bài học sinh đã nộp vẫn được giữ trong mục Tất cả bài làm.</p>`, foot: `<button class="btn" data-no>Huỷ</button><button class="btn danger" data-ok>${ic('trash')} Xoá</button>` }); $('[data-no]', m.el).onclick = m.close; $('[data-ok]', m.el).onclick = () => { m.close(); D.act.delPT(t.id); toast('Đã xoá đề', 'check'); }; }));
  $$('[data-grade]', el).forEach(b => (b.onclick = () => { const [sid, id] = b.dataset.grade.split('|'); gradeModal(R, all.find(a => a.sid === sid && a.id === id), name(sid)); }));
  $$('[data-gview]', el).forEach(b => (b.onclick = () => { const [sid, id] = b.dataset.gview.split('|'); ctx.go('phong-thi', { view: id, sid, room: R.room, g: R.g }); }));
}
function boardOf(R, t, all, name) {
  const S = D.students(R.c); const sub = Object.fromEntries(all.filter(a => a.tid === t.id).map(a => [a.sid, a]));
  const rows = S.map(s => ({ s, a: sub[s.id] })).sort((x, y) => (y.a?.score ?? -1) - (x.a?.score ?? -1));
  const m = modal({ title: 'Bảng điểm – ' + t.title, wide: true, body: `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Học sinh</th><th>Trạng thái</th><th class="r">Thời gian</th><th class="r">Rời trang</th><th class="r">Trắc nghiệm</th><th class="r">Tự luận</th><th class="r">Tổng</th><th></th></tr></thead><tbody>${rows.map(({ s, a }) => a ? `<tr><td>${esc(s.name)}</td><td>${a.graded === 'gv' ? '<span class="pill p-good">GV đã chấm</span>' : a.graded === 'self' ? '<span class="pill p-warn">HS tự chấm</span>' : a.graded === 'none' ? '<span class="pill p-bad">Chưa chấm TL</span>' : '<span class="pill">Tự động</span>'}</td><td class="r">${mins(a.end - a.start)}</td><td class="r ${a.blur ? 'pt-warn' : ''}">${a.blur}</td><td class="r num">${vn(a.obj)}</td><td class="r num">${a.pend ? '–' : vn(a.tl)}</td><td class="r num"><b>${vn(a.score)}</b>/${vn(a.max)}</td><td class="r">${a.items.some(it => it.t === 'tl') ? `<button class="btn sm" data-g="${s.id}">${ic('pen')} Chấm</button>` : ''}</td></tr>` : `<tr><td>${esc(s.name)}</td><td colspan="7"><span class="muted">Chưa nộp</span></td></tr>`).join('')}</tbody></table></div>` });
  $$('[data-g]', m.el).forEach(b => (b.onclick = () => { m.close(); gradeModal(R, sub[b.dataset.g], name(b.dataset.g)); }));
}
function gradeModal(R, a, who) {
  const tl = a.items.filter(it => it.t === 'tl'); const cur = a.gv || {};
  const m = modal({ title: `Chấm tự luận – ${who}`, wide: true, body: `<p class="muted" style="margin:0 0 10px;font-size:13px">${esc(a.title)} · nộp ${dtime(a.end)} · rời trang ${a.blur} lần · trắc nghiệm ${vn(a.obj)} điểm (chấm tự động).</p>` + tl.map((it, i) => { const q = R.B.Q[it.qid]; const an = a.ans?.[it.qid];
    return `<div class="q pt-q" style="margin-bottom:12px"><div class="q-h"><b>Tự luận ${i + 1}</b><span class="tag">${vn(it.pts)} điểm</span>${a.self?.[it.qid] != null ? `<span class="pill p-warn">HS tự chấm ${vn(a.self[it.qid])}</span>` : ''}${an?.ch?.k ? `<span class="tag">HS vẽ biểu đồ ${esc((CHT[an.ch.k] || '').toLowerCase())} trên máy</span>` : ''}</div>
      <details><summary class="muted">Xem đề</summary><div class="hsg-rich">${q.h}</div></details><div class="pt-mine"><div class="lab">Bài làm</div><div class="pt-tx">${esc(an?.tx || '') || '<span class="muted">(bỏ trống)</span>'}</div></div>
      <details class="hsg-tip"><summary>${ic('book')} Hướng dẫn chấm</summary><div class="hsg-ans">${scoredAns(q.ans, it.pts)}</div></details>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><label class="pt-self"><span>Điểm:</span><input class="inp mono" inputmode="decimal" data-gs="${esc(it.qid)}" value="${cur.tl?.[it.qid] ?? a.self?.[it.qid] ?? ''}"><span class="muted">/ ${vn(it.pts)}</span></label><input class="inp" style="flex:1;min-width:220px" data-gc="${esc(it.qid)}" placeholder="Nhận xét ngắn cho học sinh (không bắt buộc)" value="${esc(cur.cm?.[it.qid] || '')}"></div></div>`; }).join(''),
    foot: `<button class="btn" data-no>Đóng</button><button class="btn pri" data-ok>${ic('check')} Lưu điểm</button>` });
  $('[data-no]', m.el).onclick = m.close;
  $('[data-ok]', m.el).onclick = () => { const g = { tl: {}, cm: {}, ts: Date.now() }; let bad = false;
    $$('[data-gs]', m.el).forEach(i => { const it = tl.find(x => x.qid === i.dataset.gs); const v = toNum(i.value); if (v == null || v < 0 || v > it.pts || Math.abs(v * 4 - Math.round(v * 4)) > 1e-9) { bad = true; i.classList.add('bad'); } else { i.classList.remove('bad'); g.tl[it.qid] = v; } });
    $$('[data-gc]', m.el).forEach(i => { if (i.value.trim()) g.cm[i.dataset.gc] = i.value.trim(); });
    if (bad) { toast('Nhập điểm từng câu từ 0 đến tối đa, bội số của 0,25', 'alert'); return; }
    D.act.ptGrade(a.s || a.sid, a.id, g); m.close(); toast('Đã lưu điểm tự luận', 'check'); };
}
function assign(R) {
  const { c, room, B } = R; let units = [], mode = 'auto', deId = B.de?.[0]?.id, seed = Date.now() % 2147483647; let items = [];
  const pad = n => String(n).padStart(2, '0'); const loc = ts => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const t0 = Date.now(); const m = modal({ title: 'Giao đề cho lớp ' + c.name, wide: true, body: `<div class="stack" style="gap:12px">
      <div class="seg" id="aMode"><button type="button" data-m="auto" class="on">Toàn chương trình</button><button type="button" data-m="chon">Chọn ${unitWord(room)}</button>${B.de ? `<button type="button" data-m="de">${room === 'mh' ? 'Đề minh hoạ có sẵn' : 'Đề tự luyện'}</button>` : ''}</div>
      <div id="aSrc"></div>
      <label class="field"><span>Tên đề</span><input class="inp" id="aTitle"></label>
      <div class="row" style="gap:10px;flex-wrap:wrap"><label class="field"><span>Giờ mở</span><input class="inp" type="datetime-local" id="aOpen" value="${loc(t0)}"></label><label class="field"><span>Giờ đóng</span><input class="inp" type="datetime-local" id="aDue" value="${loc(t0 + 2 * 864e5)}"></label><label class="field"><span>Thời gian làm bài</span><input class="inp" value="${ROOM[room].min} phút" disabled></label></div>
      <div id="aPrev" class="pt-prev"></div></div>`, foot: `<button class="btn" data-no>Huỷ</button><button class="btn" data-re>${ic('shuffle')} Đổi đề khác</button><button class="btn pri" data-ok>${ic('megaphone')} Giao đề</button>` });
  const gen = () => { items = mode === 'de' ? deItems(B, B.de.find(d => d.id === deId)) : makeOf(R, mode === 'chon' ? units : [], seed); prev(); };
  const prev = () => { const n = { mc: 0, ds: 0, tln: 0, tl: 0 }; items.forEach(it => n[it.t]++);
    $('#aPrev', m.el).innerHTML = items.length ? `<div class="muted" style="font-size:12.5px;margin-bottom:6px">${items.length} câu · ${vn(maxOf(items))} điểm: ${Object.entries(n).filter(([, v]) => v).map(([k2, v]) => `${v} câu ${partOf(room, k2).toLowerCase()}`).join(', ')}</div><ol class="pt-prevlist">${items.map(it => { const q = B.Q[it.qid]; const tx = (q.h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return `<li><span class="tag">${it.t === 'tl' ? 'TL' : it.t.toUpperCase()}</span> ${esc(tx.slice(0, 140))}${tx.length > 140 ? '…' : ''}</li>`; }).join('')}</ol>` : '<p class="muted">Chưa có câu hỏi – hãy chọn phần đưa vào đề.</p>';
    const tt = $('#aTitle', m.el); if (!tt.dataset.edited) tt.value = mode === 'de' ? B.de.find(d => d.id === deId).title : `${room === 'hsg' ? 'Đề thi HSG Địa lí ' + R.g : room === 'mh' ? 'Đề minh hoạ Địa lí ' + R.g : 'Đề thi thử tốt nghiệp THPT'} – ${dfull(Date.now())}`; };
  const src = () => { $('#aSrc', m.el).innerHTML = mode === 'chon' ? `<div class="pt-units" style="max-height:240px">${unitList(R, units)}</div>` : mode === 'de' ? `<div class="row" style="gap:6px;flex-wrap:wrap">${B.de.map(d => `<button type="button" class="btn sm ${d.id === deId ? 'pri' : ''}" data-de="${d.id}">${esc(d.title)}</button>`).join('')}</div>` : `<p class="muted" style="margin:0;font-size:13px">Máy chọn câu trải đều toàn bộ chương trình${room === 'hsg' ? ', đa dạng dạng câu hỏi, có 1 câu kĩ năng (nếu khối có).' : room === 'mh' ? ' theo cấu trúc 18 câu ABCD, 4 câu tự luận ngắn, 6 câu tính toán.' : ' theo cấu trúc 18 – 4 – 6 câu.'}</p>`;
    $$('#aSrc input[type=checkbox]', m.el).forEach(i => (i.onchange = () => { units = $$('#aSrc input[type=checkbox]', m.el).filter(x => x.checked).map(x => x.value); gen(); }));
    $$('#aSrc [data-de]', m.el).forEach(b => (b.onclick = () => { deId = b.dataset.de; src(); gen(); })); };
  $$('#aMode button', m.el).forEach(b => (b.onclick = () => { mode = b.dataset.m; $$('#aMode button', m.el).forEach(x => x.classList.toggle('on', x === b)); src(); gen(); }));
  $('#aTitle', m.el).oninput = e => (e.target.dataset.edited = 1);
  $('[data-re]', m.el).onclick = () => { seed = (seed * 48271) % 2147483647; gen(); };
  $('[data-no]', m.el).onclick = m.close;
  $('[data-ok]', m.el).onclick = () => { const open = new Date($('#aOpen', m.el).value).getTime(), due = new Date($('#aDue', m.el).value).getTime();
    if (!items.length) { toast('Đề chưa có câu hỏi', 'alert'); return; } if (!(open < due)) { toast('Giờ đóng phải sau giờ mở', 'alert'); return; }
    D.act.savePT({ id: uid('pt'), kind: 'pt', cat: 'pt', room, g: R.g, title: $('#aTitle', m.el).value.trim() || 'Đề thi thử', units: mode === 'chon' ? units : [], items, min: ROOM[room].min, open, due, status: 'open', created: Date.now(), opts: { antiCheat: true } });
    m.close(); toast('Đã giao đề cho lớp', 'check'); };
  src(); gen();
}
