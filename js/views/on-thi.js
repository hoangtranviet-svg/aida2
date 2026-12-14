// Ôn thi vào 10 (học sinh lớp 9) và Ôn thi tốt nghiệp THPT (học sinh lớp 12): đọc theo chủ đề, đáp án ẩn đến khi em bấm xem
import * as D from '../core/data.js?v=20261214a';
import { esc, store } from '../core/util.js?v=20261214a';
import { ic } from '../core/icons.js?v=20261214a';

const V = new URL(import.meta.url).searchParams.get('v') || '';
const TRACK = {
  vao10: { route: 'on-thi-vao-10', grade: 9, name: 'Ôn thi vào lớp 10', lead: 'Kiến thức trọng tâm Địa lí 9, ngân hàng câu hỏi có lời giải và đề minh hoạ theo cấu trúc đề tuyển sinh vào lớp 10.' },
  bieudo: { route: 'hoc-lieu-11', grade: null, name: 'Biểu đồ K9 + K12 ôn tập', lead: '20 bài tập biểu đồ theo số liệu mới (SGK Lịch sử và Địa lí 9, Niên giám thống kê 2024): nhận dạng – xử lí số liệu – vẽ – nhận xét, có biểu đồ mẫu và hướng dẫn giải.' },
  thpt: { route: 'on-thi-thpt', grade: 12, name: 'Ôn thi tốt nghiệp THPT', lead: '24 chuyên đề Địa lí 12 (kiến thức, luyện tập, đáp án), công thức trả lời ngắn và đề luyện theo cấu trúc đề tốt nghiệp THPT từ năm 2025.' },
};
const cache = {};
const get = p => (cache[p] ||= fetch(`onthi/${p}.json?v=${V}`).then(r => { if (!r.ok) throw new Error('Chưa tải được tài liệu ôn thi.'); return r.json(); }));

export function makeView(tr) {
  const T = TRACK[tr];
  return {
    title: T.name,
    async render(el, ctx, params) {
      const u = D.me(); const c = D.cls(); const gv = u.role === 'gv';
      if (!gv && T.grade && c?.grade !== T.grade) { el.innerHTML = `<div class="empty">${ic('book')}<b>${T.name} dành cho học sinh lớp ${T.grade}</b><span>Mỗi lớp ôn đúng nội dung khối của mình.</span></div>`; return; }
      el.innerHTML = `<div class="empty">${ic('book')}<b>Đang tải tài liệu…</b></div>`;
      let idx; try { idx = await get(`${tr}/index`); } catch (e) { el.innerHTML = `<div class="empty">${ic('alert')}<b>${esc(e.message)}</b></div>`; return; }
      const KEY = `aida2-ot-${tr}-${u.uid}`; const seen = store.get(KEY) || {};
      let ui = Math.max(0, idx.units.findIndex(x => x.id === params.u));
      const paint = async () => {
        const x = idx.units[ui]; let d;
        try { d = await get(`${tr}/${x.id}`); } catch (e) { d = { blocks: [{ t: '', html: `<p class="muted">${esc(e.message)}</p>` }] }; }
        seen[x.id] = Date.now(); store.set(KEY, seen);
        let last = -1;
        const side = `<nav class="hsg-side card" aria-label="Danh sách chủ đề">${idx.units.map((y, i) => { const ch = y.ch !== last ? `<div class="hsg-ch">${esc(idx.chapters[y.ch])}</div>` : ''; last = y.ch; return ch + `<button class="hsg-u ${i === ui ? 'on' : ''}" data-u="${i}"><span class="t">${esc(y.title)}</span><span class="n">${seen[y.id] ? ic('check') : ''}</span></button>`; }).join('')}</nav>`;
        const body = d.blocks.map(b => b.hide
          ? `<details class="card ot-hide"><summary><b>${ic('check')} ${esc(b.t || 'Đáp án')}</b><span class="muted" style="font-size:13px"> · ${gv ? 'bấm để mở' : 'làm bài xong rồi bấm để đối chiếu'}</span></summary><div class="hsg-rich">${b.html}</div></details>`
          : `<section class="card ot-sec">${b.t ? `<h3>${esc(b.t)}</h3>` : ''}<div class="hsg-rich">${b.html}</div></section>`).join('');
        el.innerHTML = `<div class="card hsg-hero"><span class="eyebrow">${T.name}</span><h2 style="margin:4px 0 6px">${esc(idx.title)}</h2><p class="muted" style="margin:0">${T.lead}${gv ? '' : ' Đáp án được ẩn: em tự làm trước rồi bấm <b>Xem đáp án</b> để đối chiếu.'}</p>
            <div class="muted" style="font-size:13px;margin-top:8px">${Object.keys(seen).length}/${idx.units.length} chủ đề đã mở</div></div>
          <div class="hsg-grid">${side}<div class="stack" style="gap:16px;min-width:0" id="otMain">
            <div class="card"><span class="eyebrow">${esc(idx.chapters[x.ch])}</span><h2 style="margin:4px 0 0">${esc(x.title)}</h2>${gv ? `<div class="row" style="gap:8px;margin-top:10px"><button class="btn sm" id="openAll">${ic('eye')} Mở tất cả đáp án</button></div>` : ''}</div>
            ${body}
            <div class="row" style="justify-content:space-between">${ui > 0 ? `<button class="btn" data-u="${ui - 1}">${ic('chevL')} Chủ đề trước</button>` : '<span></span>'}${ui < idx.units.length - 1 ? `<button class="btn pri" data-u="${ui + 1}">Chủ đề sau ${ic('chevR')}</button>` : ''}</div></div></div>`;
        el.querySelectorAll('[data-u]').forEach(b => (b.onclick = () => { ui = +b.dataset.u; if (T.grade) history.replaceState(null, '', `#${T.route}`); paint().then(() => el.querySelector('#otMain')?.scrollIntoView({ block: 'start', behavior: 'smooth' })); }));
        el.querySelector('#openAll')?.addEventListener('click', () => el.querySelectorAll('details').forEach(x2 => (x2.open = true)));
        el.querySelectorAll('.hsg-rich table').forEach(t => { if (!t.parentElement.classList.contains('tbl-wrap')) { const w = document.createElement('div'); w.className = 'tbl-wrap'; t.before(w); w.append(t); } });
      };
      await paint();
    },
  };
}
