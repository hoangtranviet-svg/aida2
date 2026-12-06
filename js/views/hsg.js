// Ôn thi học sinh giỏi Địa lí – kiến thức trọng tâm, mô hình 3D, hình minh hoạ và toàn bộ câu hỏi theo từng bài.
// HS phải nộp bài làm (tự luận) hoặc chọn đáp án (trắc nghiệm) thì mới xem được đáp án mẫu. GV xem được đáp án và bài làm của HS.
import * as D from '../core/data.js';
import { $, $$, esc, toast, store, modal, dfull, rel } from '../core/util.js';
import { ic } from '../core/icons.js';

const V = new URL(import.meta.url).searchParams.get('v') || '';
const GRADES = { 10: 'Địa lí 10', 11: 'Địa lí 11' };
const READY = [10, 11]; // khối đã có dữ liệu
const cache = {};
const load = g => (cache[g] ||= fetch(`hsg/${g}.json?v=${V}`).then(r => { if (!r.ok) throw new Error('Chưa có dữ liệu ôn thi khối ' + g); return r.json(); }));

// Dạng câu hỏi HSG và dàn ý trả lời chuẩn (theo Phần A của tài liệu bồi dưỡng)
const TYPE = {
  1: ['So sánh, phân biệt', ['Nêu khái niệm/đặc điểm của từng đối tượng theo <b>cùng các tiêu chí</b>.', 'Chỉ ra điểm <b>giống nhau</b>.', 'Chỉ ra điểm <b>khác nhau</b> theo từng tiêu chí (lập bảng nếu được).', 'Giải thích nguyên nhân khác nhau (nếu đề hỏi).']],
  2: ['Phân tích đặc điểm', ['Khái quát đối tượng.', 'Tách thành các <b>đặc điểm lớn</b> (mỗi đặc điểm một ý).', 'Mỗi ý: nêu đặc điểm → dẫn chứng/số liệu → giải thích ngắn.']],
  3: ['Phân tích tác động', ['Nêu đặc điểm của <b>đối tượng tác động</b>.', 'Nêu đặc điểm của <b>đối tượng bị tác động</b>.', 'Phân tích từng tác động cụ thể: tích cực – tiêu cực, theo từng mặt (kinh tế, xã hội, môi trường…).']],
  4: ['Mối quan hệ', ['Khái quát hai đối tượng.', 'A tác động đến B (từng ý).', 'B tác động trở lại A (từng ý).', 'Kết luận: mối quan hệ qua lại, thúc đẩy/kìm hãm nhau.']],
  5: ['Giải thích (nhân quả)', ['Xác định <b>đối tượng/hiện tượng</b> cần giải thích.', 'Nêu các <b>nhân tố</b> tác động.', 'Vận dụng <b>từng nhân tố</b> để giải thích (mỗi nhân tố là một ý, có dẫn chứng).']],
  6: ['Quy luật địa lí', ['Xác định nội dung thuộc <b>quy luật nào</b>.', 'Nêu khái niệm, nguyên nhân của quy luật.', 'Trình bày biểu hiện → vận dụng để giải thích.']],
  7: ['Bài tập kĩ năng', ['Xử lí số liệu (ghi công thức, đơn vị).', 'Chọn/vẽ biểu đồ phù hợp (tên, chú giải, số liệu).', 'Nhận xét: khái quát → chi tiết, có số liệu dẫn chứng.', 'Giải thích nguyên nhân.']],
};
const SELF = { full: ['Đủ ý', 'p-good'], part: ['Thiếu ý', 'p-warn'], miss: ['Chưa đúng', 'p-bad'] };
const MIN = 40; // số kí tự tối thiểu của bài làm tự luận

export default {
  title: 'Ôn thi học sinh giỏi',
  onData: (why, local) => (why.type === 'attempt' && !local) || why.type === 'switch',
  async render(el, ctx, params) {
    const u = D.me(); const c = D.cls(); const gv = u.role === 'gv';
    const g = READY.includes(+params.g) ? +params.g : READY.includes(c?.grade) ? c.grade : 10;
    el.innerHTML = `<div class="empty">${ic('book')}<b>Đang tải tài liệu ôn thi…</b></div>`;
    const { FIGS } = await import('./hsg-figs.js' + (V ? '?v=' + V : ''));
    let data; try { data = await load(g); } catch (e) { el.innerHTML = `<div class="empty">${ic('alert')}<b>${esc(e.message)}</b></div>`; return; }
    const KEY = 'aida2-hsg-' + u.uid;
    // bài làm của em: lưu trên máy + đồng bộ từ máy chủ; {redo: ts} = em bấm "Làm lại" (ẩn kết quả cũ hơn thời điểm đó)
    const mine = () => { const m = { ...(store.get(KEY) || {}) }; (c?.attempts || []).filter(a => a.kind === 'hsg' && a.s === u.uid).forEach(a => { const o = m[a.qid]; if (!o || (o.redo ? o.redo : o.ts || 0) < a.ts) m[a.qid] = { t: a.text, ch: a.choice, ok: a.ok, self: a.self, ts: a.ts }; }); Object.keys(m).forEach(k => { if (m[k]?.redo) delete m[k]; }); return m; };
    let M = mine();
    const total = data.units.reduce((s, x) => s + x.qs.length, 0);
    const done = un => un.qs.filter(q => M[q.id]).length;
    const hsAns = qid => (c?.attempts || []).filter(a => a.kind === 'hsg' && a.qid === qid).sort((a, b) => b.ts - a.ts);
    const unitIdx = Math.max(0, data.units.findIndex(x => x.id === params.u));
    let ui = unitIdx, filter = params.f || 'all', showAns = gv;

    function head() {
      const n = Object.keys(M).filter(k => k.startsWith(g + '-')).length;
      return `<div class="card hsg-hero"><div class="row" style="justify-content:space-between;gap:14px;flex-wrap:wrap"><div class="stack" style="gap:6px;min-width:0">
        <span class="eyebrow">Ôn thi học sinh giỏi · ${GRADES[g]}</span><h2 style="margin:0">Kiến thức trọng tâm và ${total} câu hỏi có đáp án mẫu</h2>
        <p class="muted" style="margin:0;font-size:13.5px">${gv ? 'Thầy cô xem được đáp án mẫu và bài làm của từng học sinh.' : 'Em viết bài làm (hoặc chọn đáp án) rồi bấm <b>Nộp</b> thì mới mở được đáp án mẫu. Đối chiếu và tự chấm để biết mình còn thiếu ý nào.'}</p></div>
        <div class="row" style="gap:8px">${Object.entries(GRADES).map(([k, n]) => `<button class="btn ${+k === g ? 'pri' : ''}" data-g="${k}" ${READY.includes(+k) ? '' : 'disabled title="Đang biên soạn"'}>${n}${READY.includes(+k) ? '' : ' (sắp có)'}</button>`).join('')}
          <button class="btn" data-act="guide">${ic('book')} Các dạng câu hỏi & cách trả lời</button></div></div>
        ${gv ? '' : `<div class="prog" style="margin-top:14px"><i style="width:${(n / total * 100).toFixed(1)}%"></i></div><div class="muted" style="font-size:12.5px;margin-top:6px">Em đã làm <b>${n}</b>/${total} câu</div>`}</div>`;
    }
    function side() {
      let last = -1;
      return `<nav class="hsg-side card" aria-label="Danh sách bài">${data.units.map((x, i) => { const ch = x.ch !== last ? `<div class="hsg-ch">${esc(data.chapters[x.ch])}</div>` : ''; last = x.ch;
        const d = done(x); const nA = gv ? new Set((c?.attempts || []).filter(a => a.kind === 'hsg' && a.unit === x.id).map(a => a.s)).size : 0;
        return ch + `<button class="hsg-u ${i === ui ? 'on' : ''}" data-u="${i}"><span class="t">${esc(x.title)}</span><span class="n">${gv ? (nA ? nA + ' HS' : x.qs.length + ' câu') : d + '/' + x.qs.length}</span>${gv ? '' : `<i style="width:${(d / x.qs.length * 100).toFixed(0)}%"></i>`}</button>`; }).join('')}</nav>`;
    }
    function qCard(q, k) {
      const r = M[q.id]; const open = gv ? showAns : !!r; const tp = TYPE[q.type];
      const stem = `<div class="hsg-qh"><span class="hsg-n">Câu ${k + 1}</span>${q.tn ? '<span class="pill p-open plain">Trắc nghiệm</span>' : `<span class="pill p-review plain">${tp[0]}</span>`}${r && !gv ? `<span class="pill ${q.tn ? (r.ok ? 'p-good' : 'p-bad') : SELF[r.self]?.[1] || 'p-good'}">${q.tn ? (r.ok ? 'Đúng' : 'Sai') : SELF[r.self]?.[0] || 'Đã nộp'}</span>` : ''}</div><div class="hsg-stem">${q.q}</div>${chartOf(q.q)}`;
      let body = '';
      if (q.tn) {
        body = `<div class="hsg-opts">${Object.entries(q.opts).map(([L, t]) => { const cls = open ? (L === q.key ? 'ok' : r?.ch === L ? 'no' : '') : ''; return `<button class="hsg-opt ${cls}" data-q="${q.id}" data-ch="${L}" ${open ? 'disabled' : ''}><b>${L}</b><span>${esc(t)}</span></button>`; }).join('')}</div>
          ${open ? `<div class="hsg-ans tn"><b>Đáp án: ${q.key || '–'}</b>${r && !gv ? ` · em chọn ${r.ch} – ${r.ok ? 'chính xác!' : 'chưa đúng, xem lại kiến thức trọng tâm của bài.'}` : ''}</div>` : ''}`;
      } else {
        const guideBox = `<details class="hsg-tip"><summary>${ic('spark')} Dàn ý trả lời dạng “${tp[0]}”</summary><ol>${tp[1].map(x => `<li>${x}</li>`).join('')}</ol></details>`;
        if (gv) body = guideBox + (open ? `<div class="hsg-ans"><div class="hsg-ans-h">${ic('check')} Đáp án mẫu (hướng dẫn chấm)</div>${q.ans || '<p class="muted">Tài liệu không có hướng dẫn cho câu này.</p>'}</div>` : '') + gvAnswers(q);
        else if (!r) body = guideBox + `<textarea class="inp hsg-ta" data-q="${q.id}" rows="6" placeholder="Viết bài làm của em theo dàn ý: mỗi ý một dòng, bắt đầu bằng dấu “-”…">${esc(store.get(KEY + '-draft-' + q.id) || '')}</textarea>
          <div class="row" style="justify-content:space-between;gap:8px;margin-top:8px"><span class="muted hsg-cnt" style="font-size:12px">Viết ít nhất ${MIN} kí tự để nộp</span><button class="btn pri" data-sub="${q.id}" disabled>${ic('lock')} Nộp bài & mở đáp án mẫu</button></div>`;
        else body = `<div class="hsg-mine"><div class="hsg-ans-h">${ic('pen')} Bài làm của em <span class="muted" style="font-weight:400">· ${dfull(r.ts)}</span></div><div class="hsg-mine-t">${esc(r.t || '').replace(/\n/g, '<br>')}</div></div>
          <div class="hsg-ans"><div class="hsg-ans-h">${ic('check')} Đáp án mẫu (hướng dẫn chấm)</div>${q.ans}</div>
          <div class="row hsg-self" style="gap:8px;margin-top:10px;align-items:center"><span class="muted" style="font-size:12.5px">Em tự đánh giá:</span>${Object.entries(SELF).map(([k2, [t, p]]) => `<button class="btn sm ${r.self === k2 ? 'pri' : ''}" data-self="${k2}" data-q="${q.id}">${t}</button>`).join('')}<button class="btn sm" data-redo="${q.id}" style="margin-left:auto">${ic('repeat')} Làm lại</button></div>`;
      }
      return `<article class="card hsg-q" id="q-${q.id}">${stem}${body}</article>`;
    }
    function gvAnswers(q) {
      const L = hsAns(q.id); if (!L.length) return '<div class="muted" style="font-size:12.5px;margin-top:10px">Chưa có học sinh nộp bài câu này.</div>';
      const seen = new Set(); const rows = L.filter(a => !seen.has(a.s) && seen.add(a.s));
      return `<details class="hsg-tip" open><summary>${ic('users')} Bài làm của học sinh (${rows.length})</summary><div class="hsg-hs">${rows.map(a => `<div class="hsg-hs-i"><div class="row" style="justify-content:space-between"><b>${esc(D.userName(a.s))}</b><span class="muted" style="font-size:12px">${a.self ? SELF[a.self][0] + ' · ' : ''}${rel(a.ts)}</span></div><div>${esc(a.text || '').replace(/\n/g, '<br>')}</div></div>`).join('')}</div></details>`;
    }
    function unit() {
      const x = data.units[ui]; const fig = x.fig && FIGS[x.fig];
      const qs = x.qs.map((q, k) => [q, k]).filter(([q]) => filter === 'all' || (filter === 'tl' && !q.tn) || (filter === 'tn' && q.tn) || (filter === 'todo' && !M[q.id]));
      return `<div class="stack" style="gap:16px;min-width:0">
        <div class="card"><span class="eyebrow">${esc(data.chapters[x.ch])}</span><h2 style="margin:4px 0 10px">${esc(x.title)}</h2>
          ${x.yccd.length ? `<details class="hsg-tip"><summary>${ic('target')} Yêu cầu cần đạt</summary><ul>${x.yccd.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''}
          <div class="hsg-keys"><div class="hsg-keys-h">${ic('flame')} Ý chính cần nhớ</div><ol>${x.keys.map(t => `<li>${t}</li>`).join('')}</ol></div></div>
        ${fig ? `<figure class="card hsg-figc"><div class="hsg-ans-h">${ic('layers')} Hình minh hoạ: ${esc(fig.t)}</div>${fig.svg()}<figcaption>${esc(fig.cap)}</figcaption></figure>` : ''}
        ${x.map ? `<figure class="card hsg-figc"><div class="hsg-ans-h">${ic('map')} Bản đồ: ${esc(x.map.t)}</div>${x.map.svg}<figcaption>Bản đồ vẽ từ dữ liệu Natural Earth 1:50m. Rê chuột (hoặc chạm) vào một nước để xem tên.</figcaption></figure>` : ''}
        ${mats(x).length ? `<div class="card"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><div class="hsg-ans-h" style="margin:0">${ic(x.labs.length ? 'cube' : 'slides')} ${x.labs.length ? 'Mô hình 3D để quan sát' : 'Bài giảng minh hoạ'}</div><div class="seg" id="labs">${mats(x).map(([url, n], i) => `<button data-lab="${esc(url)}" class="${i === 0 ? 'on' : ''}">${esc(n)}</button>`).join('')}</div></div>
          <div class="hsg-lab" id="labbox"><button class="btn" id="labgo">${ic('play')} Mở ${x.labs.length ? 'mô hình 3D' : 'bài giảng'}</button><span class="muted" style="font-size:12.5px">${x.labs.length ? 'Xoay, phóng to, bấm vào từng bộ phận để xem giải thích.' : 'Xem lại bài giảng có bản đồ, biểu đồ, hình minh hoạ.'}</span></div></div>` : ''}
        ${x.know ? `<details class="card hsg-know"><summary><b>${ic('book')} Kiến thức cơ bản và chuyên sâu</b><span class="muted" style="font-size:12.5px"> · bấm để mở</span></summary><div class="hsg-rich">${x.know}</div></details>` : ''}
        <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:4px"><h3 style="margin:0">Câu hỏi và đáp án mẫu (${x.qs.length} câu)</h3>
          <div class="seg" id="flt">${[['all', 'Tất cả'], ['tl', 'Tự luận'], ['tn', 'Trắc nghiệm'], ...(gv ? [] : [['todo', 'Chưa làm']])].map(([k, t]) => `<button data-f="${k}" class="${filter === k ? 'on' : ''}">${t}</button>`).join('')}</div>
          ${gv ? `<button class="btn sm" id="tgl">${showAns ? ic('eye') + ' Ẩn đáp án (trình chiếu)' : ic('eye') + ' Hiện đáp án'}</button>` : ''}</div>
        ${qs.length ? qs.map(([q, k]) => qCard(q, k)).join('') : `<div class="empty">${ic('check')}<b>Em đã làm hết câu hỏi của bài này</b></div>`}
        <div class="row" style="justify-content:space-between">${ui > 0 ? `<button class="btn" data-u="${ui - 1}">${ic('chevL')} Bài trước</button>` : '<span></span>'}${ui < data.units.length - 1 ? `<button class="btn pri" data-u="${ui + 1}">Bài sau ${ic('chevR')}</button>` : ''}</div></div>`;
    }
    function paint(keepScroll) {
      const y = scrollY;
      el.innerHTML = head() + `<div class="hsg-grid">${side()}<div id="hsgMain">${unit()}</div></div>`;
      if (keepScroll) scrollTo(0, y);
      wire();
    }
    function wire() {
      $$('[data-g]', el).forEach(b => (b.onclick = () => ctx.go('on-thi-hsg', { g: +b.dataset.g })));
      $$('[data-u]', el).forEach(b => (b.onclick = () => { ui = +b.dataset.u; filter = 'all'; Object.assign(ctx.params, { u: data.units[ui].id, f: 'all', g }); paint(); scrollTo({ top: 0 }); }));
      $$('#flt button', el).forEach(b => (b.onclick = () => { filter = b.dataset.f; ctx.params.f = filter; paint(true); }));
      $('[data-act="guide"]', el).onclick = () => modal({ title: 'Các dạng câu hỏi HSG và cách trả lời', wide: true, body: `<div class="hsg-rich">${data.guide || '<p>Đang cập nhật.</p>'}</div>` });
      $('#tgl', el) && ($('#tgl', el).onclick = () => { showAns = !showAns; paint(true); });
      const labs = $('#labs', el); let lab = labs?.querySelector('button')?.dataset.lab;
      const openLab = () => { $('#labbox', el).innerHTML = `<iframe src="${lab}" title="Học liệu minh hoạ" loading="lazy" allow="fullscreen"></iframe>`; };
      labs && $$('button', labs).forEach(b => (b.onclick = () => { lab = b.dataset.lab; $$('button', labs).forEach(o => o.classList.toggle('on', o === b)); if ($('#labbox iframe', el)) openLab(); }));
      $('#labgo', el) && ($('#labgo', el).onclick = openLab);
      // trắc nghiệm
      $$('.hsg-opt:not([disabled])', el).forEach(b => (b.onclick = () => {
        const q = findQ(b.dataset.q); const ok = b.dataset.ch === q.key; save(q, { ch: b.dataset.ch, ok }); toast(ok ? 'Chính xác!' : 'Chưa đúng – xem đáp án và lời giải', ok ? 'check' : 'alert'); paint(true);
      }));
      // tự luận
      $$('.hsg-ta', el).forEach(ta => { const btn = el.querySelector(`[data-sub="${ta.dataset.q}"]`); const cnt = ta.parentElement.querySelector('.hsg-cnt') || ta.nextElementSibling.querySelector('.hsg-cnt');
        const upd = () => { const n = ta.value.trim().length; btn.disabled = n < MIN; cnt.textContent = n < MIN ? `Viết ít nhất ${MIN} kí tự để nộp (${n}/${MIN})` : `${n} kí tự – sẵn sàng nộp`; store.set(KEY + '-draft-' + ta.dataset.q, ta.value); };
        ta.oninput = upd; upd(); });
      $$('[data-sub]', el).forEach(b => (b.onclick = () => { const q = findQ(b.dataset.sub); const t = el.querySelector(`.hsg-ta[data-q="${q.id}"]`).value.trim(); if (t.length < MIN) return; save(q, { t }); store.set(KEY + '-draft-' + q.id, null); toast('Đã nộp – đối chiếu với đáp án mẫu và tự đánh giá nhé', 'check'); paint(true); el.querySelector('#q-' + CSS.escape(q.id))?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }));
      $$('[data-self]', el).forEach(b => (b.onclick = () => { const q = findQ(b.dataset.q); save(q, { ...M[q.id], self: b.dataset.self }); paint(true); }));
      $$('[data-redo]', el).forEach(b => (b.onclick = () => { const q = findQ(b.dataset.redo); store.set(KEY + '-draft-' + q.id, M[q.id]?.t || ''); const S = store.get(KEY) || {}; S[q.id] = { redo: Date.now() }; store.set(KEY, S); M = mine(); paint(true); }));
    }
    const findQ = id => data.units.flatMap(x => x.qs).find(q => q.id === id);
    function save(q, r) {
      const rec = { ...r, ts: Date.now() }; M[q.id] = rec; const S = store.get(KEY) || {}; S[q.id] = rec; store.set(KEY, S);
      if (c) D.act.addAttempt({ kind: 'hsg', g, unit: data.units.find(x => x.qs.includes(q)).id, qid: q.id, text: (r.t || '').slice(0, 4000), choice: r.ch || null, ok: q.tn ? !!r.ok : null, self: r.self || null });
    }
    paint();
    return () => {};
  },
};
const mats = x => [...(x.labs || []).map(l => ['lab.html?embed=1#' + l, LABN[l] || 'Mô hình ' + l]), ...(x.decks || []).map(d => ['deck.html?embed=1#' + d, DECKN[d] || 'Bài giảng'])];
const DECKN = { '11-09': 'Bài 9 – Liên minh châu Âu', '11-11': 'Bài 11 – Đông Nam Á' };

// Vẽ biểu đồ minh hoạ từ bảng số liệu trong câu hỏi (cột ghép; cơ cấu % → cột chồng 100%)
const PAL = ['#1f6f7d', '#e0782a', '#f2b632', '#5fb0a0', '#8e6bbf', '#c0392b'];
const num = t => { const v = parseFloat(String(t).replace(/\s/g, '').replace(/\./g, '').replace(',', '.')); return isNaN(v) ? null : v; };
function chartOf(html) {
  if (!html.includes('<table')) return '';
  const box = document.createElement('div'); box.innerHTML = html; const tb = box.querySelector('table'); if (!tb) return '';
  const rows = [...tb.querySelectorAll('tr')].map(r => [...r.children].map(c => c.textContent.replace(/\s+/g, ' ').trim())).filter(r => r.some(Boolean));
  if (rows.length < 2) return '';
  const head = rows[0].slice(1); let series = rows.slice(1).map(r => ({ n: r[0], v: r.slice(1).map(num) })).filter(s => s.v.filter(v => v != null).length >= Math.max(2, head.length - 1));
  if (!series.length || !head.length || series.length > 6 || head.length > 12) return '';
  // bảng xoay (năm theo hàng): nếu số cột dữ liệu ít hơn số hàng và tiêu đề hàng là năm → giữ nguyên, vẫn vẽ theo cột
  const title = (tb.previousElementSibling?.textContent || box.querySelector('strong')?.textContent || '').replace(/\s+/g, ' ').trim();
  const pctMode = /%|cơ cấu|tỉ trọng/i.test(title) && head.every((_, j) => { const s = series.reduce((a, x) => a + (x.v[j] || 0), 0); return s > 95 && s < 105; });
  const W = 640, H = 300, L = 54, R = 14, T = 18, B = 46; const pw = W - L - R, ph = H - T - B; const gw = pw / head.length;
  const max = pctMode ? 100 : (m => { const p = 10 ** Math.floor(Math.log10(m)); const f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; })(Math.max(...series.flatMap(x => x.v.filter(v => v != null))) * 1.08 || 1);
  const y = v => T + ph - v / max * ph; let g = '';
  for (let k = 0; k <= 5; k++) { const v = max / 5 * k; g += `<path d="M${L} ${y(v)}H${W - R}" stroke="#e6e1d3"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#7a7464">${(Math.round(v * 10) / 10).toLocaleString('vi-VN')}</text>`; }
  head.forEach((h, j) => {
    const x0 = L + gw * j;
    if (pctMode) { let acc = 0; series.forEach((s, i) => { const v = s.v[j] || 0; g += `<rect x="${x0 + gw * .2}" y="${y(acc + v)}" width="${gw * .6}" height="${y(acc) - y(acc + v)}" fill="${PAL[i]}"><title>${esc(s.n)}: ${String(s.v[j]).replace('.', ',')}</title></rect>`; acc += v; }); }
    else { const bw = gw * .78 / series.length; series.forEach((s, i) => { const v = s.v[j]; if (v == null) return; g += `<rect x="${x0 + gw * .11 + bw * i}" y="${y(Math.max(0, v))}" width="${bw - 2}" height="${Math.abs(y(0) - y(v))}" rx="2" fill="${PAL[i]}"><title>${esc(s.n)}: ${String(v).replace('.', ',')}</title></rect>`; }); }
    g += `<text x="${x0 + gw / 2}" y="${H - B + 18}" text-anchor="middle" font-size="11.5" fill="#26323a">${esc(h).slice(0, 18)}</text>`;
  });
  const leg = series.map((s, i) => `<span><i style="background:${PAL[i]}"></i>${esc(s.n)}</span>`).join('');
  return `<details class="hsg-tip hsg-chart"><summary>${ic('chart')} Biểu đồ minh hoạ vẽ từ bảng số liệu${pctMode ? ' (cột chồng 100%)' : ''}</summary><svg viewBox="0 0 ${W} ${H}" class="hsg-fig">${g}<path d="M${L} ${y(0)}H${W - R}" stroke="#9a937f"/></svg><div class="hsg-leg">${leg}</div><div class="muted" style="font-size:12px">Biểu đồ chỉ để em hình dung số liệu – khi đi thi cần tự chọn dạng biểu đồ phù hợp với yêu cầu đề bài.</div></details>`;
}
const LABN = { '02': 'Phương pháp bản đồ', '03': 'GPS, bản đồ số', '04': 'Hình thành Trái Đất', '05': 'Chuyển động Trái Đất', '06': 'Kiến tạo mảng', '07': 'Nội lực, ngoại lực', '08': 'Động đất, núi lửa',
  '09': 'Khí quyển', '10': 'Đới khí hậu', '11': 'Nước trên lục địa', '12': 'Nước biển', '13': 'Chế độ nước sông Hồng', '14': 'Đất', '15': 'Sinh quyển', '16': 'Phân bố đất, sinh vật', '17': 'Vỏ địa lí', '18': 'Địa đới, phi địa đới',
  '19': 'Dân số', '20': 'Phân bố dân cư, đô thị', '21': 'Nguồn lực', '22': 'GDP, GNI', '23': 'Nhân tố nông nghiệp', '24': 'Ngành nông nghiệp', '25': 'Lâm nghiệp, thuỷ sản', '26': 'Tổ chức lãnh thổ NN', '27': 'Sản lượng lương thực',
  '28': 'Nhân tố công nghiệp', '29': 'Ngành công nghiệp', '30': 'Tổ chức lãnh thổ CN', '31': 'Năng lượng tái tạo', '33': 'Dịch vụ', '34': 'Giao thông vận tải', '35': 'Bưu chính viễn thông', '36': 'Du lịch', '37': 'Thương mại, tài chính', '39': 'Môi trường, tài nguyên', '40': 'Phát triển bền vững' };
