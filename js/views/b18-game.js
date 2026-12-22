// Bài 18 · Trò chơi “Phá án 4 hồ sơ”: ôn quy luật địa đới – phi địa đới theo 4 hồ sơ của video khởi động, có tính điểm và bảng xếp hạng lớp
import * as D from '../core/data.js?v=20261223b';
import { $, $$, esc, toast } from '../core/util.js?v=20261223b';
import { ic } from '../core/icons.js?v=20261223b';
import { B18, CASES, SUSPECTS, QCOUNT, QTIME, MAXSCORE, rankOf } from '../core/b18.js?v=20261223b';

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
export const nameOf = (id, fallback) => { const n = D.userName(id); return n && n !== 'Không rõ' ? n : fallback || 'Học sinh'; };
const sus = k => `<span class="b18-sus-tag" style="--c:${SUSPECTS[k].color}">${SUSPECTS[k].emoji} ${esc(SUSPECTS[k].name)}</span>`;

// bảng xếp hạng của lớp (điểm cao nhất mỗi HS)
export function board(c, me, n = 10) {
  const L = (c.games || []).filter(g => g.best > 0).sort((a, b) => b.best - a.best || (a.bestAt || 0) - (b.bestAt || 0));
  if (!L.length) return `<div class="muted" style="font-size:13px">Chưa có ai phá án. Em hãy là thám tử đầu tiên!</div>`;
  return `<ol class="b18-lb">${L.slice(0, n).map((g, i) => `<li class="${g.uid === me ? 'me' : ''}"><span class="no">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span><b>${esc(nameOf(g.uid, g.name))}</b><span class="mono">${g.best}</span></li>`).join('')}</ol>`;
}

export function mountGame(el, { preview = false } = {}) {
  const u = D.me(); const hs = u.role === 'hs' && !preview;
  let timer = 0; let S = null;
  const stop = () => { clearInterval(timer); timer = 0; };
  const mine = () => (D.cls().games || []).find(g => g.uid === u.uid);

  function intro() {
    stop(); const g = mine(); const c = D.cls();
    el.innerHTML = `<div class="b18-game">
      <div class="b18-hero"><div><span class="eyebrow" style="color:#f5b700">Bản tin Địa cầu 24h · Bài 18</span><h2>Phá án 4 hồ sơ</h2>
        <p>Bốn hiện tượng kì lạ trong video khởi động đang chờ em phá án. Mỗi hồ sơ có các manh mối (câu hỏi) và một câu <b>kết luận thủ phạm</b>. Trả lời đúng và nhanh để ghi thật nhiều điểm!</p></div>
        <div class="b18-sus-row">${Object.keys(SUSPECTS).map(k => `<div class="b18-sus" style="--c:${SUSPECTS[k].color}"><span>${SUSPECTS[k].emoji}</span><b>${esc(SUSPECTS[k].name)}</b><small>Thẻ nghi phạm</small></div>`).join('')}</div></div>
      <div class="b18-cols"><div class="stack">
        <div class="b18-files">${CASES.map(cs => `<div class="b18-file"><span class="ico">${cs.icon}</span><div><small>Hồ sơ ${cs.no}</small><b>${esc(cs.title)}</b><span>${esc(cs.place)}</span></div>${g?.cases?.[cs.id] != null ? `<span class="mono b18-best" data-tip="Điểm cao nhất của em ở hồ sơ này">${g.cases[cs.id]}</span>` : ''}</div>`).join('')}</div>
        <div class="note">${ic('info')}<div><b>Cách tính điểm.</b> Mỗi manh mối đúng +100, câu kết luận thủ phạm +200. Trả lời nhanh được thưởng tới +50 (mỗi câu có ${QTIME} giây). Đúng liên tiếp được thưởng thêm +10 mỗi câu (tối đa +50). Tổng ${QCOUNT} câu, tối đa ${MAXSCORE.toLocaleString('vi-VN')} điểm.${hs ? ' Điểm cao nhất của em được lưu vào bảng xếp hạng lớp.' : ' Thầy/cô đang chơi thử: điểm không được lưu.'}</div></div>
        <div class="row"><button class="btn pri lg" id="b18go">${ic('play')} ${g?.plays ? 'Phá án lại' : 'Bắt đầu phá án'}</button>${g?.best ? `<span class="muted">Điểm cao nhất của em: <b class="num">${g.best}</b> · đã chơi ${g.plays} lần</span>` : ''}</div>
      </div>
      <div class="card flat"><div class="card-h"><h2>${ic('flame')} Bảng xếp hạng lớp</h2></div>${board(c, u.uid)}</div></div></div>`;
    $('#b18go', el).onclick = start;
  }

  function start() {
    S = { ci: 0, qi: 0, score: 0, streak: 0, best: 0, perCase: {}, ok: 0, wrong: [], t0: Date.now() };
    if (hs) D.act.logEvent({ m: B18, type: 'activity_open', payload: { kind: 'game' } });
    story();
  }

  function head() {
    const done = CASES.slice(0, S.ci).reduce((n, c) => n + c.qs.length, 0) + S.qi;
    return `<div class="b18-bar"><span class="pill p-open plain">Hồ sơ ${CASES[S.ci].no}/4</span><span class="mono">Câu ${Math.min(done + 1, QCOUNT)}/${QCOUNT}</span><span class="sp"></span>${S.streak >= 2 ? `<span class="b18-streak">🔥 ${S.streak} câu liên tiếp</span>` : ''}<span class="b18-score">${ic('spark')} <b class="mono" id="b18sc">${S.score}</b></span></div>
      <div class="prog" style="margin:8px 0 14px"><i style="width:${done / QCOUNT * 100}%"></i></div>`;
  }

  function story() {
    stop(); const cs = CASES[S.ci];
    el.innerHTML = `<div class="b18-game">${head()}<div class="b18-case"><div class="b18-case-h"><span class="ico">${cs.icon}</span><div><small>HỒ SƠ ${cs.no} · TIN NÓNG</small><h2>${esc(cs.title)}</h2><span>${esc(cs.place)}</span></div></div>
      <p class="b18-story">${esc(cs.story)}</p><div class="row"><span class="sp"></span><button class="btn pri" id="b18go">${ic('search')} Mở manh mối</button></div></div></div>`;
    $('#b18go', el).onclick = () => { S.qi = 0; ask(); };
  }

  function ask() {
    stop(); const cs = CASES[S.ci]; const q = cs.qs[S.qi]; const t0 = Date.now(); let picked = [];
    const order = q.t === 'mc' ? shuffle(q.a.map((_, i) => i)) : [];
    el.innerHTML = `<div class="b18-game">${head()}<div class="b18-case">
      <div class="row between"><span class="eyebrow">${q.t === 'sus' ? '⚖️ Kết luận hồ sơ · ×2 điểm' : `Manh mối ${S.qi + 1}`} · ${esc(cs.title)}</span><span class="b18-clock mono" id="b18clk">${QTIME}</span></div>
      <div class="b18-time"><i id="b18tm"></i></div>
      <div class="q-stem" style="font-weight:600;margin:12px 0">${esc(q.q)}</div>
      ${q.t === 'mc' ? `<div class="opts">${order.map((k, j) => `<button type="button" class="opt" data-k="${k}"><span class="l">${'ABCD'[j]}</span><span>${esc(q.a[k])}</span></button>`).join('')}</div>` : ''}
      ${q.t === 'tf' ? `<div class="b18-tf"><button type="button" class="opt" data-k="1"><span class="l">Đ</span><span>Đúng</span></button><button type="button" class="opt" data-k="0"><span class="l">S</span><span>Sai</span></button></div>` : ''}
      ${q.t === 'sus' ? `<div class="b18-sus-row pick">${Object.keys(SUSPECTS).map(k => `<button type="button" class="b18-sus" data-s="${k}" style="--c:${SUSPECTS[k].color}" aria-pressed="false"><span>${SUSPECTS[k].emoji}</span><b>${esc(SUSPECTS[k].name)}</b></button>`).join('')}</div>
        <div class="row" style="margin-top:12px"><span class="muted" style="font-size:12.5px">Bấm để chọn hoặc bỏ chọn thẻ. Có thể có nhiều hơn một thủ phạm!</span><span class="sp"></span><button class="btn pri" id="b18lock" disabled>${ic('check')} Chốt thủ phạm</button></div>` : ''}
      <div id="b18fb"></div></div></div>`;
    const tm = $('#b18tm', el), clk = $('#b18clk', el);
    timer = setInterval(() => {
      const left = Math.max(0, QTIME - (Date.now() - t0) / 1000);
      tm.style.width = (left / QTIME * 100) + '%'; tm.classList.toggle('low', left < 6); clk.textContent = Math.ceil(left);
      if (left <= 0) answer(null);
    }, 200);
    let doneQ = false;
    const answer = choice => {
      if (doneQ) return; doneQ = true; stop();
      const left = Math.max(0, QTIME - (Date.now() - t0) / 1000);
      let ok = false, half = false;
      if (q.t === 'mc') ok = choice === q.k;
      if (q.t === 'tf') ok = choice === q.k;
      if (q.t === 'sus') { ok = choice != null && sameSet(choice, q.k); half = !ok && choice != null && q.k.every(x => choice.includes(x)); }
      const base = q.t === 'sus' ? 200 : 100;
      let gain = 0;
      if (ok) { S.streak++; gain = base + Math.round(left / QTIME * 50) + Math.min(50, (S.streak - 1) * 10); S.ok++; }
      else { S.streak = 0; if (half) gain = base / 2; S.wrong.push({ cs: CASES[S.ci].title, q: q.q, x: q.x }); }
      S.score += gain; S.perCase[cs.id] = (S.perCase[cs.id] || 0) + gain;
      // tô màu đáp án
      if (q.t === 'mc') $$('.opt', el).forEach(b => { b.disabled = true; if (+b.dataset.k === q.k) b.classList.add('ok'); else if (+b.dataset.k === choice) b.classList.add('no'); });
      if (q.t === 'tf') $$('.opt', el).forEach(b => { b.disabled = true; const v = b.dataset.k === '1'; if (v === q.k) b.classList.add('ok'); else if (v === choice) b.classList.add('no'); });
      if (q.t === 'sus') { $$('[data-s]', el).forEach(b => { b.disabled = true; b.classList.toggle('ok', q.k.includes(b.dataset.s)); b.classList.toggle('no', !q.k.includes(b.dataset.s) && picked.includes(b.dataset.s)); }); $('#b18lock', el).disabled = true; }
      $('#b18sc', el).textContent = S.score;
      const last = S.qi === cs.qs.length - 1;
      $('#b18fb', el).innerHTML = `<div class="explain"><b style="color:${ok ? 'var(--good)' : half ? 'var(--warn)' : 'var(--bad)'}">${ok ? `Chính xác! +${gain} điểm` : half ? `Gần đúng: em chọn thừa thẻ. +${gain} điểm` : choice == null ? 'Hết giờ!' : 'Chưa đúng.'}</b> ${esc(q.x)}</div>
        <div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn pri" id="b18next">${last ? 'Kết luận hồ sơ' : 'Manh mối tiếp'} ${ic('arrowR')}</button></div>`;
      $('#b18next', el).onclick = () => { if (last) caseEnd(); else { S.qi++; ask(); } };
      $('#b18next', el).focus();
    };
    $$('.opt', el).forEach(b => (b.onclick = () => answer(q.t === 'tf' ? b.dataset.k === '1' : +b.dataset.k)));
    $$('[data-s]', el).forEach(b => (b.onclick = () => { const k = b.dataset.s; picked = picked.includes(k) ? picked.filter(x => x !== k) : [...picked, k]; b.classList.toggle('on', picked.includes(k)); b.setAttribute('aria-pressed', picked.includes(k)); $('#b18lock', el).disabled = !picked.length; }));
    $('#b18lock', el)?.addEventListener('click', () => answer(picked.slice()));
  }

  function caseEnd() {
    stop(); const cs = CASES[S.ci]; const last = S.ci === CASES.length - 1;
    el.innerHTML = `<div class="b18-game">${head()}<div class="b18-case solved"><div class="b18-stamp">ĐÃ PHÁ ÁN</div>
      <div class="b18-case-h"><span class="ico">${cs.icon}</span><div><small>HỒ SƠ ${cs.no} · KẾT LUẬN</small><h2>${esc(cs.title)}</h2><span>${esc(cs.law)}</span></div></div>
      <div class="row" style="gap:6px;margin:4px 0 10px">${cs.qs.find(q => q.t === 'sus').k.map(sus).join('')}</div>
      <p class="b18-story">${esc(cs.verdict)}</p>
      <div class="row"><span class="muted">Điểm hồ sơ này: <b class="num">${S.perCase[cs.id] || 0}</b></span><span class="sp"></span><button class="btn pri" id="b18go">${last ? `${ic('flame')} Xem kết quả` : `Hồ sơ tiếp theo ${ic('arrowR')}`}</button></div></div></div>`;
    $('#b18go', el).onclick = () => { if (last) finish(); else { S.ci++; S.qi = 0; story(); } };
  }

  function finish() {
    stop(); const p = S.score / MAXSCORE; const [rk, em] = rankOf(p); const prev = mine();
    const newBest = !prev?.best || S.score > prev.best;
    if (hs) {
      const cases = { ...(prev?.cases || {}) }; Object.entries(S.perCase).forEach(([k, v]) => { cases[k] = Math.max(cases[k] || 0, v); });
      D.act.gameSave({ best: Math.max(prev?.best || 0, S.score), ...(newBest ? { bestAt: Date.now() } : {}), last: S.score, lastAt: Date.now(), plays: (prev?.plays || 0) + 1, ok: S.ok, cases });
      D.act.logEvent({ m: B18, type: 'activity_done', payload: { kind: 'game', score: S.score, ok: S.ok, of: QCOUNT, ms: Date.now() - S.t0 } });
    }
    el.innerHTML = `<div class="b18-game"><div class="b18-end">
      <div class="b18-medal">${em}</div><span class="eyebrow">Kết quả phá án</span><h2>${esc(rk)}</h2>
      <div class="b18-total mono">${S.score.toLocaleString('vi-VN')}<small>/ ${MAXSCORE.toLocaleString('vi-VN')} điểm</small></div>
      <p class="muted">Đúng ${S.ok}/${QCOUNT} câu${hs ? (newBest ? ' · 🎉 Kỉ lục mới của em, đã lưu vào bảng xếp hạng!' : ` · Điểm cao nhất của em vẫn là ${prev.best}`) : ' · Chơi thử: điểm không được lưu'}</p>
      <div class="row" style="justify-content:center"><button class="btn pri" id="b18again">${ic('repeat')} Chơi lại</button><button class="btn" id="b18home">${ic('flame')} Bảng xếp hạng</button></div></div>
      ${S.wrong.length ? `<div class="card flat" style="margin-top:14px"><div class="card-h"><h2>Manh mối cần xem lại (${S.wrong.length})</h2></div><div class="stack">${S.wrong.map(w => `<div class="b18-wrong"><small>${esc(w.cs)}</small><b>${esc(w.q)}</b><span>${esc(w.x)}</span></div>`).join('')}</div></div>` : ''}</div>`;
    $('#b18again', el).onclick = start; $('#b18home', el).onclick = intro;
    if (hs && newBest && p >= .7) toast(`${rk}! ${S.score} điểm`, 'flame');
  }

  intro();
  // dữ liệu bảng xếp hạng thay đổi: chỉ vẽ lại khi đang ở màn hình giới thiệu
  const un = D.subscribe(why => { if (why.type === 'game' && !S && el.isConnected) intro(); });
  return () => { stop(); un(); };
}
