// GV · Bài 18: quản lí mục Thảo luận, chấm theo rubric và xem điểm trò chơi “Phá án 4 hồ sơ”
import * as D from '../core/data.js?v=20261223f';
import { $, $$, esc, rel, dd, toast, modal } from '../core/util.js?v=20261223f';
import { ic } from '../core/icons.js?v=20261223f';
import { B18, TOPICS, CASES, QCOUNT, MAXSCORE, termsIn, words, rankOf } from '../core/b18.js?v=20261223f';
import { mountTalk, myStatus, gradeOf, gradeTotal, topicOpen, talkOf } from './b18-talk.js?v=20261223f';
import { mountGame, board } from './b18-game.js?v=20261223f';

const fmt = n => n == null ? '–' : String(Math.round(n * 100) / 100).replace('.', ',');
const TABS = [['talk', 'Thảo luận', 'comment'], ['track', 'Theo dõi & chấm', 'grade'], ['game', 'Trò chơi Phá án 4 hồ sơ', 'flame']];

export default {
  title: 'Bài 18 · Thảo luận & trò chơi',
  onData: () => false, // từng phần tự cập nhật, không vẽ lại cả trang (giữ chữ đang gõ)
  render(el, ctx, p) {
    let tab = p.tab || 'talk', clean = null;
    const c0 = D.cls();
    if ((c0.grade || 10) !== 10) { el.innerHTML = `<div class="empty">${ic('info')}<b>Mục này dành cho lớp khối 10</b><span>Chuyển sang một lớp khối 10 để xem Thảo luận và trò chơi Bài 18.</span></div>`; return; }
    const shell = () => {
      const c = D.cls(); const st = c.modules[B18]?.state || 'locked';
      el.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn ghost sm" id="back">${ic('arrowL')} Module & lịch mở</button><span class="mono muted" style="font-size:12px">${B18}</span>${st === 'locked' ? `<span class="pill p-lock">Module đang khoá: HS chưa thấy</span>` : `<span class="pill p-open">Module ${st === 'open' ? 'đang mở' : 'ôn tập'}</span>`}<span class="sp"></span>
        ${TOPICS.map(t => `<label class="row" style="gap:6px;font-size:12.5px"><span class="muted">${esc(t.title)}</span><span class="seg" data-tt="${t.id}"><button type="button" data-v="open" class="${topicOpen(c, t.id) ? 'on' : ''}">Mở</button><button type="button" data-v="closed" class="${topicOpen(c, t.id) ? '' : 'on'}">Đóng</button></span></label>`).join('')}</div>
        <div class="seg" role="tablist" style="margin-bottom:14px">${TABS.map(([k, t, i]) => `<button type="button" role="tab" data-tab="${k}" class="${k === tab ? 'on' : ''}">${ic(i)} ${t}</button>`).join('')}</div><div id="pane"></div>`;
      $('#back', el).onclick = () => ctx.go('gv-mo-dun');
      $$('[data-tab]', el).forEach(b => (b.onclick = () => { tab = b.dataset.tab; shell(); }));
      $$('[data-tt]', el).forEach(sg => $$('button', sg).forEach(b => (b.onclick = () => {
        const m = D.cls().modules[B18] || {}; D.act.setModule(B18, { talk: { ...(m.talk || {}), [sg.dataset.tt]: b.dataset.v } });
        toast(`${b.dataset.v === 'open' ? 'Đã mở' : 'Đã đóng'} chủ đề “${TOPICS.find(t => t.id === sg.dataset.tt).title}”`, b.dataset.v === 'open' ? 'unlock' : 'lock'); setTimeout(shell, 50);
      })));
      clean?.(); clean = null; const pane = $('#pane', el);
      if (tab === 'talk') clean = mountTalk(pane, { gv: true });
      if (tab === 'track') clean = mountTrack(pane);
      if (tab === 'game') clean = mountGameBoard(pane);
    };
    shell();
    return () => clean?.();
  },
};

// Bảng theo dõi: ai đã bình luận, phản hồi, đúng hạn chưa; chấm rubric
function mountTrack(el) {
  const draw = () => {
    if (!el.isConnected) return;
    const c = D.cls(); const S = D.students(c); const due = c.modules[B18]?.due;
    const row = s => {
      const a = myStatus(c, s.id, 't1'), b = myStatus(c, s.id, 't2'); const g1 = gradeOf(c, s.id, 't1'), g2 = gradeOf(c, s.id, 't2');
      const late = a.main && due && a.main.ts > due; const n = a.main ? words(a.main.text) : 0; const tm = a.main ? termsIn(a.main.text).length : 0;
      return `<tr><td><b>${esc(s.name)}</b></td>
        <td>${a.main ? `<span class="pill ${late ? 'p-warn' : 'p-good'} plain">${late ? 'Muộn' : 'Đã đăng'}</span> <span class="muted" style="font-size:12px">${n} từ · ${tm} thuật ngữ · ${rel(a.main.ts)}</span>` : '<span class="pill p-lock plain">Chưa đăng</span>'}</td>
        <td class="num">${a.replies.length || '<span class="muted">0</span>'}</td>
        <td><button class="btn sm ${g1 ? '' : 'pri'}" data-grade="${s.id}" data-t="t1" ${a.main ? '' : 'disabled'}>${g1 ? fmt(gradeTotal(g1)) + '/10' : 'Chấm'}</button></td>
        <td>${b.mains.length ? `<span class="pill p-good plain">${b.mains.length} bài</span>` : '<span class="pill p-lock plain">Chưa có</span>'}</td>
        <td><button class="btn sm ${g2 ? '' : 'ghost'}" data-grade="${s.id}" data-t="t2" ${b.mains.length ? '' : 'disabled'}>${g2 ? fmt(gradeTotal(g2)) + '/10' : 'Chấm'}</button></td></tr>`;
    };
    const t1 = S.filter(s => myStatus(c, s.id, 't1').main).length, r1 = S.filter(s => myStatus(c, s.id, 't1').replies.length).length, t2 = S.filter(s => myStatus(c, s.id, 't2').mains.length).length;
    el.innerHTML = `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));margin-bottom:14px">
        <div class="card"><span class="eyebrow">Trái Đất phẳng lì</span><div class="b18-kpi">${t1}/${S.length}</div><span class="muted">đã đăng bình luận chính</span></div>
        <div class="card"><span class="eyebrow">Phản hồi bạn</span><div class="b18-kpi">${r1}/${S.length}</div><span class="muted">có ít nhất 1 phản hồi</span></div>
        <div class="card"><span class="eyebrow">Thợ săn quy luật</span><div class="b18-kpi">${t2}/${S.length}</div><span class="muted">đã đăng bài săn</span></div></div>
      ${due ? `<p class="muted" style="font-size:12.5px;margin:0 2px 8px">Hạn tính “đúng hạn” = hạn của module Bài 18: ${dd(due)}.</p>` : ''}
      <div class="card pad0" style="overflow:auto"><table class="tbl b18-nw"><thead><tr><th>Học sinh</th><th>Trái Đất phẳng lì · bình luận chính</th><th>Phản hồi</th><th>Điểm (rubric)</th><th>Thợ săn quy luật</th><th>Điểm</th></tr></thead>
        <tbody>${S.map(row).join('') || `<tr><td colspan="6" class="muted">Lớp chưa có học sinh.</td></tr>`}</tbody></table></div>`;
    $$('[data-grade]', el).forEach(b => (b.onclick = () => gradeBox(b.dataset.grade, b.dataset.t)));
  };
  draw();
  return D.subscribe(why => { if (['talk', 'note', 'module', 'class'].includes(why.type)) draw(); });
}

function gradeBox(sid, tid) {
  const c = D.cls(); const s = D.students(c).find(x => x.id === sid); const T = TOPICS.find(t => t.id === tid); const g = gradeOf(c, sid, tid) || {};
  const L = talkOf(c, tid); const mine = L.filter(t => t.uid === sid);
  const show = t => `<div class="b18-wrong"><small>${t.parent ? `Phản hồi cho ${esc(L.find(p => p.id === t.parent)?.name || 'bạn')}` : 'Bài chính'} · ${rel(t.ts)}</small>${t.img ? `<img class="b18-img" src="${t.img}" alt="">` : ''}<span style="white-space:pre-line">${esc(t.phen ? `Hiện tượng: ${t.phen}\nQuy luật: ${t.law}\nVì sao: ${t.why}` : t.text)}</span></div>`;
  const body = `<div class="stack">${mine.map(show).join('') || '<span class="muted">Chưa có bài.</span>'}
    ${T.rubric ? `<table class="tbl"><thead><tr><th>Tiêu chí</th><th>Tốt</th><th>Đạt (½)</th><th>Chưa đạt</th></tr></thead><tbody>${T.rubric.map((r, i) => { const v = g.s?.[i]; return `<tr><td><b>${esc(r.d)}</b> <span class="muted">(${r.max} đ)</span></td>${[r.max, r.max / 2, 0].map((x, j) => `<td><label class="check" style="align-items:flex-start"><input type="radio" name="r${i}" value="${x}" ${v === x ? 'checked' : ''}> <span style="font-size:12.5px">${esc(r.lv[j])}</span></label></td>`).join('')}</tr>`; }).join('')}</tbody></table>`
      : `<label class="field"><span>Điểm (0–10)</span><input class="inp" type="number" min="0" max="10" step="0.5" id="tot" value="${g.total ?? ''}" style="max-width:120px"></label>`}
    <label class="field"><span>Nhận xét ngắn (học sinh xem được)</span><input class="inp" id="gnote" maxlength="300" value="${esc(g.note || '')}"></label></div>`;
  const m = modal({ title: `${T.title} · ${s?.name || ''}`, wide: true, body, foot: `<span class="muted" id="sum"></span><span class="sp"></span><button class="btn" data-x2>Huỷ</button><button class="btn pri" data-ok>${ic('check')} Lưu điểm</button>` });
  const val = () => T.rubric ? T.rubric.map((_, i) => { const r = m.el.querySelector(`input[name="r${i}"]:checked`); return r ? +r.value : null; }) : null;
  const sum = () => { const v = val(); m.el.querySelector('#sum').textContent = v ? `Tổng: ${fmt(v.reduce((a, b) => a + (b || 0), 0))}/10${v.includes(null) ? ' (chưa chấm đủ tiêu chí)' : ''}` : ''; };
  m.el.addEventListener('change', sum); sum();
  m.el.querySelector('[data-x2]').onclick = () => m.close();
  m.el.querySelector('[data-ok]').onclick = () => {
    const note = m.el.querySelector('#gnote').value.trim();
    if (T.rubric) { const v = val(); if (v.includes(null)) return toast('Chọn mức cho đủ 4 tiêu chí', 'alert'); D.act.b18Grade(sid, tid, { s: v, note, ts: Date.now() }); }
    else { const t = +m.el.querySelector('#tot').value; if (isNaN(t) || t < 0 || t > 10) return toast('Điểm từ 0 đến 10', 'alert'); D.act.b18Grade(sid, tid, { total: t, note, ts: Date.now() }); }
    toast('Đã lưu điểm', 'check'); m.close();
  };
}

// Bảng điểm trò chơi của cả lớp + chơi thử
function mountGameBoard(el) {
  let un2 = null;
  const draw = () => {
    if (!el.isConnected) return;
    const c = D.cls(); const S = D.students(c); const G = c.games || [];
    const rows = S.map(s => ({ s, g: G.find(x => x.uid === s.id) })).sort((a, b) => (b.g?.best || -1) - (a.g?.best || -1));
    const played = rows.filter(r => r.g?.plays).length;
    // hồ sơ nào lớp còn yếu: điểm trung bình theo hồ sơ
    const avg = CASES.map(cs => { const v = rows.map(r => r.g?.cases?.[cs.id]).filter(x => x != null); return { cs, v: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, max: cs.qs.reduce((m, q) => m + (q.t === 'sus' ? 300 : 200), 0) }; });
    el.innerHTML = `<div class="b18-cols"><div class="stack">
      <div class="card"><div class="card-h"><div><h2>Điểm của học sinh</h2><p>${played}/${S.length} học sinh đã chơi · điểm cao nhất mỗi em · tối đa ${MAXSCORE.toLocaleString('vi-VN')}</p></div><button class="btn" id="try">${ic('play')} Chơi thử</button></div>
        <div style="overflow:auto"><table class="tbl b18-nw"><thead><tr><th>#</th><th>Học sinh</th><th>Cao nhất</th><th>Danh hiệu</th><th>Lần gần nhất</th><th>Số lần</th>${CASES.map(cs => `<th title="${esc(cs.title)}">Hồ sơ ${cs.no}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r, i) => `<tr><td class="mono">${r.g?.plays ? i + 1 : ''}</td><td><b>${esc(r.s.name)}</b></td><td class="num"><b>${r.g?.best ?? '–'}</b></td><td>${r.g?.best ? esc(rankOf(r.g.best / MAXSCORE)[0]) : '<span class="muted">Chưa chơi</span>'}</td><td class="muted" style="font-size:12px">${r.g?.lastAt ? `${r.g.last} · ${rel(r.g.lastAt)}` : ''}</td><td class="num">${r.g?.plays || ''}</td>${CASES.map(cs => `<td class="num">${r.g?.cases?.[cs.id] ?? ''}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${6 + CASES.length}" class="muted">Lớp chưa có học sinh.</td></tr>`}</tbody></table></div></div></div>
      <div class="stack"><div class="card flat"><div class="card-h"><h2>${ic('flame')} Top 10</h2></div>${board(c, null)}</div>
        <div class="card flat"><div class="card-h"><h2>Hồ sơ lớp còn yếu</h2></div><div class="stack">${avg.map(a => `<div><div class="row between" style="font-size:13px"><span>${a.cs.icon} ${esc(a.cs.title)}</span><b class="num">${a.v == null ? '–' : Math.round(a.v / a.max * 100) + '%'}</b></div><div class="prog" style="margin-top:4px"><i style="width:${a.v == null ? 0 : a.v / a.max * 100}%"></i></div></div>`).join('')}</div>
        <p class="muted" style="font-size:12px;margin-top:8px">Tỉ lệ = điểm trung bình hồ sơ (lần cao nhất) so với điểm tối đa của hồ sơ. ${QCOUNT} câu, mỗi câu 25 giây.</p></div></div></div>`;
    $('#try', el).onclick = () => { const m = modal({ title: 'Chơi thử · Phá án 4 hồ sơ', wide: true, body: '<div id="gp"></div>', onClose: () => un2?.() }); un2 = mountGame(m.el.querySelector('#gp'), { preview: true }); };
  };
  draw();
  const un = D.subscribe(why => { if (['game', 'class'].includes(why.type)) draw(); });
  return () => { un(); un2?.(); };
}
