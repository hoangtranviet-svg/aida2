// HS · Lộ trình module
import * as D from '../core/data.js?v=20261225j';
import { GRADES } from '../core/qbank.js?v=20261225j';
import { esc, dueChip } from '../core/util.js?v=20261225j';
import { ic } from '../core/icons.js?v=20261225j';
import { progress } from '../core/insight.js?v=20261225j';
import { statePill, modIcon } from './parts.js?v=20261225j';

export default {
  title: 'Lộ trình module',
  onData: why => ['module', 'attempt'].includes(why.type),
  render(el, ctx) {
    const c = D.cls(); const P = progress(c, D.me().uid); const chaps = [...new Set(P.mods.map(m => m.chap))];
    const g = [9, 11, 12].includes(+c.grade) ? +c.grade : 10;
    el.innerHTML = `<div class="lead"><p>${P.mods.length} bài của chương trình Địa lí ${g} (${GRADES[g].sub.charAt(0).toLowerCase() + GRADES[g].sub.slice(1)}). ${c.open ? 'Lớp trải nghiệm: mọi bài đều mở sẵn, em đổi khối bằng nút trên đầu trang.' : 'Bài mở theo lịch học của thầy/cô.'} Bài có học liệu số (mô hình 3D hoặc bài giảng trên web) thì em mở ra để học và làm câu hỏi nhanh.</p>
      <div class="row"><span class="pill p-open">${P.mods.filter(m => m.st.state === 'open').length} đang mở</span><span class="pill p-good">${P.nDone} đã hoàn thành</span></div></div>
      ${chaps.map(ch => `<div class="chap-h"><h2>${esc(ch.split(' – ').slice(1).join(' – ') || ch)}</h2><span>${esc(ch.split(' – ')[0])}</span></div><div class="mods">${P.mods.filter(m => m.chap === ch).map(m => { const can = m.st.state !== 'locked';
        return `<${can ? 'button type="button"' : 'div'} class="mod ${can ? 'can' : 'locked'}" ${can ? `data-code="${m.code}"` : ''} style="text-align:left;${can ? 'cursor:pointer' : ''}">
          <div class="thumb">${modIcon(m.code)}${!can ? `<span style="position:absolute;top:8px;right:8px">${ic('lock')}</span>` : ''}</div>
          <div class="row between"><span class="mod-n">${m.bai.toUpperCase()} · ${m.code}</span>${statePill(m.st.state)}</div>
          <div class="mod-t">${esc(m.title)}</div>
          ${can ? `<div><div class="meta"><span>${m.pr.done ? 'Đã hoàn thành' : m.pr.started ? 'Đang học' : 'Chưa bắt đầu'}</span><b class="num" style="color:var(--ink)">${Math.round(m.pr.pct * 100)}%</b></div><div class="prog ${m.pr.done ? 'land' : ''}" style="margin-top:6px"><i style="width:${m.pr.pct * 100}%"></i></div></div>
            <div class="meta">${m.st.state === 'open' ? dueChip(m.st.due, m.pr.done) : '<span>Xem lại bất cứ lúc nào</span>'}<span>${ic('arrowR')}</span></div>` : '<div class="meta"><span>Mở theo lịch học trên lớp</span></div>'}
        </${can ? 'button' : 'div'}>`; }).join('')}</div>`).join('')}`;
    el.querySelectorAll('[data-code]').forEach(b => (b.onclick = () => ctx.go('hs-hoc', { code: b.dataset.code })));
  },
};
