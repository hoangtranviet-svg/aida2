// Ôn thi học sinh giỏi Địa lí – kiến thức trọng tâm, mô hình 3D, hình minh hoạ và toàn bộ câu hỏi theo từng bài.
// HS phải nộp bài làm (tự luận) hoặc chọn đáp án (trắc nghiệm) thì mới xem được đáp án mẫu. GV xem được đáp án và bài làm của HS.
import * as D from '../core/data.js?v=20270102b';
import { $, $$, esc, toast, store, modal, dfull, rel, saveFile } from '../core/util.js?v=20270102b';
import { ic } from '../core/icons.js?v=20270102b';
import { MOD } from '../core/qbank.js?v=20270102b';

const V = new URL(import.meta.url).searchParams.get('v') || '';
const GRADES = { 9: 'Địa lí 9', 10: 'Địa lí 10', 11: 'Địa lí 11', 12: 'Địa lí 12' };
const READY = [9, 10, 11, 12]; // khối đã có dữ liệu
// Công cụ luyện tập kèm theo từng khối (mã chung ở hl11.js)
const TOOLS = {
  9: [['bd', 'Luyện biểu đồ', 'chart']],
  11: [['lab', 'Phòng số liệu', 'chart'], ['atlas', 'Atlas số', 'globe'], ['sim', 'Mô phỏng ra quyết định', 'target'], ['story', 'Bản đồ kể chuyện', 'map']],
  12: [['bd', 'Luyện biểu đồ', 'chart']],
};
const CD = [10, 11]; // khối có giáo án chuyên đề (hsg/cd<khối>.json)
const tabsOf = g => [...(CD.includes(g) ? [['cd', 'Giáo án chuyên đề', 'layers']] : []), ...(TOOLS[g] || [])];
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
  8: ['Đúng/Sai', ['Đọc kĩ từng nhận định a), b), c), d).', 'Đối chiếu với kiến thức hoặc số liệu, <b>tính toán kiểm tra</b> nếu cần.', 'Ghi Đúng hoặc Sai cho từng ý, kèm lí do ngắn.']],
  9: ['Trả lời ngắn', ['Xác định <b>công thức</b> cần dùng.', 'Tính đúng <b>đơn vị</b> và làm tròn theo yêu cầu.', 'Ghi đáp số cuối cùng.']],
  10: ['Nhận xét và giải thích số liệu', ['Đọc tên bảng, đơn vị, mốc năm; tính thêm <b>hiệu, số lần gấp</b> nếu cần.', 'Nhận xét: khái quát xu hướng chung → từng đối tượng → điểm đặc biệt, <b>có số liệu dẫn chứng</b>.', 'Giải thích: mỗi nhận xét một nguyên nhân tương ứng.']],
  7: ['Bài tập kĩ năng', ['Xử lí số liệu (ghi công thức, đơn vị).', 'Chọn/vẽ biểu đồ phù hợp (tên, chú giải, số liệu).', 'Nhận xét: khái quát → chi tiết, có số liệu dẫn chứng.', 'Giải thích nguyên nhân.']],
};
const SELF = { full: ['Đủ ý', 'p-good'], part: ['Thiếu ý', 'p-warn'], miss: ['Chưa đúng', 'p-bad'] };
const MIN = 40; // số kí tự tối thiểu của bài làm tự luận
const minOf = q => (q.type === 8 || q.type === 9 ? 1 : MIN);
const isDS = q => !!q.items; // trắc nghiệm đúng/sai (4 ý a–d)
const isTN = q => !!q.tn || isDS(q);
const DSL = 'abcd';
const dsN = (q, ch = '') => [...q.dkey].filter((k, i) => ch[i] === k).length;

export default {
  title: 'Ôn thi học sinh giỏi',
  onData: (why, local) => (why.type === 'attempt' && !local) || why.type === 'switch',
  async render(el, ctx, params) {
    const u = D.me(); const c = D.cls(); const gv = u.role === 'gv';
    // HS chỉ ôn HSG đúng khối lớp mình đang học; GV xem được mọi khối
    if (!gv) {
      if (!c) { el.innerHTML = `<div class="empty">${ic('users')}<b>Em chưa vào lớp nào</b><span>Vào lớp bằng mã lớp thầy/cô cung cấp để ôn thi HSG theo khối của mình.</span></div>`; return; }
      if (!READY.includes(c.grade) && !c.open) { el.innerHTML = `<div class="empty">${ic('book')}<b>Chưa có tài liệu ôn thi HSG ${esc(GRADES[c.grade] || 'khối ' + c.grade)}</b><span>Mỗi lớp chỉ ôn đúng khối của mình. Tài liệu khối này đang được biên soạn.</span></div>`; return; }
    }
    // lớp trải nghiệm công khai: HS chọn khối như giáo viên
    const pick = gv || !!c?.open;
    const g = !pick ? c.grade : READY.includes(+params.g) ? +params.g : READY.includes(c?.grade) ? c.grade : 10;
    el.innerHTML = `<div class="empty">${ic('book')}<b>Đang tải tài liệu ôn thi…</b></div>`;
    const { FIGS } = await import('./hsg-figs.js' + (V ? '?v=' + V : ''));
    let data, main; try { main = data = await load(g); } catch (e) { el.innerHTML = `<div class="empty">${ic('alert')}<b>${esc(e.message)}</b></div>`; return; }
    const KEY = 'aida2-hsg-' + u.uid;
    // bài làm của em: lưu trên máy + đồng bộ từ máy chủ; {redo: ts} = em bấm "Làm lại" (ẩn kết quả cũ hơn thời điểm đó)
    const mine = () => { const m = { ...(store.get(KEY) || {}) }; (c?.attempts || []).filter(a => a.kind === 'hsg' && a.s === u.uid).forEach(a => { const o = m[a.qid]; if (!o || (o.redo ? o.redo : o.ts || 0) < a.ts) m[a.qid] = { t: a.text, ch: a.choice, ok: a.ok, self: a.self, ts: a.ts }; }); Object.keys(m).forEach(k => { if (m[k]?.redo) delete m[k]; }); return m; };
    let M = mine();
    const totalOf = () => data.units.reduce((s, x) => s + x.qs.length, 0);
    const done = un => un.qs.filter(q => M[q.id] && (!isDS(q) || M[q.id].ch)).length;
    const hsAns = qid => (c?.attempts || []).filter(a => a.kind === 'hsg' && a.qid === qid).sort((a, b) => b.ts - a.ts);
    const unitIdx = Math.max(0, data.units.findIndex(x => x.id === params.u));
    let ui = unitIdx, filter = params.f || 'all', showAns = gv, mode = params.m === 'exam' && gv ? 'exam' : tabsOf(g).some(t => t[0] === params.m) ? params.m : 'learn';
    const isTool = () => !['learn', 'exam', 'cd'].includes(mode); let toolOff = null;
    // Giáo án chuyên đề dùng chung khung bài học, chỉ đổi bộ dữ liệu; mỗi bộ nhớ riêng bài đang mở
    const at = {}; let cdErr = '';
    async function useData() {
      const want = mode === 'cd' ? 'cd' + g : g; let d = main;
      if (mode === 'cd') { try { d = await load(want); cdErr = ''; } catch (e) { cdErr = e.message; mode = 'learn'; toast(cdErr, 'alert'); } }
      if (d !== data) { at[data === main ? 'm' : 'c'] = ui; data = d; ui = at[data === main ? 'm' : 'c'] ?? 0; filter = 'all'; }
    }
    if (mode === 'cd') { await useData(); ui = Math.max(0, data.units.findIndex(x => x.id === params.u)); }
    const isCd = () => data !== main;

    function head() {
      const total = totalOf(), n = data.units.reduce((s, x) => s + done(x), 0);
      return `<div class="card hsg-hero"><div class="row" style="justify-content:space-between;gap:14px;flex-wrap:wrap"><div class="stack" style="gap:6px;min-width:0">
        <span class="eyebrow">Ôn thi học sinh giỏi · ${GRADES[g]}</span><h2 style="margin:0">${isCd() ? `Giáo án ${data.units.length} chuyên đề và ${total} câu hỏi có đáp án` : `Kiến thức trọng tâm và ${total} câu hỏi có đáp án mẫu`}</h2>
        <p class="muted" style="margin:0;font-size:13.5px">${gv ? 'Thầy cô xem được đáp án mẫu và bài làm của từng học sinh.' : 'Em viết bài làm (hoặc chọn đáp án) rồi bấm <b>Nộp</b> thì mới mở được đáp án mẫu. Đối chiếu và tự chấm để biết mình còn thiếu ý nào.'}</p></div>
        <div class="row" style="gap:8px">${pick ? Object.entries(GRADES).filter(([k]) => gv || READY.includes(+k)).map(([k, n]) => `<button class="btn ${+k === g ? 'pri' : ''}" data-g="${k}" ${READY.includes(+k) ? '' : 'disabled title="Đang biên soạn"'}>${n}${READY.includes(+k) ? '' : ' (sắp có)'}</button>`).join('') : `<span class="pill p-open plain">${esc(GRADES[g])}</span>`}
          <button class="btn" data-act="guide">${ic('book')} Các dạng câu hỏi & cách trả lời</button>${gv ? `<button class="btn ${mode === 'exam' ? 'pri' : ''}" data-act="exam">${ic('wand')} Soạn đề HSG</button>` : ''}</div></div>
        ${tabsOf(g).length ? `<div class="seg hl-tabs" role="tablist" style="margin-top:14px">${[['learn', 'Kiến thức và câu hỏi', 'book'], ...tabsOf(g)].map(([k, t, i]) => `<button role="tab" data-mode="${k}" class="${mode === k ? 'on' : ''}" aria-selected="${mode === k}">${ic(i)} ${t}</button>`).join('')}</div>` : ''}
        ${gv || isTool() ? '' : `<div class="prog" style="margin-top:14px"><i style="width:${(n / total * 100).toFixed(1)}%"></i></div><div class="muted" style="font-size:12.5px;margin-top:6px">Em đã làm <b>${n}</b>/${total} câu</div>`}</div>`;
    }
    function side() {
      let last = -1;
      return `<nav class="hsg-side card" aria-label="Danh sách bài">${data.units.map((x, i) => { const ch = x.ch !== last ? `<div class="hsg-ch">${esc(data.chapters[x.ch])}</div>` : ''; last = x.ch;
        const d = done(x); const nA = gv ? new Set((c?.attempts || []).filter(a => a.kind === 'hsg' && a.unit === x.id).map(a => a.s)).size : 0;
        return ch + `<button class="hsg-u ${i === ui ? 'on' : ''}" data-u="${i}"><span class="t">${esc(x.title)}</span><span class="n">${gv ? (nA ? nA + ' HS' : x.qs.length + ' câu') : d + '/' + x.qs.length}</span>${gv ? '' : `<i style="width:${(d / x.qs.length * 100).toFixed(0)}%"></i>`}</button>`; }).join('')}</nav>`;
    }
    function qCard(q, k) {
      const r = isDS(q) && !M[q.id]?.ch ? null : M[q.id]; const open = gv ? showAns : !!r; const tp = TYPE[q.type];
      const stem = `<div class="hsg-qh"><span class="hsg-n">Câu ${k + 1}</span>${q.code ? `<span class="hsg-code" data-tip="${esc((MOD[q.m]?.bai || '') + '. ' + (MOD[q.m]?.title || ''))}">${MOD[q.m]?.bai || ''} · ${q.code}</span>` : ''}${isDS(q) ? '<span class="pill p-open plain">Trắc nghiệm đúng/sai</span>' : q.tn ? '<span class="pill p-open plain">Trắc nghiệm</span>' : `<span class="pill p-review plain">${tp[0]}</span>`}${q.src ? `<span class="pill p-good plain">${esc(q.src)}</span>` : ''}${r && !gv ? `<span class="pill ${isTN(q) ? (r.ok ? 'p-good' : 'p-bad') : SELF[r.self]?.[1] || 'p-good'}">${isDS(q) ? `Đúng ${dsN(q, r.ch)}/4 ý` : q.tn ? (r.ok ? 'Đúng' : 'Sai') : SELF[r.self]?.[0] || 'Đã nộp'}</span>` : ''}</div><div class="hsg-stem">${isDS(q) ? q.lead : q.q}</div>${chartOf(q)}${gv && q.fix ? `<div class="hsg-fixed">${ic('check')} ${esc(q.fix)}</div>` : ''}`;
      let body = '';
      if (isDS(q)) {
        const pick = r?.ch || '';
        body = `<div class="hsg-ds" data-q="${q.id}">${q.items.map((t, i) => { const k = q.dkey[i], my = pick[i]; const st = open ? (gv && !r ? '' : my === k ? 'ok' : 'no') : '';
          return `<div class="hsg-ds-r ${st}"><span class="hsg-ds-t"><b>${DSL[i]})</b> ${t}</span><span class="hsg-ds-b">${['Đ', 'S'].map(v => `<button class="${open ? (v === k ? 'key ' : '') + (my === v ? 'me' : '') : ''}" data-ds="${i}" data-v="${v}" ${open ? 'disabled' : ''}>${v === 'Đ' ? 'Đúng' : 'Sai'}</button>`).join('')}</span></div>`; }).join('')}</div>
          ${open ? `<div class="hsg-ans tn"><b>Đáp án: ${q.items.map((_, i) => `${DSL[i]}) ${q.dkey[i] === 'Đ' ? 'Đúng' : 'Sai'}`).join('; ')}</b>${r && !gv ? ` · em đúng ${dsN(q, pick)}/4 ý${dsN(q, pick) === 4 ? ' – xuất sắc!' : ''}` : ''}${q.exp ? `<div class="hsg-rich" style="margin-top:8px">${q.exp}</div>` : ''}${r && !gv ? `<div style="margin-top:8px"><button class="btn sm" data-redo="${q.id}">${ic('repeat')} Làm lại</button></div>` : ''}</div>`
            : `<div class="row" style="justify-content:space-between;gap:8px;margin-top:8px"><span class="muted hsg-dsc" style="font-size:12px">Chọn Đúng hoặc Sai cho cả 4 ý rồi bấm nộp</span><button class="btn pri" data-dsub="${q.id}" disabled>${ic('check')} Nộp & xem đáp án</button></div>`}`;
      } else if (q.tn) {
        body = `<div class="hsg-opts">${Object.entries(q.opts).map(([L, t]) => { const cls = open ? (L === q.key ? 'ok' : r?.ch === L ? 'no' : '') : ''; return `<button class="hsg-opt ${cls}" data-q="${q.id}" data-ch="${L}" ${open ? 'disabled' : ''}><b>${L}</b><span>${esc(t)}</span></button>`; }).join('')}</div>
          ${open ? `<div class="hsg-ans tn"><b>Đáp án: ${q.key || '–'}</b>${r && !gv ? ` · em chọn ${r.ch} – ${r.ok ? 'chính xác!' : 'chưa đúng, xem lại kiến thức trọng tâm của bài.'}` : ''}${q.exp ? `<div class="hsg-rich" style="margin-top:8px">${q.exp}</div>` : ''}</div>` : ''}`;
      } else {
        const guideBox = `<details class="hsg-tip"><summary>${ic('spark')} Dàn ý trả lời dạng “${tp[0]}”</summary><ol>${tp[1].map(x => `<li>${x}</li>`).join('')}</ol></details>`;
        if (gv) body = guideBox + (open ? `<div class="hsg-ans"><div class="hsg-ans-h">${ic('check')} ${q.sol ? 'Lời giải chi tiết' : 'Đáp án mẫu (hướng dẫn chấm)'}</div>${q.ans || '<p class="muted">Tài liệu không có hướng dẫn cho câu này.</p>'}</div>` : '') + gvAnswers(q);
        else if (!r) body = guideBox + `<textarea class="inp hsg-ta" data-q="${q.id}" rows="6" placeholder="Viết bài làm của em theo dàn ý: mỗi ý một dòng, bắt đầu bằng dấu “-”…">${esc(store.get(KEY + '-draft-' + q.id) || '')}</textarea>
          <div class="row" style="justify-content:space-between;gap:8px;margin-top:8px"><span class="muted hsg-cnt" style="font-size:12px">${minOf(q) > 1 ? `Viết ít nhất ${minOf(q)} kí tự để nộp` : 'Ghi đáp án của em rồi bấm nộp'}</span><button class="btn pri" data-sub="${q.id}" disabled>${ic('lock')} Nộp bài & mở đáp án mẫu</button></div>`;
        else body = `<div class="hsg-mine"><div class="hsg-ans-h">${ic('pen')} Bài làm của em <span class="muted" style="font-weight:400">· ${dfull(r.ts)}</span></div><div class="hsg-mine-t">${esc(r.t || '').replace(/\n/g, '<br>')}</div></div>
          <div class="hsg-ans"><div class="hsg-ans-h">${ic('check')} ${q.sol ? 'Lời giải chi tiết' : 'Đáp án mẫu (hướng dẫn chấm)'}</div>${q.ans}</div>
          <div class="row hsg-self" style="gap:8px;margin-top:10px;align-items:center"><span class="muted" style="font-size:12.5px">Em tự đánh giá:</span>${Object.entries(SELF).map(([k2, [t, p]]) => `<button class="btn sm ${r.self === k2 ? 'pri' : ''}" data-self="${k2}" data-q="${q.id}">${t}</button>`).join('')}<button class="btn sm" data-redo="${q.id}" style="margin-left:auto">${ic('repeat')} Làm lại</button></div>`;
      }
      return `<article class="card hsg-q" id="q-${q.id}">${stem}${body}</article>`;
    }
    function gvAnswers(q) {
      const L = hsAns(q.id); if (!L.length) return '<div class="muted" style="font-size:12.5px;margin-top:10px">Chưa có học sinh nộp bài câu này.</div>';
      const seen = new Set(); const rows = L.filter(a => !seen.has(a.s) && seen.add(a.s));
      return `<details class="hsg-tip" open><summary>${ic('users')} Bài làm của học sinh (${rows.length})</summary><div class="hsg-hs">${rows.map(a => `<div class="hsg-hs-i"><div class="row" style="justify-content:space-between"><b>${esc(D.userName(a.s))}</b><span class="muted" style="font-size:12px">${a.self ? SELF[a.self][0] + ' · ' : ''}${rel(a.ts)}</span></div><div>${esc(a.text || '').replace(/\n/g, '<br>')}</div></div>`).join('')}</div></details>`;
    }
    // câu hỏi xếp theo nhóm kiến thức; câu cùng dạng (vr) nằm gọn dưới câu chính
    const openVar = new Set();
    function qList(x, qs) {
      const inList = new Set(qs.map(([q]) => q.id)); let last = -1;
      return qs.filter(([q]) => !(q.vr && inList.has(q.vr))).map(([q, k]) => {
        const hd = x.grp && q.gr !== last ? `<div class="hsg-grp" id="gr-${q.gr}"><span>${q.gr + 1}</span><h3>${esc(x.grp[q.gr])}</h3></div>` : ''; last = q.gr;
        const V2 = qs.filter(([o]) => o.vr === q.id);
        return hd + qCard(q, k) + (V2.length ? `<details class="hsg-var" data-var="${q.id}" ${openVar.has(q.id) ? 'open' : ''}><summary>${ic('repeat')} ${V2.length} câu cùng dạng với câu ${k + 1} <span class="muted">· cùng kiến thức, khác cách hỏi</span></summary><div class="stack" style="gap:16px">${V2.map(([o, j]) => qCard(o, j)).join('')}</div></details>` : '');
      }).join('');
    }
    function unit() {
      const x = data.units[ui]; const fig = x.fig && FIGS[x.fig];
      const qs = x.qs.map((q, k) => [q, k]).filter(([q]) => filter === 'all' || (filter === 'tl' && !isTN(q)) || (filter === 'tn' && isTN(q)) || (filter === 'todo' && !M[q.id]));
      return `<div class="stack" style="gap:16px;min-width:0">
        <div class="card"><span class="eyebrow">${esc(data.chapters[x.ch])}</span><h2 style="margin:4px 0 10px">${esc(x.title)}</h2>
          ${x.yccd.length ? `<details class="hsg-tip"><summary>${ic('target')} Yêu cầu cần đạt</summary><ul>${x.yccd.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''}
          ${x.keys.length ? `<div class="hsg-keys"><div class="hsg-keys-h">${ic('flame')} Ý chính cần nhớ</div><ol>${x.keys.map(t => `<li>${t}</li>`).join('')}</ol></div>` : ''}</div>
        ${fig ? `<figure class="card hsg-figc"><div class="hsg-ans-h">${ic('layers')} Hình minh hoạ: ${esc(fig.t)}</div>${fig.svg()}<figcaption>${esc(fig.cap)}</figcaption></figure>` : ''}
        ${(x.imgs || []).length ? `<div class="card"><div class="hsg-ans-h">${ic('eye')} Hình ảnh minh hoạ</div><div class="hsg-imgs">${x.imgs.map(m => m.src ? `<figure><a href="${m.src}" target="_blank" rel="noopener"><img src="${m.src}" alt="${esc(m.cap)}" loading="lazy"></a><figcaption>${esc(m.cap)}</figcaption></figure>` : `<figure><a href="${CF}File:${encodeURIComponent(m.f)}" target="_blank" rel="noopener"><img src="${CF}Special:FilePath/${encodeURIComponent(m.f)}?width=960" alt="${esc(m.cap)}" loading="lazy" referrerpolicy="no-referrer"></a><figcaption>${esc(m.cap)}<span>Ảnh: ${esc(m.by || 'xem trang tệp')} · Wikimedia Commons</span></figcaption></figure>`).join('')}</div></div>` : ''}
        ${x.map ? `<figure class="card hsg-figc"><div class="hsg-ans-h">${ic('map')} Bản đồ: ${esc(x.map.t)}</div>${x.map.svg}<figcaption>Bản đồ vẽ từ dữ liệu Natural Earth 1:50m. Rê chuột (hoặc chạm) vào một nước để xem tên.</figcaption></figure>` : ''}
        ${mats(x).length ? `<div class="card"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><div class="hsg-ans-h" style="margin:0">${ic(x.labs.length ? 'cube' : 'slides')} ${x.labs.length ? 'Mô hình 3D để quan sát' : 'Bài giảng minh hoạ'}</div><div class="seg" id="labs">${mats(x).map(([url, n], i) => `<button data-lab="${esc(url)}" class="${i === 0 ? 'on' : ''}">${esc(n)}</button>`).join('')}</div></div>
          <div class="hsg-lab" id="labbox"><button class="btn" id="labgo">${ic('play')} Mở ${x.labs.length ? 'mô hình 3D' : 'bài giảng'}</button><span class="muted" style="font-size:12.5px">${x.labs.length ? 'Xoay, phóng to, bấm vào từng bộ phận để xem giải thích.' : 'Xem lại bài giảng có bản đồ, biểu đồ, hình minh hoạ.'}</span></div></div>` : ''}
        ${(x.docs || []).map((d, i) => `<details class="card hsg-know" ${d.hide ? '' : 'open'}><summary><b>${ic(d.hide ? 'check' : 'book')} ${esc(d.t)}</b>${d.hide ? `<span class="muted" style="font-size:12.5px"> · ${gv ? 'bấm để mở' : 'làm bài xong rồi bấm để đối chiếu'}</span>` : ''}</summary><div class="hsg-rich">${d.html}</div></details>`).join('')}
        ${gv && x.plan ? `<details class="card hsg-know"><summary><b>${ic('file')} ${esc(x.planTitle)}</b><span class="muted" style="font-size:12.5px"> · chỉ thầy cô thấy, bấm để mở</span></summary><div class="hsg-rich">${x.plan}</div></details>` : ''}
        ${x.know ? `<details class="card hsg-know" ${isCd() ? 'open' : ''}><summary><b>${ic('book')} ${isCd() ? 'Kiến thức chuyên đề' : 'Kiến thức cơ bản và chuyên sâu'}</b><span class="muted" style="font-size:12.5px"> · ${isCd() ? 'bấm để thu gọn hoặc mở' : 'bấm để mở'}</span></summary><div class="hsg-rich">${x.know.replace(/<div data-figk="(\d+)"><\/div>/g, (_, i) => figBox(x.figk[+i]))}</div></details>` : ''}
        ${(x.ex || []).length ? `<div class="card"><div class="hsg-ans-h">${ic('chart')} Luyện biểu đồ của bài này</div><div class="hsg-toc">${x.ex.map(([id, t]) => `<button type="button" data-toex="${id}" data-tool="${TOOLS[g][0][0]}">${ic('chart')}<span>${esc(t)}</span></button>`).join('')}</div></div>` : ''}
        ${x.qs.length ? `<div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:4px"><h3 style="margin:0">Câu hỏi và đáp án mẫu (${x.qs.length} câu)</h3>
          <div class="seg" id="flt">${[['all', 'Tất cả'], ['tl', 'Tự luận'], ['tn', 'Trắc nghiệm'], ...(gv ? [] : [['todo', 'Chưa làm']])].map(([k, t]) => `<button data-f="${k}" class="${filter === k ? 'on' : ''}">${t}</button>`).join('')}</div>
          ${gv ? `<button class="btn sm" id="tgl">${showAns ? ic('eye') + ' Ẩn đáp án (trình chiếu)' : ic('eye') + ' Hiện đáp án'}</button>` : ''}</div>
        ${x.grp && filter !== 'todo' ? `<nav class="hsg-toc" aria-label="Nhóm câu hỏi">${x.grp.map((t, i) => { const n = qs.filter(([q]) => q.gr === i).length; return n ? `<button type="button" data-gr="${i}"><b>${i + 1}</b><span>${esc(t)}</span><em>${n}</em></button>` : ''; }).join('')}</nav>` : ''}
        ${qs.length ? qList(x, qs) : `<div class="empty">${ic('check')}<b>Em đã làm hết câu hỏi của bài này</b></div>`}` : ''}
        <div class="row" style="justify-content:space-between">${ui > 0 ? `<button class="btn" data-u="${ui - 1}">${ic('chevL')} Bài trước</button>` : '<span></span>'}${ui < data.units.length - 1 ? `<button class="btn pri" data-u="${ui + 1}">Bài sau ${ic('chevR')}</button>` : ''}</div></div>`;
    }
    function paint(keepScroll) {
      const y = scrollY;
      el.innerHTML = head() + (mode === 'exam' ? examView() : isTool() ? '<div id="hsgTool" class="stack" style="gap:16px;min-width:0;margin-top:16px"></div>' : `<div class="hsg-grid">${side()}<div id="hsgMain">${unit()}</div></div>`);
      if (keepScroll) scrollTo(0, y);
      wire();
      if (isTool()) { const m0 = mode; import('./hl11.js' + (V ? '?v=' + V : '')).then(async M2 => { const box = $('#hsgTool', el); if (!box || mode !== m0) return; toolOff?.(); toolOff = null; const r = await M2.default.render(box, ctx, { ...ctx.params, one: m0 }); if (typeof r === 'function') toolOff = r; }).catch(e => { const box = $('#hsgTool', el); if (box) box.innerHTML = `<div class="empty">${ic('alert')}<b>${esc(e.message)}</b></div>`; }); return; }
      // ghi nhận HS đã mở bài (mỗi bài tối đa 1 lần / 30 phút) để GV theo dõi đội tuyển
      if (!gv && c && (mode === 'learn' || mode === 'cd')) { const un = data.units[ui].id, vk = KEY + '-v-' + un; if (Date.now() - (store.get(vk) || 0) > 18e5) { store.set(vk, Date.now()); D.act.addAttempt({ kind: 'hsgv', g, unit: un }); } }
    }
    function wire() {
      $$('[data-g]', el).forEach(b => (b.onclick = () => ctx.go('on-thi-hsg', { g: +b.dataset.g, m: mode === 'exam' ? 'exam' : mode === 'cd' && CD.includes(+b.dataset.g) ? 'cd' : 'learn' })));
      $$('[data-u]', el).forEach(b => (b.onclick = () => { ui = +b.dataset.u; filter = 'all'; Object.assign(ctx.params, { u: data.units[ui].id, f: 'all', g }); paint(); scrollTo({ top: 0 }); }));
      $$('#flt button', el).forEach(b => (b.onclick = () => { filter = b.dataset.f; ctx.params.f = filter; paint(true); }));
      $('[data-act="exam"]', el) && ($('[data-act="exam"]', el).onclick = async () => { mode = mode === 'exam' ? 'learn' : 'exam'; ctx.params.m = mode; await useData(); paint(); scrollTo({ top: 0 }); });
      $$('[data-mode]', el).forEach(b => (b.onclick = async () => { if (mode === b.dataset.mode) return; mode = b.dataset.mode; await useData(); Object.assign(ctx.params, { m: mode, g, e: undefined, u: data.units[ui].id }); paint(); }));
      $$('[data-toex]', el).forEach(b => (b.onclick = () => { mode = b.dataset.tool; Object.assign(ctx.params, { m: mode, g, e: b.dataset.toex }); paint(); scrollTo({ top: 0 }); }));
      if (mode === 'exam') { wireExam(); return; }
      $('[data-act="guide"]', el).onclick = () => modal({ title: 'Các dạng câu hỏi HSG và cách trả lời', wide: true, body: `<div class="hsg-rich">${main.guide || '<p>Đang cập nhật.</p>'}</div>` });
      $$('[data-gr]', el).forEach(b => (b.onclick = () => $('#gr-' + b.dataset.gr, el)?.scrollIntoView({ behavior: 'smooth', block: 'start' })));
      $$('.hsg-var', el).forEach(d => d.addEventListener('toggle', () => { d.open ? openVar.add(d.dataset.var) : openVar.delete(d.dataset.var); }));
      $('#tgl', el) && ($('#tgl', el).onclick = () => { showAns = !showAns; paint(true); });
      const labs = $('#labs', el); let lab = labs?.querySelector('button')?.dataset.lab;
      const openLab = () => { $('#labbox', el).innerHTML = `<iframe src="${lab}" title="Học liệu minh hoạ" loading="lazy" allow="fullscreen"></iframe>`; };
      labs && $$('button', labs).forEach(b => (b.onclick = () => { lab = b.dataset.lab; $$('button', labs).forEach(o => o.classList.toggle('on', o === b)); if ($('#labbox iframe', el)) openLab(); }));
      $('#labgo', el) && ($('#labgo', el).onclick = openLab);
      // trắc nghiệm
      $$('.hsg-opt:not([disabled])', el).forEach(b => (b.onclick = () => {
        const q = findQ(b.dataset.q); const ok = b.dataset.ch === q.key; save(q, { ch: b.dataset.ch, ok }); toast(ok ? 'Chính xác!' : 'Chưa đúng – xem đáp án và lời giải', ok ? 'check' : 'alert'); paint(true);
      }));
      // trắc nghiệm đúng/sai
      $$('.hsg-ds', el).forEach(box => { const q = findQ(box.dataset.q); const pick = Array(4).fill(''); const btn = el.querySelector(`[data-dsub="${q.id}"]`); if (!btn) return;
        $$('[data-ds]', box).forEach(b => (b.onclick = () => { pick[+b.dataset.ds] = b.dataset.v; $$(`[data-ds="${b.dataset.ds}"]`, box).forEach(o => o.classList.toggle('me', o === b)); const n = pick.filter(Boolean).length; btn.disabled = n < 4; btn.parentElement.querySelector('.hsg-dsc').textContent = n < 4 ? `Đã chọn ${n}/4 ý` : 'Đủ 4 ý – sẵn sàng nộp'; }));
        btn.onclick = () => { const ch = pick.join(''); const n = dsN(q, ch); save(q, { ch, ok: n === 4 }); toast(n === 4 ? 'Chính xác cả 4 ý!' : `Em đúng ${n}/4 ý – xem lời giải nhé`, n === 4 ? 'check' : 'alert'); paint(true); }; });
      // tự luận
      $$('.hsg-ta', el).forEach(ta => { const btn = el.querySelector(`[data-sub="${ta.dataset.q}"]`); const cnt = ta.parentElement.querySelector('.hsg-cnt') || ta.nextElementSibling.querySelector('.hsg-cnt');
        const mn = minOf(findQ(ta.dataset.q) || {}); const upd = () => { const n = ta.value.trim().length; btn.disabled = n < mn; cnt.textContent = n < mn ? (mn > 1 ? `Viết ít nhất ${mn} kí tự để nộp (${n}/${mn})` : 'Ghi đáp án của em rồi bấm nộp') : `${n} kí tự – sẵn sàng nộp`; store.set(KEY + '-draft-' + ta.dataset.q, ta.value); };
        ta.oninput = upd; upd(); });
      $$('[data-sub]', el).forEach(b => (b.onclick = () => { const q = findQ(b.dataset.sub); const t = el.querySelector(`.hsg-ta[data-q="${q.id}"]`).value.trim(); if (t.length < minOf(q)) return; const hit = q.num ? sameNum(t, q.num) : null; save(q, q.num ? { t, self: hit ? 'full' : 'miss' } : { t }); store.set(KEY + '-draft-' + q.id, null); toast(hit === null ? 'Đã nộp – đối chiếu với đáp án mẫu và tự đánh giá nhé' : hit ? 'Chính xác!' : 'Chưa đúng – xem cách tính trong đáp án', hit === false ? 'alert' : 'check'); paint(true); el.querySelector('#q-' + CSS.escape(q.id))?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }));
      $$('[data-self]', el).forEach(b => (b.onclick = () => { const q = findQ(b.dataset.q); save(q, { ...M[q.id], self: b.dataset.self }); paint(true); }));
      $$('[data-redo]', el).forEach(b => (b.onclick = () => { const q = findQ(b.dataset.redo); store.set(KEY + '-draft-' + q.id, M[q.id]?.t || ''); const S = store.get(KEY) || {}; S[q.id] = { redo: Date.now() }; store.set(KEY, S); M = mine(); paint(true); }));
    }
    // ================= SOẠN ĐỀ HSG TỰ ĐỘNG =================
    const EX = ctx.params.ex ||= { units: [(data === main ? data.units[ui] : main.units[0]).id], tl: 5, tn: 0, kn: true, time: 180, total: 20, pick: null, seed: 1 };
    const pool = () => data.units.filter(x => EX.units.includes(x.id));
    const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const rng = sd => () => ((sd = Math.imul(sd ^ (sd >>> 15), 2246822507) ^ Math.imul(sd ^ (sd >>> 13), 3266489909), (sd ^= sd >>> 16) >>> 0) / 4294967296);
    function makeExam() {
      const r = rng(EX.seed * 7919 + EX.units.length); const U = pool(); if (!U.length) return { tl: [], tn: [] };
      const TL = U.map(x => shuffle(x.qs.filter(q => !isTN(q) && q.type !== 7 && q.type !== 9), r)); const KN = shuffle(U.flatMap(x => x.qs.filter(q => q.type === 7)), r);
      const out = []; const types = new Set(); let k = 0, guard = 0;
      const nTL = EX.tl - (EX.kn && KN.length ? 1 : 0);
      while (out.length < nTL && guard++ < 999) { const L = TL[k++ % TL.length]; if (!L.length) { if (TL.every(a => !a.length)) break; continue; }
        const i = L.findIndex(q => !types.has(q.type)); const q = L.splice(i >= 0 ? i : 0, 1)[0]; types.add(q.type); if (types.size >= 6) types.clear(); out.push(q); }
      if (EX.kn && KN.length) out.push(KN[0]);
      const tn = shuffle(U.flatMap(x => x.qs.filter(q => q.tn)), r).slice(0, EX.tn);
      return { tl: out, tn };
    }
    const vn = v => String(Math.round(v * 100) / 100).replace('.', ',');
    function points(ex) {
      const tnPts = ex.tn.length * 0.25; const rest = EX.total - tnPts; const n = ex.tl.length; if (!n) return [];
      const unit = 0.5; const base = Math.floor(rest / n / unit) * unit; const pts = ex.tl.map(() => base); let left = Math.round((rest - base * n) / unit);
      for (let i = 0; left > 0; i = (i + 1) % n, left--) pts[i] += unit; return pts;
    }
    // chia điểm cho các ý lớn trong đáp án mẫu (bội số 0,25)
    function scored(ans, p) {
      const box = document.createElement('div'); box.innerHTML = ans;
      let items = [...box.querySelectorAll(':scope > p.y1')]; if (!items.length) items = [...box.querySelectorAll(':scope > ul > li')]; if (!items.length) items = [...box.children];
      if (!items.length) return ans; const q = Math.round(p * 4); const each = Math.floor(q / items.length); let extra = q - each * items.length;
      items.forEach((it, i) => { const v = (each + (extra > 0 ? 1 : 0)) / 4; if (extra > 0) extra--; it.insertAdjacentHTML('beforeend', ` <b class="hsg-pt">(${vn(v)} đ)</b>`); });
      return box.innerHTML;
    }
    const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    function examDoc(ex, withKey) {
      const P = points(ex); const name = data.units.length && GRADES[g];
      let h = `<div class="hsg-paper"><table class="hsg-hd"><tr><td><b>SỞ GIÁO DỤC VÀ ĐÀO TẠO</b><br>…………………………</td><td><b>KÌ THI CHỌN HỌC SINH GIỎI</b><br><b>MÔN: ${name.toUpperCase()}</b><br><i>Thời gian làm bài: ${EX.time} phút (không kể thời gian phát đề)</i></td></tr></table>
        <p class="hsg-note"><i>Đề thi gồm ${ex.tl.length} câu tự luận${ex.tn.length ? ` và ${ex.tn.length} câu trắc nghiệm` : ''} · Tổng ${vn(EX.total)} điểm · Phạm vi: ${esc(pool().map(x => x.title).join('; '))}</i></p>`;
      if (ex.tn.length) h += `<h3>PHẦN TRẮC NGHIỆM (${vn(ex.tn.length * 0.25)} điểm)</h3>` + ex.tn.map((q, i) => `<div class="hsg-eq"><b>Câu ${i + 1}.</b> ${q.q.replace(/^<p>|<\/p>$/g, '')}<div class="hsg-eo">${Object.entries(q.opts).map(([L, t]) => `<span><b>${L}.</b> ${esc(t)}</span>`).join('')}</div></div>`).join('');
      h += `<h3>${ex.tn.length ? 'PHẦN TỰ LUẬN' : ''}</h3>` + ex.tl.map((q, i) => `<div class="hsg-eq" data-i="${i}"><b>Câu ${ROM[i]} (${vn(P[i])} điểm).</b> ${q.q}${withKey === 'edit' ? `<button class="btn sm hsg-swap" data-swap="${i}">${ic('shuffle')} Đổi câu khác</button>` : ''}</div>`).join('') + `<p class="hsg-end">———— HẾT ————</p><p class="hsg-note"><i>Thí sinh không được sử dụng tài liệu (trừ Atlat Địa lí Việt Nam nếu được phép). Cán bộ coi thi không giải thích gì thêm.</i></p>`;
      if (withKey === true || withKey === 'edit') {
        h += `<div class="hsg-break"></div><h2 style="text-align:center">HƯỚNG DẪN CHẤM</h2>`;
        if (ex.tn.length) h += `<h3>Trắc nghiệm (mỗi câu đúng 0,25 điểm)</h3><p>${ex.tn.map((q, i) => `<b>${i + 1}</b>–${q.key}`).join(' · ')}</p>`;
        h += ex.tl.map((q, i) => `<div class="hsg-ek"><h4>Câu ${ROM[i]} (${vn(P[i])} điểm)</h4><div class="hsg-ans">${scored(q.ans, P[i])}</div></div>`).join('');
        h += `<p class="hsg-note"><i>Thí sinh có cách trình bày khác nhưng đúng, đủ ý vẫn cho điểm tối đa. Điểm toàn bài không làm tròn.</i></p>`;
      }
      return h + '</div>';
    }
    let EXQ = null;
    function examView() {
      if (!EXQ) EXQ = makeExam();
      let last = -1;
      const units = data.units.map(x => { const ch = x.ch !== last ? `<div class="hsg-ch">${esc(data.chapters[x.ch])}</div>` : ''; last = x.ch; return ch + `<label class="hsg-ck"><input type="checkbox" value="${x.id}" ${EX.units.includes(x.id) ? 'checked' : ''}><span>${esc(x.title)}</span><small>${x.qs.length}</small></label>`; }).join('');
      return `<div class="hsg-grid"><div class="card hsg-side" style="padding:14px"><div class="hsg-ans-h">${ic('layers')} Chọn bài đưa vào đề</div><div class="row" style="gap:6px;margin-bottom:6px"><button class="btn sm" data-all="1">Chọn tất cả</button><button class="btn sm" data-all="0">Bỏ chọn</button></div>${units}</div>
        <div class="stack" style="gap:16px;min-width:0"><div class="card"><div class="hsg-ans-h">${ic('settings')} Cấu hình đề</div>
          <div class="hsg-cfg"><label class="field"><span>Số câu tự luận</span><input class="inp" type="number" min="1" max="10" id="xTl" value="${EX.tl}"></label>
          <label class="field"><span>Số câu trắc nghiệm</span><input class="inp" type="number" min="0" max="40" id="xTn" value="${EX.tn}"></label>
          <label class="field"><span>Thời gian (phút)</span><input class="inp" type="number" min="30" max="240" id="xTime" value="${EX.time}"></label>
          <label class="field"><span>Tổng điểm</span><input class="inp" type="number" min="10" max="20" id="xTot" value="${EX.total}"></label>
          <label class="hsg-ck" style="align-self:end"><input type="checkbox" id="xKn" ${EX.kn ? 'checked' : ''}><span>Có 1 câu kĩ năng (bảng số liệu, biểu đồ)</span></label></div>
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn pri" id="xGen">${ic('wand')} Tạo đề mới</button><button class="btn" id="xPrint">${ic('file')} In / lưu PDF đề thi</button><button class="btn" id="xPrintK">${ic('file')} In đề + hướng dẫn chấm</button><button class="btn" id="xWord">${ic('word')} Tải file Word</button></div>
          <p class="muted" style="font-size:12.5px;margin:10px 0 0">Đề được chọn ngẫu nhiên từ ngân hàng câu hỏi của các bài đã tích, ưu tiên đủ các dạng câu hỏi HSG (so sánh, giải thích, mối quan hệ, quy luật, kĩ năng…). Điểm từng câu và từng ý trong hướng dẫn chấm được chia tự động – thầy cô có thể chỉnh trong file Word.</p></div>
          ${EXQ.tl.length ? examDoc(EXQ, 'edit') : `<div class="empty">${ic('alert')}<b>Hãy chọn ít nhất một bài</b></div>`}</div></div>`;
    }
    function wireExam() {
      const upd = () => { EX.units = $$('.hsg-ck input[value]', el).filter(i => i.checked).map(i => i.value); EX.tl = Math.max(1, Math.min(10, +$('#xTl', el).value || 5)); EX.tn = Math.max(0, Math.min(40, +$('#xTn', el).value || 0)); EX.time = +$('#xTime', el).value || 180; EX.total = +$('#xTot', el).value || 20; EX.kn = $('#xKn', el).checked; };
      $$('.hsg-ck input[value]', el).forEach(i => (i.onchange = () => { upd(); EXQ = null; paint(true); }));
      $$('[data-all]', el).forEach(b => (b.onclick = () => { EX.units = b.dataset.all === '1' ? data.units.map(x => x.id) : []; EXQ = null; paint(true); }));
      ['#xTl', '#xTn', '#xTime', '#xTot', '#xKn'].forEach(id => ($(id, el).onchange = () => { upd(); EXQ = null; paint(true); }));
      $('#xGen', el).onclick = () => { upd(); EX.seed++; EXQ = null; paint(true); toast('Đã tạo đề mới', 'check'); };
      $$('[data-swap]', el).forEach(b => (b.onclick = () => {
        const i = +b.dataset.swap; const cur0 = EXQ.tl[i]; const used = new Set(EXQ.tl.map(q => q.id));
        const cand = pool().flatMap(x => x.qs).filter(q => !isTN(q) && q.type !== 9 && !used.has(q.id) && (cur0.type === 7 ? q.type === 7 : q.type !== 7));
        if (!cand.length) { toast('Không còn câu khác phù hợp trong các bài đã chọn', 'alert'); return; }
        EXQ.tl[i] = cand[Math.floor(Math.random() * cand.length)]; paint(true);
      }));
      const doc = key => `<!doctype html><html><head><meta charset="utf-8"><title>De thi HSG ${GRADES[g]}</title><style>${PRINT_CSS}</style></head><body>${examDoc(EXQ, key)}</body></html>`;
      const pr = key => { const w = open('', '_blank'); if (!w) { toast('Trình duyệt chặn cửa sổ mới – cho phép pop-up rồi thử lại', 'alert'); return; } w.document.write(doc(key)); w.document.close(); setTimeout(() => w.print(), 400); };
      $('#xPrint', el).onclick = () => pr(false); $('#xPrintK', el).onclick = () => pr(true);
      $('#xWord', el).onclick = () => saveFile(`De_thi_HSG_${GRADES[g].replace(/\s/g, '_')}.doc`, new Blob(['\ufeff' + doc(true).replace('<html>', '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">')], { type: 'application/msword' }));
    }
    const findQ = id => data.units.flatMap(x => x.qs).find(q => q.id === id);
    function save(q, r) {
      const rec = { ...r, ts: Date.now() }; M[q.id] = rec; const S = store.get(KEY) || {}; S[q.id] = rec; store.set(KEY, S);
      if (c) D.act.addAttempt({ kind: 'hsg', g, unit: data.units.find(x => x.qs.includes(q)).id, qid: q.id, text: (r.t || '').slice(0, 4000), choice: r.ch || null, ok: isTN(q) ? !!r.ok : null, self: r.self || null });
    }
    paint();
    return () => {};
  },
};
const CF = 'https://commons.wikimedia.org/wiki/';
const PRINT_CSS = `body{font-family:'Times New Roman',serif;font-size:14pt;line-height:1.45;margin:2cm}h2,h3,h4{margin:14px 0 6px}h3{font-size:14pt}h4{font-size:13.5pt}
.hsg-hd{width:100%;border-collapse:collapse;text-align:center;margin-bottom:8px}.hsg-hd td{vertical-align:top;padding:4px;width:50%}
.hsg-eq{margin:10px 0}.hsg-eq p{margin:3px 0}.hsg-eo{display:grid;grid-template-columns:1fr 1fr;gap:2px 20px;margin-top:4px}.hsg-swap{display:none}
table{border-collapse:collapse;margin:6px 0}td,th{border:1px solid #444;padding:3px 7px;font-size:12.5pt}.hsg-hd td{border:0}
.hsg-ans p.y0{font-weight:bold;margin-top:8px}.hsg-ans p.y1::before{content:"- "}.hsg-ans p.y2{padding-left:18px}.hsg-ans p.y2::before{content:"+ "}.hsg-ans p{margin:3px 0}
.hsg-pt{color:#b00}.hsg-end{text-align:center;font-weight:bold;margin-top:16px}.hsg-note{font-size:12.5pt}.hsg-break{page-break-before:always}`;
// so đáp số: bỏ khoảng trắng, đơn vị; chấp nhận dấu phẩy hoặc dấu chấm thập phân
const numOf = t => { const m = String(t).replace(/[a-zà-ỹ]+[23]\b/gi, '').replace(/[\s\u00a0]/g, '').replace(/−|–/g, '-').match(/-?\d+(?:[.,]\d+)?/g); return m ? m.map(v => +v.replace(',', '.')) : []; };
const sameNum = (t, key) => { const k = numOf(key)[0]; const a = numOf(k >= 1000 ? String(t).replace(/(\d)\.(?=\d{3}(\D|$))/g, '$1') : t); return a.length > 0 && (a[0] === k || a[a.length - 1] === k); };
const mats = x => [...(x.labs || []).map(l => ['lab.html?embed=1#' + l, LABN[l] || 'Mô hình ' + l]), ...(x.decks || []).map(d => ['deck.html?embed=1#' + d, DECKN[d] || 'Bài giảng'])];
const DECKN = { '11-09': 'Bài 9 – Liên minh châu Âu', '11-11': 'Bài 11 – Đông Nam Á' };

// Biểu đồ minh hoạ: vẽ ĐÚNG DẠNG biểu đồ của đáp án (dữ liệu gắn sẵn trong q.figs) – không tự đoán dạng
const PAL = ['#1f6f7d', '#e0782a', '#f2b632', '#5fb0a0', '#8e6bbf', '#c0392b', '#3f7fd0', '#8a8f98'];
const FIGN = { cot: 'biểu đồ cột ghép', cotchong: 'biểu đồ cột chồng', duong: 'biểu đồ đường', kethop: 'biểu đồ kết hợp cột – đường', mien: 'biểu đồ miền', tron: 'biểu đồ tròn' };
const decOf = arr => Math.max(1, ...arr.map(v => (String(v).split('.')[1] || '').length));
const fmt = (v, d = 0) => { const [i, f] = Math.abs(v).toFixed(d).split('.'); return (v < 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (f ? ',' + f : ''); };
const HALO = 'stroke="#fff" stroke-width="3" paint-order="stroke"';
// dàn nhãn theo trục y để không đè nhau (khoảng cách tối thiểu gap px)
const spread = (ys, gap = 13) => { const o = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y); for (let k = 1; k < o.length; k++) if (o[k].y - o[k - 1].y < gap) o[k].y = o[k - 1].y + gap; const r = []; o.forEach(x => (r[x.i] = x.y)); return r; };
const nice = m => { if (!(m > 0)) return 1; const p = 10 ** Math.floor(Math.log10(m)); const f = m / p; return (f <= 1 ? 1 : f <= 1.2 ? 1.2 : f <= 1.5 ? 1.5 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 3 ? 3 : f <= 4 ? 4 : f <= 5 ? 5 : f <= 6 ? 6 : f <= 8 ? 8 : 10) * p; };
const T_ = (x, y, t, o = '') => `<text x="${x}" y="${y}" ${o}>${t}</text>`;
function figSvg(f) {
  const W = 680, H = 330, L = 62, R = f.type === 'kethop' ? 62 : f.type === 'duong' ? 46 : 18, T = 26, B = 40, pw = W - L - R, ph = H - T - B; let g = '';
  const yAx = (max, unit, side = 'L') => { let o = ''; const nk = f.k || 5; for (let k = 0; k <= nk; k++) { const v = max / nk * k, yy = T + ph - ph * k / nk; o += side === 'L' ? `<path d="M${L} ${yy}H${W - R}" stroke="#ece7da"/>` + T_(L - 6, yy + 4, fmt(v, Number.isInteger(Math.round(v * 1000) / 1000) ? 0 : 1), 'text-anchor="end" font-size="11" fill="#6b6552"') : T_(W - R + 6, yy + 4, fmt(v, Number.isInteger(Math.round(v * 1000) / 1000) ? 0 : (Math.round(v * 10) === v * 10 ? 1 : 2)), 'font-size="11" fill="#6b6552"'); } return o + T_(side === 'L' ? Math.max(L, 40) : Math.min(W - R, W - 40), T - 12, esc(unit), 'font-size="11" font-weight="700" fill="#26323a" text-anchor="middle"'); };
  const axes = `<path d="M${L} ${T}V${T + ph}H${W - R}" stroke="#7d7768" fill="none"/>` + (f.type === 'kethop' ? `<path d="M${W - R} ${T}V${T + ph}" stroke="#7d7768"/>` : '');
  if (f.type === 'tron') {
    const n = f.pies.length, cw = W / n, r0 = Math.min(cw / 2 - 26, 112), rm = Math.max(...f.pies.map(p => p.r || 1)), cy = 140, H2 = 300;
    f.pies.forEach((p, i) => { const cx = cw * i + cw / 2, r = r0 * (p.r || 1) / rm; let a0 = -Math.PI / 2;
      p.v.forEach((v, j) => { if (!v) return; const a1 = a0 + v / 100 * 2 * Math.PI, big = a1 - a0 > Math.PI ? 1 : 0, P = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)], [x0, y0] = P(a0), [x1, y1] = P(a1);
        g += `<path d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${big} 1 ${x1} ${y1}Z" fill="${PAL[j]}" stroke="#fff" stroke-width="1.2"><title>${esc(f.parts[j])}: ${fmt(v)}%</title></path>`;
        const am = (a0 + a1) / 2, inside = v * r / r0 >= 6, ca = Math.cos(am), sa = Math.sin(am);
        if (inside) g += T_(cx + r * .62 * ca, cy + r * .62 * sa + 4, fmt(v, decOf(p.v)), 'text-anchor="middle" font-size="12" font-weight="700" fill="#fff"');
        else { const ex = cx + (r + 10) * ca, ey = cy + (r + 10) * sa, side = ca >= 0 ? 1 : -1, lx = ex + side * 10; g += `<path d="M${cx + r * ca} ${cy + r * sa}L${ex} ${ey}H${lx}" stroke="#7d7768" fill="none"/>` + T_(lx + side * 3, ey + 4, fmt(v, decOf(p.v)), `text-anchor="${side > 0 ? 'start' : 'end'}" font-size="10.5" font-weight="700" fill="#26323a"`); } a0 = a1; });
      g += T_(cx, cy + r + 30, esc(p.n), 'text-anchor="middle" font-size="12.5" font-weight="700" fill="#26323a"'); });
    return `<svg viewBox="0 0 ${W} ${H2}" class="hsg-fig">${g}</svg>`;
  }
  const yr = f.x, prop = f.prop || ['duong', 'mien', 'kethop'].includes(f.type), pad = f.prop ? 60 : f.type === 'mien' ? 0 : f.type === 'kethop' ? 46 : 22;
  const X = j => prop ? L + pad + (yr[j] - yr[0]) / (yr[yr.length - 1] - yr[0]) * (pw - 2 * pad) : L + pw / yr.length * (j + .5);
  yr.forEach((t, j) => { const close = j > 0 && X(j) - X(j - 1) < 36; g += T_(X(j), T + ph + 18 + (close ? 13 : 0), t, 'text-anchor="middle" font-size="11.5" fill="#26323a"'); });
  if (f.type === 'cot' || f.type === 'cotchong') {
    const st = f.type === 'cotchong', max = nice(Math.max(...yr.map((_, j) => st ? f.s.reduce((a, x) => a + x.v[j], 0) : Math.max(...f.s.map(x => x.v[j])))) * 1.06), lo0 = st ? 0 : Math.min(0, ...f.s.flatMap(x => x.v)), stp = lo0 < 0 ? nice(Math.max(max, -lo0) / 4) : 0, hi = stp ? Math.ceil(max / 1.06 / stp) * stp : max, lo = stp ? -Math.ceil(-lo0 * 1.04 / stp) * stp : 0, y = v => T + ph - (v - lo) / (hi - lo) * ph, gw = pw / yr.length;
    if (stp) { let o = ''; for (let v = lo; v <= hi + 1e-9; v += stp) o += `<path d="M${L} ${y(v)}H${W - R}" stroke="${Math.abs(v) < 1e-9 ? '#7d7768' : '#ece7da'}"/>` + T_(L - 6, y(v) + 4, fmt(v, Number.isInteger(stp) ? 0 : 1), 'text-anchor="end" font-size="11" fill="#6b6552"'); g = o + T_(L, T - 12, esc(f.unit), 'font-size="11" font-weight="700" fill="#26323a" text-anchor="middle"') + g; }
    else g = yAx(max, f.unit) + g;
    yr.forEach((_, j) => { if (st) { let acc = 0; const bw = gw * .46; f.s.forEach((x, i) => { const v = x.v[j]; const d = decOf(f.s.flatMap(z => z.v)); g += `<rect x="${X(j) - bw / 2}" y="${y(acc + v)}" width="${bw}" height="${y(acc) - y(acc + v)}" fill="${PAL[i]}"><title>${esc(x.n)}: ${fmt(v, d)}</title></rect>` + (y(acc) - y(acc + v) < 13 ? T_(X(j) + bw / 2 + 4, y(acc + v / 2) + 4, fmt(v, d), `font-size="10.5" fill="${PAL[i]}" font-weight="700"`) : T_(X(j), y(acc + v / 2) + 4, fmt(v, d), 'text-anchor="middle" font-size="10.5" fill="#fff" font-weight="700"')); acc += v; }); g += T_(X(j), y(acc) - 5, fmt(acc, decOf(f.s.flatMap(z => z.v))), 'text-anchor="middle" font-size="10.5" fill="#26323a" font-weight="700"'); }
      else { const bw = Math.min(gw * .74 / f.s.length, 46), x0 = X(j) - bw * f.s.length / 2; f.s.forEach((x, i) => { const v = x.v[j]; const d = decOf(f.s.flatMap(z => z.v)); g += `<rect x="${x0 + bw * i + 1}" y="${y(Math.max(v, 0))}" width="${bw - 2}" height="${Math.abs(y(0) - y(v))}" fill="${PAL[i]}"><title>${esc(x.n)}: ${fmt(v, d)}</title></rect>` + T_(x0 + bw * i + bw / 2, v < 0 ? y(v) + 12 : y(v) - 4, fmt(v, d), 'text-anchor="middle" font-size="9.5" fill="#26323a"'); }); } });
  } else if (f.type === 'duong') {
    const max = nice(Math.max(...f.s.flatMap(x => x.v)) * 1.08), y = v => T + ph - v / max * ph; g = yAx(max, f.unit) + g;
    const d = decOf(f.s.flatMap(z => z.v));
    f.s.forEach((x, i) => { g += `<path d="${x.v.map((v, j) => (j ? 'L' : 'M') + X(j) + ' ' + y(v)).join('')}" fill="none" stroke="${PAL[i]}" stroke-width="2.4"/>`; x.v.forEach((v, j) => { g += `<circle cx="${X(j)}" cy="${y(v)}" r="3.6" fill="${PAL[i]}"><title>${esc(x.n)}: ${fmt(v, d)}</title></circle>`; }); });
    if (!f.nolab) yr.forEach((_, j) => { const pts = []; f.s.forEach((x, i) => { const v = x.v[j]; const same = pts.find(p => p.v === v); if (same) same.c = '#26323a'; else pts.push({ v, c: PAL[i] }); });
      pts.sort((a, b) => b.v - a.v); const last = j === yr.length - 1;
      if (last) { const ys = spread(pts.map(p => y(p.v) + 4)); pts.forEach((p, k) => { g += T_(X(j) + 8, ys[k], fmt(p.v, d), `font-size="10.5" fill="${p.c}" font-weight="700" ${HALO}`); }); return; }
      const up = pts.length > 1 ? pts.slice(0, -1) : pts, dn = pts.length > 1 ? [pts[pts.length - 1]] : [];
      const yu = spread(up.map(p => -(y(p.v) - 9))).map(v => -v); up.forEach((p, k) => { g += T_(X(j), yu[k], fmt(p.v, d), `text-anchor="middle" font-size="10.5" fill="${p.c}" font-weight="700" ${HALO}`); });
      dn.forEach(p => { g += T_(X(j), y(p.v) + 18, fmt(p.v, d), `text-anchor="middle" font-size="10.5" fill="${p.c}" font-weight="700" ${HALO}`); }); });
  } else if (f.type === 'mien') {
    const y = v => T + ph - v / 100 * ph; g = yAx(100, f.unit) + g; let base = yr.map(() => 0), lab = '';
    f.s.forEach((x, i) => { const top = base.map((b, j) => b + x.v[j]);
      g += `<path d="M${yr.map((_, j) => X(j) + ' ' + y(top[j])).join('L')}L${[...yr.keys()].reverse().map(j => X(j) + ' ' + y(base[j])).join('L')}Z" fill="${PAL[i]}" fill-opacity=".85" stroke="#fff" stroke-width="1"><title>${esc(x.n)}</title></path>`;
      yr.forEach((_, j) => { const hh = y(base[j]) - y(top[j]); if (hh <= 13) lab += T_(X(j) + (j === 0 ? 16 : j === yr.length - 1 ? -16 : 0), y(top[j]) - 3, fmt(x.v[j], decOf(f.s.flatMap(z => z.v))), 'text-anchor="middle" font-size="10" font-weight="700" fill="#26323a" stroke="#fff" stroke-width="2.5" paint-order="stroke"'); else lab += T_(X(j) + (j === 0 ? 16 : j === yr.length - 1 ? -16 : 0), y((base[j] + top[j]) / 2) + 4, fmt(x.v[j], decOf(f.s.flatMap(z => z.v))), 'text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff"'); });
      base = top; }); g += lab;
  } else if (f.type === 'kethop' && f.stack) { // cột chồng + đường: đường nằm phía trên cột
    const tot = yr.map((_, j) => f.bars.reduce((a, b) => a + b.v[j], 0)), mb = nice(Math.max(...tot) * 1.5), ml = nice(Math.max(...f.line.v) * 1.08), yb = v => T + ph - v / mb * ph, yl = v => T + ph - v / ml * ph, bw = Math.min(64, Math.min(...yr.slice(1).map((_, j) => X(j + 1) - X(j))) * .62), LC = '#8e2f7a';
    g = yAx(mb, f.bars[0].unit) + yAx(ml, f.line.unit, 'R') + g;
    yr.forEach((_, j) => { let acc = 0; f.bars.forEach((b, q) => { const v = b.v[j], d = decOf(b.v), y1 = yb(acc + v), hh = yb(acc) - y1; g += `<rect x="${X(j) - bw / 2}" y="${y1}" width="${bw}" height="${hh}" fill="${PAL[q]}"><title>${esc(b.n)}: ${fmt(v, d)}</title></rect>` + (hh < 13 ? T_(X(j) + bw / 2 + 3, y1 + hh / 2 + 4, fmt(v, d), `font-size="10" font-weight="700" fill="${PAL[q]}" ${HALO}`) : T_(X(j), y1 + hh / 2 + 4, fmt(v, d), 'text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff"')); acc += v; }); });
    g += `<path d="${f.line.v.map((v, j) => (j ? 'L' : 'M') + X(j) + ' ' + yl(v)).join('')}" fill="none" stroke="${LC}" stroke-width="2.4"/>`;
    f.line.v.forEach((v, j) => { const d = decOf(f.line.v); g += `<circle cx="${X(j)}" cy="${yl(v)}" r="4" fill="${LC}" stroke="#fff"><title>${esc(f.line.n)}: ${fmt(v, d)}</title></circle>` + T_(X(j), yl(v) - 10, fmt(v, d), `text-anchor="middle" font-size="10.5" font-weight="700" fill="${LC}" ${HALO}`); });
  } else if (f.type === 'kethop') {
    const bars = f.bars || [f.bar], nb = bars.length, mb = nice(Math.max(...bars.flatMap(b => b.v)) * 1.1), ml = nice(Math.max(...f.line.v) * 1.15), yb = v => T + ph - v / mb * ph, yl = v => T + ph - v / ml * ph, bw = Math.min(30, Math.min(...yr.slice(1).map((_, j) => X(j + 1) - X(j))) * .8 / nb), LC = nb > 1 ? '#8e2f7a' : PAL[1];
    g = yAx(mb, bars[0].unit) + yAx(ml, f.line.unit, 'R') + g;
    bars.forEach((b, q) => b.v.forEach((v, j) => { const d = decOf(b.v), cx = X(j) + (q - (nb - 1) / 2) * bw, thin = yb(0) - yb(v) < 46; g += `<rect x="${cx - bw / 2}" y="${yb(v)}" width="${bw}" height="${yb(0) - yb(v)}" fill="${PAL[q]}"><title>${esc(b.n)}: ${fmt(v, d)}</title></rect>` + (thin ? T_(cx, yb(v) - 4, fmt(v, d), `text-anchor="middle" font-size="10" fill="${PAL[q]}" font-weight="700" ${HALO}`) : `<text x="${cx}" y="${yb(0) - 6}" transform="rotate(-90 ${cx} ${yb(0) - 6})" text-anchor="start" dominant-baseline="middle" font-size="10" fill="#fff" font-weight="700">${fmt(v, d)}</text>`); }));
    g += `<path d="${f.line.v.map((v, j) => (j ? 'L' : 'M') + X(j) + ' ' + yl(v)).join('')}" fill="none" stroke="${LC}" stroke-width="2.4"/>`;
    f.line.v.forEach((v, j) => { const d = decOf(f.line.v); g += `<circle cx="${X(j)}" cy="${yl(v)}" r="4" fill="${LC}" stroke="#fff"><title>${esc(f.line.n)}: ${fmt(v, d)}</title></circle>` + T_(nb > 1 || yr.length > 6 ? X(j) : X(j) + bw / 2 + 3, yl(v) - (nb > 1 || yr.length > 6 ? 11 : 7), fmt(v, d), `text-anchor="${nb > 1 || yr.length > 6 ? 'middle' : 'start'}" font-size="10.5" font-weight="700" fill="${LC}" ${HALO}`); });
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="hsg-fig">${g}${axes}</svg>`;
}
function figLeg(f) {
  if (f.type === 'tron') return f.parts.map((n, i) => `<span><i style="background:${PAL[i]}"></i>${esc(n)}</span>`).join('');
  if (f.type === 'kethop') return (f.bars || [f.bar]).map((b, i) => `<span><i style="background:${PAL[i]}"></i>${esc(b.n)} (${esc(b.unit)})</span>`).join('') + `<span><i style="background:${f.bars ? '#8e2f7a' : PAL[1]};height:3px;margin-bottom:4px"></i>${esc(f.line.n)} (${esc(f.line.unit)})</span>`;
  return f.s.map((x, i) => `<span><i style="background:${PAL[i]}${f.type === 'duong' ? ';height:3px;margin-bottom:4px' : ''}"></i>${esc(x.n)}</span>`).join('');
}
const figBox = f => `<div class="cd-fig">${f.title ? `<div class="hsg-fig-t">${esc(f.title)}</div>` : ''}${figSvg(f)}<div class="hsg-leg">${figLeg(f)}</div>${f.note ? `<div class="muted" style="font-size:12px">${esc(f.note)}</div>` : ''}</div>`;
function chartOf(q) {
  if (!q.figs?.length) return '';
  const kinds = [...new Set(q.figs.map(f => FIGN[f.type]))].join(', ');
  return `<details class="hsg-tip hsg-chart"><summary>${ic('chart')} Biểu đồ minh hoạ (${kinds})</summary>${q.figs.map(f => `<div class="hsg-fig-t">${esc(f.title)}</div>${figSvg(f)}<div class="hsg-leg">${figLeg(f)}</div>${f.note ? `<div class="muted" style="font-size:12px">${esc(f.note)}</div>` : ''}`).join('')}</details>`;
}
const LABN = { '02': 'Phương pháp bản đồ', '03': 'GPS, bản đồ số', '04': 'Hình thành Trái Đất', '05': 'Chuyển động Trái Đất', '06': 'Kiến tạo mảng', '07': 'Nội lực, ngoại lực', '08': 'Động đất, núi lửa',
  '09': 'Khí quyển', '10': 'Đới khí hậu', '11': 'Nước trên lục địa', '12': 'Nước biển', '13': 'Chế độ nước sông Hồng', '14': 'Đất', '15': 'Sinh quyển', '16': 'Phân bố đất, sinh vật', '17': 'Vỏ địa lí', '18': 'Địa đới, phi địa đới',
  '19': 'Dân số', '20': 'Phân bố dân cư, đô thị', '21': 'Nguồn lực', '22': 'GDP, GNI', '23': 'Nhân tố nông nghiệp', '24': 'Ngành nông nghiệp', '25': 'Lâm nghiệp, thuỷ sản', '26': 'Tổ chức lãnh thổ NN', '27': 'Sản lượng lương thực',
  '28': 'Nhân tố công nghiệp', '29': 'Ngành công nghiệp', '30': 'Tổ chức lãnh thổ CN', '31': 'Năng lượng tái tạo', '33': 'Dịch vụ', '34': 'Giao thông vận tải', '35': 'Bưu chính viễn thông', '36': 'Du lịch', '37': 'Thương mại, tài chính', '39': 'Môi trường, tài nguyên', '40': 'Phát triển bền vững' };
