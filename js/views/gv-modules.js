// GV · Module & lịch mở (thời gian thực)
import * as D from '../core/data.js?v=20270102b';
import { esc, dd, toast, modal, DAY } from '../core/util.js?v=20270102b';
import { ic } from '../core/icons.js?v=20270102b';
import { modsOf, matOf, deckOf, EXT_LINK, phieuOf } from '../core/qbank.js?v=20270102b';
import { progress } from '../core/insight.js?v=20270102b';
import { statePill, modIcon } from './parts.js?v=20270102b';
import { moduleDetail } from './module-detail.js?v=20270102b';

const toLocal = ts => { const d = new Date(ts - new Date().getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };

export default {
  title: 'Module & lịch mở',
  onData: why => ['module', 'storage'].includes(why.type) || (why.type === 'attempt'),
  render(el, ctx) {
    const c = D.cls(); const S = D.students(c); const now = Date.now(); const MODULES = modsOf(c.grade);
    const live = code => new Set([...c.events, ...c.attempts].filter(x => x.m === code && now - x.ts < 10 * 6e4).map(x => x.s)).size;
    const chaps = [...new Set(MODULES.map(m => m.chap))];
    const counts = { open: 0, review: 0, locked: 0 }; MODULES.forEach(m => counts[c.modules[m.code]?.state || 'locked']++);
    el.innerHTML = `<div class="lead"><p>Bấm <b>Mở</b> khi bắt đầu bài trên lớp – học sinh thấy ngay trên máy của mình. <b>Ôn tập</b> giữ module mở để xem lại nhưng không tính hạn. Hạn hoàn thành dùng để nhắc việc và phân tích thói quen học dồn.</p>
      <div class="row"><span class="pill p-open">${counts.open} đang mở</span><span class="pill p-review">${counts.review} ôn tập</span><span class="pill p-lock">${counts.locked} khoá</span></div></div>
      ${chaps.map(ch => `<div class="chap-h"><h2>${esc(ch.split(' – ').slice(1).join(' – ') || ch)}</h2><span>${esc(ch.split(' – ')[0])}</span></div>
      <div class="card pad0"><div class="list">${MODULES.filter(m => m.chap === ch).map(m => { const md = c.modules[m.code] || { state: 'locked' }; const ps = S.map(s => progress(c, s.id).mods.find(x => x.code === m.code).pr); const fin = ps.filter(p => p.done).length; const lv = live(m.code);
        return `<div class="li" style="padding:14px 18px;flex-wrap:wrap"><span class="ic ${md.state === 'open' ? 'sun' : ''}">${modIcon(m.code)}</span>
          <div class="t" style="min-width:220px"><b>${m.bai}: ${esc(m.title)}</b><span class="mono">${m.code}</span> <span style="font-size:12.5px;color:var(--muted)">· <button type="button" class="mod-stat" data-detail="${m.code}" data-tip="Xem học sinh đã làm gì, học bao lâu, sai ở đâu">${fin}/${S.length} hoàn thành</button>${lv ? ` · <b style="color:var(--land)">${lv} đang học</b>` : ''}</span></div>
          <div class="row" style="gap:8px">${md.state !== 'locked' ? `<label class="row" style="gap:6px;font-size:12.5px;color:var(--muted)">Hạn <input class="inp sm" type="datetime-local" data-due="${m.code}" value="${md.due ? toLocal(md.due) : ''}" style="width:auto"></label>` : ''}
            <div class="seg" data-code="${m.code}">${['locked', 'open', 'review'].map(s => `<button type="button" data-v="${s}" class="${md.state === s ? 'on' : ''}">${{ locked: 'Khoá', open: 'Mở', review: 'Ôn tập' }[s]}</button>`).join('')}</div>
            ${(m.tdecks || []).map(([id, lb]) => `<span class="row td-btn" style="gap:0"><button class="btn sm" data-view="deck.html?embed=1&d=${id}#${id}" data-vt="Bài giảng của thầy · ${esc(lb)}" data-tip="Xem bài giảng của thầy – ${esc(lb)}">${ic('slides')} Slide của thầy · ${esc(lb.split(' – ')[0])}</button><a class="btn sm ghost" href="deck.html?mode=present#${id}" target="_blank" rel="noopener" data-tip="Trình chiếu ${esc(lb)} toàn màn hình">${ic('arrowR')}</a></span>`).join('')}
            ${(p => p ? `<span class="row td-btn" style="gap:0"><a class="btn sm" href="${p[0]}" target="_blank" rel="noopener" download="Phieu-hoc-tap-${m.deck}.pdf" data-tip="Tải phiếu để in: 4 nhóm, mỗi phiếu 2 mặt">${ic('download')} Phiếu học tập</a><a class="btn sm ghost" href="${p[2]}" target="_blank" rel="noopener" data-tip="Xem trước, in riêng từng nhóm">${ic('eye')}</a></span><a class="btn sm ghost" href="${p[1]}" target="_blank" rel="noopener" data-tip="Phiếu đã điền sẵn đáp án, dành cho giáo viên">${ic('key')} Đáp án</a>` : '')(phieuOf(m))}
            ${EXT_LINK[m.code] ? `<span class="row td-btn" style="gap:0"><button class="btn sm" data-view="${EXT_LINK[m.code].url}" data-vt="${m.bai} · ${EXT_LINK[m.code].name}" data-tip="${esc(EXT_LINK[m.code].tip)}">${ic('globe')} ${EXT_LINK[m.code].name}</button><a class="btn sm ghost" href="${EXT_LINK[m.code].url.replace('?embed=1', '')}" target="_blank" rel="noopener" aria-label="Mở toàn màn hình" data-tip="Mở toàn màn hình để dạy trên lớp">${ic('arrowR')}</a></span>` : ''}
            ${m.code === 'DL10.B18' ? `<button class="btn sm" data-b18 data-tip="Thảo luận của học sinh, chấm rubric, điểm trò chơi Phá án 4 hồ sơ">${ic('comment')} Thảo luận & trò chơi</button>` : ''}
            <button class="btn sm ghost" data-detail="${m.code}" data-tip="Dữ liệu học tập của học sinh">${ic('chart')}</button>${deckOf(m) ? `<button class="btn sm" data-view="${matOf(m).url}" data-vt="${m.bai} · Mô hình 3D" data-tip="Mở mô hình 3D">${ic('cube')} Mô hình 3D</button><button class="btn sm" data-view="${deckOf(m).url}" data-vt="${m.bai} · Slide bài giảng" data-tip="Mở slide bài giảng">${ic('slides')} Slide</button>` : ''}${matOf(m) ? `${deckOf(m) ? '' : `<button class="btn sm ghost" data-view="${matOf(m).url}" data-tip="Xem trước ${matOf(m).name}">${ic('eye')}</button>`}${m.deck ? `<a class="btn sm ghost" href="deck.html?mode=present#${m.deck}" target="_blank" rel="noopener" data-tip="Trình chiếu toàn màn hình trên lớp">${ic('slides')}</a>${/^(9|10|11|12)-\d\d$/.test(m.deck) ? `<a class="btn sm ghost" href="deck.html?ppt=1#${m.deck}" target="_blank" rel="noopener" data-tip="Tải bài giảng về máy dạng PowerPoint">${ic('download')} PPT</a>` : ''}` : ''}` : `<span class="pill p-lock plain" data-tip="Bài này chưa có học liệu số">Chưa có học liệu</span>`}${m.tt17 ? `<span class="pill p-warn plain" data-tip="${esc(m.tt17)}">TT 17/2025</span>` : ''}</div></div>`; }).join('')}</div></div>`).join('')}`;
    el.querySelectorAll('.seg[data-code]').forEach(sg => sg.querySelectorAll('button').forEach(b => (b.onclick = () => {
      const code = sg.dataset.code, v = b.dataset.v; const md = c.modules[code] || {};
      const patch = { state: v }; if (v === 'open' && !md.due) patch.due = new Date(new Date(now + 3 * DAY).setHours(21, 0, 0, 0)).getTime();
      D.act.setModule(code, patch); const m = MODULES.find(x => x.code === code);
      toast(v === 'open' ? `Đã mở ${m.bai} cho cả lớp` : v === 'review' ? `${m.bai} chuyển sang Ôn tập` : `Đã khoá ${m.bai}`, v === 'locked' ? 'lock' : 'unlock');
    })));
    el.querySelectorAll('[data-due]').forEach(i => (i.onchange = () => { const t = new Date(i.value).getTime(); if (!isNaN(t)) { D.act.setModule(i.dataset.due, { due: t }); toast('Đã đặt hạn ' + dd(t), 'clock'); } }));
    el.querySelector('[data-b18]')?.addEventListener('click', () => ctx.go('gv-b18'));
    el.querySelectorAll('[data-detail]').forEach(b => (b.onclick = () => moduleDetail(c, b.dataset.detail)));
    el.querySelectorAll('[data-view]').forEach(b => (b.onclick = () => modal({ title: b.dataset.vt || 'Xem trước học liệu', wide: true, body: `<iframe src="${b.dataset.view}" style="width:100%;height:70vh;border:0;border-radius:12px;background:#0b1320" title="Xem trước học liệu" allow="fullscreen; camera"></iframe>` })));
  },
};
