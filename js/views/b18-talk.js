// Bài 18 · Mục Thảo luận: HS bình luận – phản hồi theo chủ đề của giáo án; GV ghim, ẩn, xoá, trả lời
import * as D from '../core/data.js?v=20261225h';
import { $, $$, esc, rel, toast } from '../core/util.js?v=20261225h';
import { ic } from '../core/icons.js?v=20261225h';
import { B18, TOPICS, LAWS, termsIn, words } from '../core/b18.js?v=20261225h';
import { confirmInline } from './parts.js?v=20261225h';
import { nameOf } from './b18-game.js?v=20261225h';

export const topicOpen = (c, tid) => (c.modules?.[B18]?.talk?.[tid] || 'open') === 'open';
export const talkOf = (c, tid) => (c.talk || []).filter(t => t.topic === tid);
// tình trạng hoàn thành nhiệm vụ của một HS trong một chủ đề
export function myStatus(c, sid, tid) {
  const L = talkOf(c, tid); const mains = L.filter(t => !t.parent && t.uid === sid);
  const replies = L.filter(t => { if (!t.parent || t.uid !== sid) return false; const p = L.find(x => x.id === t.parent); return p && p.uid !== sid && p.role !== 'gv'; }); // chỉ tính phản hồi cho bài của bạn
  return { mains, replies, main: mains[0] || null };
}
// điểm GV chấm: notes/{sid}.b18[tid] = { s: [điểm từng tiêu chí] | total, note }
export const gradeOf = (c, sid, tid) => c.notes?.[sid]?.b18?.[tid] || null;
export const gradeTotal = g => g ? (Array.isArray(g.s) ? g.s.reduce((a, b) => a + b, 0) : +g.total || 0) : null;
const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');

// nén ảnh thành JPEG nhỏ để lưu thẳng trong Firestore
async function shrink(file) {
  const img = await createImageBitmap(file); let w = img.width, h = img.height; const M = 1100; if (Math.max(w, h) > M) { const k = M / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
  const cv = document.createElement('canvas');
  for (const [sc, q] of [[1, .8], [1, .65], [.8, .6], [.6, .55], [.45, .5]]) { cv.width = Math.round(w * sc); cv.height = Math.round(h * sc); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); const u = cv.toDataURL('image/jpeg', q); if (u.length < 350000) return u; }
  throw new Error('Ảnh quá lớn, em chọn ảnh khác nhé.');
}

export function mountTalk(el, { gv = false, topic = 't1' } = {}) {
  const st = { topic, drafts: {}, replyTo: null, img: null, busy: false };
  const u = D.me();

  function render() {
    if (!el.isConnected) return;
    const c = D.cls(); const T = TOPICS.find(t => t.id === st.topic); const open = topicOpen(c, T.id); const L = talkOf(c, T.id);
    const me = myStatus(c, u.uid, T.id); const g = gradeOf(c, u.uid, T.id);
    const locked = !gv && T.gate && !me.main; // phải đăng ý kiến trước rồi mới xem của bạn
    const visible = t => gv || !t.hidden || t.uid === u.uid;
    const mains = L.filter(t => !t.parent && visible(t)).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.ts - a.ts);
    const kids = id => L.filter(t => t.parent === id && visible(t)).sort((a, b) => a.ts - b.ts);
    const others = mains.filter(t => t.uid !== u.uid).length;
    const sy = scrollY;
    el.innerHTML = `<div class="b18-talk stack" style="gap:14px">
      <div class="seg b18-topics" role="tablist">${TOPICS.map(t => `<button type="button" role="tab" data-topic="${t.id}" class="${t.id === st.topic ? 'on' : ''}"><small>${t.when}</small> ${esc(t.title)} <span class="mono">${talkOf(c, t.id).filter(x => !x.parent && visible(x)).length}</span></button>`).join('')}</div>
      <div class="card b18-q"><div class="row between"><span class="eyebrow">${ic('pin')} Câu hỏi thảo luận · ${T.when}</span>${open ? '<span class="pill p-good">Đang mở</span>' : '<span class="pill p-lock">Đã đóng</span>'}</div>
        <h2>${esc(T.title)}</h2><p>${esc(T.q)}</p><p class="muted" style="font-size:13px">${esc(T.hint)}</p>
        ${gv ? '' : `<div class="b18-tasks">${T.task.map((x, i) => { const done = i === 0 ? !!me.main : me.replies.length > 0; return `<div class="${done ? 'done' : ''}">${ic(done ? 'check' : 'todo')}<span>${esc(x)}</span></div>`; }).join('')}
          ${g ? `<div class="b18-grade">${ic('grade')}<span>Điểm thảo luận thầy/cô chấm: <b>${fmt(gradeTotal(g))}/10</b>${g.note ? ` · ${esc(g.note)}` : ''}</span></div>` : ''}</div>`}
      </div>
      ${open ? composer(T, me) : `<div class="note sun">${ic('lock')}<div>Chủ đề này đã đóng. Em vẫn xem được các bình luận.</div></div>`}
      ${locked ? `${mains.filter(t => t.role === 'gv').map(t => post(t, [], T, false)).join('')}<div class="empty">${ic('eye')}<b>Đăng ý kiến của em trước nhé</b><span>Khi em đăng bình luận chính, em sẽ thấy ${others ? `${others} ý kiến của các bạn` : 'ý kiến của các bạn'} để phản hồi. Như vậy ai cũng phải tự suy nghĩ trước.</span></div>`
        : mains.length ? `<div class="stack" style="gap:10px">${mains.map(t => post(t, kids(t.id), T, open)).join('')}</div>` : `<div class="empty">${ic('comment')}<b>Chưa có bình luận</b><span>${gv ? 'Học sinh sẽ đăng ý kiến ở đây.' : 'Em hãy là người mở màn!'}</span></div>`}
    </div>`;
    if (Math.abs(scrollY - sy) > 2) scrollTo(0, sy);
    wire(T);
  }

  function composer(T, me) {
    if (!gv && me.main && T.kind === 'text') return `<div class="note">${ic('check')}<div>Em đã đăng bình luận chính. Hãy đọc ý kiến của các bạn bên dưới và viết <b>ít nhất 1 phản hồi</b>${me.replies.length ? ` (em đã có ${me.replies.length} phản hồi)` : ''}.</div></div>`;
    const d = st.drafts;
    if (T.kind === 'photo' && !gv) return `<div class="card"><div class="card-h"><h2>${ic('upload')} Bài “săn” của em</h2><p>${me.mains.length ? `Em đã đăng ${me.mains.length} bài. Có thể đăng thêm.` : 'Ảnh + 3 câu trả lời.'}</p></div>
      <div class="b18-photo">
        <label class="b18-drop">${st.img ? `<img src="${st.img}" alt="Ảnh em chọn">` : `${ic('upload')}<b>Chọn ảnh</b><small>Ảnh tự chụp hoặc tìm trên mạng (ghi nguồn)</small>`}<input type="file" accept="image/*" id="b18img" hidden></label>
        <div class="stack">
          <label class="field"><span>1. Hiện tượng gì? Ở đâu?</span><input class="inp" data-draft="phen" maxlength="200" value="${esc(d.phen || '')}" placeholder="VD: Rừng thông và vườn rau ôn đới ở Đà Lạt (Lâm Đồng)"></label>
          <label class="field"><span>2. Quy luật nào?</span><select class="inp" data-draft="law"><option value="">Chọn quy luật…</option>${LAWS.map(x => `<option ${d.law === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
          <label class="field"><span>3. Vì sao?</span><textarea class="inp" rows="3" data-draft="why" maxlength="1500" placeholder="Giải thích bằng nguyên nhân của quy luật (độ cao, vĩ độ, vị trí gần hay xa biển, gió mùa…)">${esc(d.why || '')}</textarea></label>
          <label class="field"><span>Nguồn ảnh</span><input class="inp" data-draft="src" maxlength="200" value="${esc(d.src || '')}" placeholder="VD: Ảnh tự chụp / tên trang web"></label>
          <div class="row"><span class="sp"></span><button class="btn pri" id="b18send">${ic('megaphone')} Đăng bài săn</button></div>
        </div></div></div>`;
    const v = d.main || ''; const n = words(v); const tm = termsIn(v);
    return `<div class="card"><label class="field"><span>${gv ? 'Bình luận của thầy/cô (gợi mở, định hướng)' : 'Bình luận chính của em'}</span>
      <textarea class="inp" rows="5" data-draft="main" maxlength="2500" placeholder="${gv ? 'VD: Gợi ý thêm cho cả lớp…' : 'Theo em, nếu Trái Đất phẳng lì thì…'}">${esc(v)}</textarea></label>
      <div class="row" style="margin-top:8px;font-size:12.5px">${gv ? '' : `<span class="b18-count ${n >= 60 && n <= 120 ? 'ok' : n ? 'warn' : ''}" id="b18wc">${n} từ · cần 60–120</span><span class="b18-count ${tm.length >= 2 ? 'ok' : ''}" id="b18tc">${tm.length} thuật ngữ${tm.length ? ': ' + esc(tm.join(', ')) : ''}</span>`}<span class="sp"></span><button class="btn pri" id="b18send">${ic('megaphone')} Đăng</button></div></div>`;
  }

  function post(t, replies, T, open) {
    const mine = t.uid === u.uid; const isGv = t.role === 'gv';
    const body = t.kind === 'photo' || t.img
      ? `${t.img ? `<img class="b18-img" src="${t.img}" alt="${esc(t.phen || 'Ảnh hiện tượng')}" loading="lazy">` : ''}<dl class="b18-dl"><dt>Hiện tượng</dt><dd>${esc(t.phen)}</dd><dt>Quy luật</dt><dd><b>${esc(t.law)}</b></dd><dt>Vì sao</dt><dd>${esc(t.why)}</dd>${t.src ? `<dt>Nguồn ảnh</dt><dd class="muted">${esc(t.src)}</dd>` : ''}</dl>`
      : `<p class="b18-text">${esc(t.text)}</p>`;
    const tm = !t.img && !isGv && T.kind === 'text' ? termsIn(t.text) : [];
    return `<article class="card b18-post ${t.hidden ? 'hid' : ''} ${t.pin ? 'pin' : ''}">
      <div class="row"><span class="av sm ${isGv ? 'gv' : ''}">${esc((t.name || nameOf(t.uid)).split(' ').pop()[0] || '?')}</span><div style="flex:1;min-width:0"><b>${esc(nameOf(t.uid, t.name))}</b>${isGv ? ' <span class="pill p-open plain">Giáo viên</span>' : ''}<div class="muted" style="font-size:12px">${rel(t.ts)}${gv && tm.length ? ` · ${words(t.text)} từ · ${tm.length} thuật ngữ` : ''}</div></div>
        ${t.pin ? `<span class="pill p-open plain">${ic('pin')} Ghim</span>` : ''}${t.hidden ? `<span class="pill p-lock plain">${gv ? 'Đã ẩn với HS' : 'Thầy/cô đã ẩn'}</span>` : ''}
        ${gv ? `<button class="btn sm ghost" data-pin="${t.id}" data-tip="${t.pin ? 'Bỏ ghim' : 'Ghim lên đầu'}">${ic('pin')}</button><button class="btn sm ghost" data-hide="${t.id}" data-tip="${t.hidden ? 'Hiện lại cho HS' : 'Ẩn với học sinh'}">${ic('eye')}</button>` : ''}
        ${gv || mine ? `<button class="btn sm ghost" data-del="${t.id}" aria-label="Xoá">${ic('trash')}</button>` : ''}</div>
      ${body}
      ${replies.length ? `<div class="b18-replies">${replies.map(r => `<div class="b18-reply ${r.hidden ? 'hid' : ''}"><span class="av sm ${r.role === 'gv' ? 'gv' : ''}">${esc((r.name || '?').split(' ').pop()[0] || '?')}</span><div style="flex:1;min-width:0"><b>${esc(nameOf(r.uid, r.name))}</b>${r.role === 'gv' ? ' <span class="pill p-open plain">GV</span>' : ''} <span class="muted" style="font-size:12px">${rel(r.ts)}</span>${r.hidden ? ' <span class="pill p-lock plain">Đã ẩn</span>' : ''}<p>${esc(r.text)}</p></div>
        ${gv ? `<button class="btn sm ghost" data-hide="${r.id}" data-tip="${r.hidden ? 'Hiện lại' : 'Ẩn với học sinh'}">${ic('eye')}</button>` : ''}${gv || r.uid === u.uid ? `<button class="btn sm ghost" data-del="${r.id}" aria-label="Xoá">${ic('trash')}</button>` : ''}</div>`).join('')}</div>` : ''}
      ${open ? (st.replyTo === t.id ? `<div class="b18-rbox"><textarea class="inp" rows="2" data-draft="r_${t.id}" maxlength="1500" placeholder="${mine ? 'Bổ sung thêm…' : 'Mình đồng ý / chưa đồng ý vì… Mình bổ sung…'}">${esc(st.drafts['r_' + t.id] || '')}</textarea><div class="row" style="margin-top:6px"><span class="sp"></span><button class="btn sm ghost" data-cancel>Huỷ</button><button class="btn sm pri" data-send-r="${t.id}">${ic('comment')} Gửi phản hồi</button></div></div>`
        : `<div class="row" style="margin-top:8px"><button class="btn sm" data-reply="${t.id}">${ic('comment')} Phản hồi${replies.length ? ` (${replies.length})` : ''}</button></div>`) : ''}
    </article>`;
  }

  async function send(d) {
    if (st.busy) return; st.busy = true;
    try { await D.act.talkAdd(d); return true; } catch (e) { toast(e.message, 'alert'); return false; } finally { st.busy = false; }
  }

  function wire(T) {
    $$('[data-topic]', el).forEach(b => (b.onclick = () => { st.topic = b.dataset.topic; st.replyTo = null; render(); }));
    $$('[data-draft]', el).forEach(i => i.addEventListener('input', () => {
      st.drafts[i.dataset.draft] = i.value;
      if (i.dataset.draft === 'main' && !gv) { const n = words(i.value), tm = termsIn(i.value); const wc = $('#b18wc', el), tc = $('#b18tc', el);
        wc.textContent = `${n} từ · cần 60–120`; wc.className = 'b18-count ' + (n >= 60 && n <= 120 ? 'ok' : n ? 'warn' : '');
        tc.textContent = `${tm.length} thuật ngữ${tm.length ? ': ' + tm.join(', ') : ''}`; tc.className = 'b18-count ' + (tm.length >= 2 ? 'ok' : ''); }
    }));
    $('#b18img', el)?.addEventListener('change', async e => { const f = e.target.files?.[0]; if (!f) return; try { st.img = await shrink(f); render(); } catch (err) { toast(err.message, 'alert'); } });
    $('#b18send', el)?.addEventListener('click', async () => {
      const d = st.drafts;
      if (T.kind === 'photo' && !gv) {
        if (!st.img) return toast('Em chọn một ảnh trước nhé', 'alert');
        if (!(d.phen || '').trim() || !d.law || words(d.why) < 8) return toast('Em trả lời đủ 3 câu: hiện tượng, quy luật và vì sao (ít nhất 8 từ)', 'alert');
        const ok = await send({ topic: T.id, kind: 'photo', img: st.img, phen: d.phen.trim(), law: d.law, why: d.why.trim(), src: (d.src || '').trim(), text: `${d.phen.trim()} · ${d.law} · ${d.why.trim()}`.slice(0, 3000), parent: null });
        if (ok) { st.img = null; ['phen', 'law', 'why', 'src'].forEach(k => delete d[k]); toast('Đã đăng bài săn', 'check'); render(); }
        return;
      }
      const v = (d.main || '').trim(); const n = words(v);
      if (!gv && n < 30) return toast(`Bình luận mới có ${n} từ. Em viết khoảng 60–120 từ nhé.`, 'alert');
      if (!v) return;
      if (await send({ topic: T.id, kind: 'text', text: v, parent: null })) { delete d.main; toast(gv ? 'Đã đăng' : 'Đã đăng bình luận. Giờ em xem ý kiến của các bạn và phản hồi nhé!', 'check'); render(); }
    });
    $$('[data-reply]', el).forEach(b => (b.onclick = () => { st.replyTo = b.dataset.reply; render(); $(`[data-draft="r_${st.replyTo}"]`, el)?.focus(); }));
    $('[data-cancel]', el)?.addEventListener('click', () => { st.replyTo = null; render(); });
    $$('[data-send-r]', el).forEach(b => (b.onclick = async () => {
      const id = b.dataset.sendR; const v = (st.drafts['r_' + id] || '').trim();
      if (!gv && words(v) < 8) return toast('Phản hồi cần có lí do: “Mình đồng ý / chưa đồng ý vì…” (ít nhất 8 từ)', 'alert');
      if (!v) return;
      if (await send({ topic: T.id, kind: 'text', text: v, parent: id })) { delete st.drafts['r_' + id]; st.replyTo = null; toast('Đã gửi phản hồi', 'check'); render(); }
    }));
    $$('[data-del]', el).forEach(b => (b.onclick = () => confirmInline(b, 'Xoá?', () => {
      const c = D.cls(); const id = b.dataset.del; D.act.talkDel(id);
      if (gv) talkOf(c, T.id).filter(t => t.parent === id).forEach(t => D.act.talkDel(t.id)); // GV xoá cả phản hồi bên dưới
    })));
    $$('[data-pin]', el).forEach(b => (b.onclick = () => { const t = (D.cls().talk || []).find(x => x.id === b.dataset.pin); if (t) D.act.talkSet(t.id, { pin: !t.pin }); }));
    $$('[data-hide]', el).forEach(b => (b.onclick = () => { const t = (D.cls().talk || []).find(x => x.id === b.dataset.hide); if (t) { D.act.talkSet(t.id, { hidden: !t.hidden }); toast(t.hidden ? 'Đã hiện lại' : 'Đã ẩn với học sinh', 'eye'); } }));
  }

  render();
  const un = D.subscribe(why => { if (['talk', 'note', 'module', 'class', 'switch'].includes(why.type)) { const a = document.activeElement; const k = a?.dataset?.draft; const pos = a?.selectionStart; render(); if (k) { const n = $(`[data-draft="${k}"]`, el); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* */ } } } } });
  return () => un();
}
