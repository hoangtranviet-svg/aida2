// Ôn thi vào 10 (học sinh lớp 9) và Ôn thi tốt nghiệp THPT (học sinh lớp 12): đọc theo chủ đề, đáp án ẩn đến khi em bấm xem
import * as D from '../core/data.js?v=20261222b';
import { esc, store, toast, toNum } from '../core/util.js?v=20261222b';
import { ic } from '../core/icons.js?v=20261222b';

const V = new URL(import.meta.url).searchParams.get('v') || '';
const TRACK = {
  vao10: { route: 'on-thi-vao-10', grade: 9, name: 'Ôn thi vào lớp 10', lead: 'Kiến thức trọng tâm Địa lí 9, ngân hàng câu hỏi có lời giải và đề minh hoạ theo cấu trúc đề tuyển sinh vào lớp 10.' },
  bieudo: { route: 'hoc-lieu-11', grade: null, name: 'Biểu đồ K9 + K12 ôn tập', lead: '20 bài tập biểu đồ theo số liệu mới (SGK Lịch sử và Địa lí 9, Niên giám thống kê 2024): nhận dạng – xử lí số liệu – vẽ – nhận xét, có biểu đồ mẫu và hướng dẫn giải.' },
  thpt: { route: 'on-thi-thpt', grade: 12, name: 'Ôn thi tốt nghiệp THPT', lead: '24 chuyên đề Địa lí 12 (kiến thức, luyện tập, đáp án), công thức trả lời ngắn và đề luyện theo cấu trúc đề tốt nghiệp THPT từ năm 2025.' },
};
const cache = {};
const get = p => (cache[p] ||= fetch(`onthi/${p}.json?v=${V}`).then(r => { if (!r.ok) throw new Error('Chưa tải được tài liệu ôn thi.'); return r.json(); }));

// ---- Luyện tập tương tác (lớp 12): HS phải làm và nộp 1 lượt thì mới mở đáp án ----
const DS_RULE = [0, 0.1, 0.25, 0.5, 1];
const PARTN = { mc: 'Trắc nghiệm nhiều phương án lựa chọn', ds: 'Trắc nghiệm đúng/sai', tln: 'Trắc nghiệm trả lời ngắn' };
const PTS = { mc: 0.25, ds: 1, tln: 0.25 };
const vn = v => String(Math.round(v * 100) / 100).replace('.', ',');
const isQBlock = b => !b.hide && /^(III\. LUYỆN TẬP|Phần|$)/.test(b.t || '');
const filled = (q, a) => a != null && a !== '' && (q.t !== 'ds' || (Array.isArray(a) && a.every(v => v != null)));
function gradeQ(q, a) {
  if (!filled(q, a)) return 0;
  if (q.t === 'mc') return +a === q.k ? PTS.mc : 0;
  if (q.t === 'ds') return DS_RULE[q.k.filter((v, i) => a[i] === v).length];
  const x = toNum(a), k = toNum(q.k); return x != null && k != null && Math.abs(x - k) < 1e-9 ? PTS.tln : 0;
}
function quizHTML(Q, ans, done) {
  let no = 0; const parts = ['mc', 'ds', 'tln'].filter(t => Q.some(q => q.t === t));
  return parts.map((t, pi) => `<h4 class="pt-part">PHẦN ${['I', 'II', 'III'][pi]}. ${PARTN[t].toUpperCase()}</h4>` + Q.filter(q => q.t === t).map(q => { no++; const a = ans[q.id]; let body = '', res = '';
    if (q.t === 'mc') body = `<div class="opts">${q.a.map((o, i) => { const sel = a != null && +a === i; let cls = sel ? 'sel' : ''; if (done) { if (i === q.k) cls = 'ok'; else if (sel) cls = 'no'; } return `<button type="button" class="opt ${cls}" data-mc="${i}" ${done ? 'disabled' : ''}><span class="l">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`; }).join('')}</div>`;
    else if (q.t === 'ds') body = `<div style="margin-top:8px">${q.st.map((st, i) => { const v = a?.[i]; const mk = on => on ? ' on' + (done ? (v === q.k[i] ? ' ok' : ' no') : '') : ''; return `<div class="ds-row"><b class="mono">${'abcd'[i]})</b><span>${esc(st)}${done ? ` <span class="pill ${q.k[i] ? 'p-good' : 'p-bad'} plain">${q.k[i] ? 'Đúng' : 'Sai'}</span>` : ''}</span><div class="seg"><button type="button" data-ds="${i}" data-v="1" class="${mk(v === true)}" ${done ? 'disabled' : ''}>Đúng</button><button type="button" data-ds="${i}" data-v="0" class="${mk(v === false)}" ${done ? 'disabled' : ''}>Sai</button></div></div>`; }).join('')}</div>`;
    else body = `<div class="row" style="margin-top:12px;gap:10px"><input class="inp mono pt-tln" data-tln inputmode="decimal" placeholder="Ghi số, ví dụ 12,5" value="${esc(a ?? '')}" ${done ? 'disabled' : ''}>${done ? `<span class="pill p-good plain">Đáp án: ${esc(q.k)}</span>` : ''}</div>`;
    if (done) { const g = gradeQ(q, a), mx = PTS[q.t]; res = `<div class="row" style="margin-top:8px;gap:6px">${g >= mx - 1e-9 ? '<span class="pill p-good">Đúng</span>' : g > 0 ? `<span class="pill p-warn">Đúng ${q.k.filter((v, i) => a?.[i] === v).length}/4 ý</span>` : '<span class="pill p-bad">Sai</span>'}<span class="muted" style="font-size:12.5px">${vn(g)}/${vn(mx)} điểm</span></div>${q.x ? `<div class="explain">${q.x}</div>` : ''}`; }
    return `<div class="q pt-q" data-qid="${esc(q.id)}"><div class="q-h"><b>Câu ${q.no}</b></div><div class="q-stem pt-stem hsg-rich">${q.h}</div>${body}${res}</div>`; }).join('')).join('');
}

export function makeView(tr) {
  const T = TRACK[tr];
  return {
    title: T.name,
    async render(el, ctx, params) {
      const u = D.me(); const c = D.cls(); const gv = u.role === 'gv';
      if (!gv && T.grade && c?.grade !== T.grade && !c?.open) { el.innerHTML = `<div class="empty">${ic('book')}<b>${T.name} dành cho học sinh lớp ${T.grade}</b><span>Mỗi lớp ôn đúng nội dung khối của mình.</span></div>`; return; }
      el.innerHTML = `<div class="empty">${ic('book')}<b>Đang tải tài liệu…</b></div>`;
      let idx; try { idx = await get(`${tr}/index`); } catch (e) { el.innerHTML = `<div class="empty">${ic('alert')}<b>${esc(e.message)}</b></div>`; return; }
      const KEY = `aida2-ot-${tr}-${u.uid}`; const seen = store.get(KEY) || {};
      let ui = Math.max(0, idx.units.findIndex(x => x.id === params.u)); let Q = [], quiz = null, x = null;
      const paint = async () => {
        x = idx.units[ui]; let d;
        try { d = await get(`${tr}/${x.id}`); } catch (e) { d = { blocks: [{ t: '', html: `<p class="muted">${esc(e.message)}</p>` }] }; }
        seen[x.id] = Date.now(); store.set(KEY, seen);
        let last = -1;
        const side = `<nav class="hsg-side card" aria-label="Danh sách chủ đề">${idx.units.map((y, i) => { const ch = y.ch !== last ? `<div class="hsg-ch">${esc(idx.chapters[y.ch])}</div>` : ''; last = y.ch; return ch + `<button class="hsg-u ${i === ui ? 'on' : ''}" data-u="${i}"><span class="t">${esc(y.title)}</span><span class="n">${seen[y.id] ? ic('check') : ''}</span></button>`; }).join('')}</nav>`;
        // lớp 12: phần luyện tập thành bài làm tương tác, đáp án khoá đến khi nộp
        Q = []; quiz = null;
        if (tr === 'thpt' && !gv) { try { const bk = await get('thpt/bank'); Q = bk.qs.filter(q => q.src === x.id); } catch (e) { Q = []; } }
        if (Q.length) {
          const DK = `aida2-otq-${u.uid}-${x.id}`; const st = store.get(DK) || { ans: {} };
          const prev = (c?.attempts || []).filter(a => a.kind === 'otq' && a.u === x.id && a.s === u.uid).sort((p, q) => q.ts - p.ts)[0];
          if (prev && !st.done && !st.unlocked) { st.done = prev.ts; st.ans = prev.ans || st.ans; }
          quiz = { DK, st };
        }
        const unlocked = !quiz || !!quiz.st.done || !!quiz.st.unlocked;
        let qDone = false;
        const QB = new Set(); const blocks = quiz ? d.blocks.filter(b => { if (!isQBlock(b)) return true; if (qDone) return false; qDone = true; QB.add(b); return true; }) : d.blocks;
        const quizCard = () => { const { st } = quiz; const done = !!st.done; const tot = Q.reduce((a2, q) => a2 + PTS[q.t], 0); const got = Q.reduce((a2, q) => a2 + gradeQ(q, st.ans[q.id]), 0); const nOk = Q.filter(q => gradeQ(q, st.ans[q.id]) >= PTS[q.t] - 1e-9).length;
          return `<section class="card ot-sec" id="otQuiz"><div class="row between" style="gap:10px;flex-wrap:wrap"><h3 style="margin:0">${x.id.startsWith('cd') ? 'III. LUYỆN TẬP' : 'Làm đề'}</h3>${done ? `<span class="pill p-good">Đã nộp · ${vn(got)}/${vn(tot)} điểm · đúng ${nOk}/${Q.length} câu · thang 10: ${vn(Math.round(got / tot * 100) / 10)}</span>` : `<span class="pill p-warn" id="otCnt"></span>`}</div>
            <p class="muted" style="margin:6px 0 12px;font-size:13.5px">${done ? 'Đáp án và hướng dẫn giải đã mở bên dưới từng câu và ở cuối trang. Em có thể làm lại để luyện thêm.' : `Em làm hết ${Q.length} câu rồi bấm <b>Nộp bài</b>: máy chấm ngay theo cách tính điểm của đề tốt nghiệp, sau đó <b>đáp án và hướng dẫn giải mới được mở</b>.`}</p>
            ${quizHTML(Q, st.ans, done)}<div class="row" style="gap:8px;margin-top:14px">${done ? `<button class="btn" id="otRedo">${ic('repeat')} Làm lại</button>` : `<button class="btn pri" id="otSub">${ic('check')} Nộp bài</button>`}</div></section>`; };
        const body = blocks.map(b => QB.has(b) ? quizCard() : b.hide && !unlocked
          ? `<section class="card ot-lock"><b>${ic('lock')} ${esc(b.t || 'Đáp án')}</b><span class="muted" style="font-size:13px">Đáp án được mở sau khi em làm và nộp phần luyện tập ở trên.</span></section>`
          : b.hide
          ? `<details class="card ot-hide"><summary><b>${ic('check')} ${esc(b.t || 'Đáp án')}</b><span class="muted" style="font-size:13px"> · ${gv ? 'bấm để mở' : 'làm bài xong rồi bấm để đối chiếu'}</span></summary><div class="hsg-rich">${b.html}</div></details>`
          : `<section class="card ot-sec">${b.t ? `<h3>${esc(b.t)}</h3>` : ''}<div class="hsg-rich">${b.html}</div></section>`).join('');
        el.innerHTML = `<div class="card hsg-hero"><span class="eyebrow">${T.name}</span><h2 style="margin:4px 0 6px">${esc(idx.title)}</h2><p class="muted" style="margin:0">${T.lead}${gv ? '' : tr === 'thpt' ? ' Mỗi chuyên đề, đề luyện: em làm và nộp phần luyện tập một lượt thì đáp án, hướng dẫn giải mới được mở.' : ' Đáp án được ẩn: em tự làm trước rồi bấm <b>Xem đáp án</b> để đối chiếu.'}</p>
            <div class="muted" style="font-size:13px;margin-top:8px">${Object.keys(seen).length}/${idx.units.length} chủ đề đã mở</div></div>
          <div class="hsg-grid">${side}<div class="stack" style="gap:16px;min-width:0" id="otMain">
            <div class="card"><span class="eyebrow">${esc(idx.chapters[x.ch])}</span><h2 style="margin:4px 0 0">${esc(x.title)}</h2>${gv ? `<div class="row" style="gap:8px;margin-top:10px"><button class="btn sm" id="openAll">${ic('eye')} Mở tất cả đáp án</button></div>` : ''}</div>
            ${body}
            <div class="row" style="justify-content:space-between">${ui > 0 ? `<button class="btn" data-u="${ui - 1}">${ic('chevL')} Chủ đề trước</button>` : '<span></span>'}${ui < idx.units.length - 1 ? `<button class="btn pri" data-u="${ui + 1}">Chủ đề sau ${ic('chevR')}</button>` : ''}</div></div></div>`;
        el.querySelectorAll('[data-u]').forEach(b => (b.onclick = () => { ui = +b.dataset.u; if (T.grade) history.replaceState(null, '', `#${T.route}`); paint().then(() => el.querySelector('#otMain')?.scrollIntoView({ block: 'start', behavior: 'smooth' })); }));
        if (quiz) wireQuiz();
        el.querySelector('#openAll')?.addEventListener('click', () => el.querySelectorAll('details').forEach(x2 => (x2.open = true)));
        el.querySelectorAll('.hsg-rich table').forEach(t => { if (!t.parentElement.classList.contains('tbl-wrap')) { const w = document.createElement('div'); w.className = 'tbl-wrap'; t.before(w); w.append(t); } });
      };
      function wireQuiz() {
        const { DK, st } = quiz; const box = el.querySelector('#otQuiz'); if (!box) return;
        const cnt = () => { const n = Q.filter(q => filled(q, st.ans[q.id])).length; const e = box.querySelector('#otCnt'); if (e) e.textContent = `Đã làm ${n}/${Q.length} câu`; return n; };
        const save = () => { store.set(DK, st); cnt(); };
        if (!st.done) Q.forEach(q => { const qb = box.querySelector(`.pt-q[data-qid="${CSS.escape(q.id)}"]`); if (!qb) return;
          qb.querySelectorAll('[data-mc]').forEach(b => (b.onclick = () => { qb.querySelectorAll('[data-mc]').forEach(y => y.classList.toggle('sel', y === b)); st.ans[q.id] = +b.dataset.mc; save(); }));
          qb.querySelectorAll('[data-ds]').forEach(b => (b.onclick = () => { const cur = (st.ans[q.id] || [null, null, null, null]).slice(); cur[+b.dataset.ds] = b.dataset.v === '1'; b.parentElement.querySelectorAll('button').forEach(y => y.classList.toggle('on', y === b)); st.ans[q.id] = cur; save(); }));
          const t = qb.querySelector('[data-tln]'); if (t) t.oninput = () => { st.ans[q.id] = t.value.trim(); save(); }; });
        cnt();
        box.querySelector('#otSub')?.addEventListener('click', () => {
          const miss = Q.filter(q => !filled(q, st.ans[q.id])); if (miss.length) { toast(`Em còn ${miss.length} câu chưa làm (câu ${miss.slice(0, 6).map(q => q.no).join(', ')}${miss.length > 6 ? '…' : ''}). Làm hết rồi nộp nhé.`, 'alert'); box.querySelector(`.pt-q[data-qid="${CSS.escape(miss[0].id)}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
          const max = Q.reduce((a2, q) => a2 + PTS[q.t], 0), score = Q.reduce((a2, q) => a2 + gradeQ(q, st.ans[q.id]), 0);
          st.done = Date.now(); st.unlocked = true; store.set(DK, st);
          D.act.addAttempt({ kind: 'otq', u: x.id, score: Math.round(score * 100) / 100, max, n: Q.length, ans: st.ans });
          toast(`Đã nộp: ${vn(score)}/${vn(max)} điểm. Đáp án đã được mở.`, 'check'); paint().then(() => el.querySelector('#otQuiz')?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
        });
        box.querySelector('#otRedo')?.addEventListener('click', () => { quiz.st = { ans: {}, unlocked: true }; store.set(DK, quiz.st); paint().then(() => el.querySelector('#otQuiz')?.scrollIntoView({ block: 'start', behavior: 'smooth' })); });
      }
      await paint();
    },
  };
}
