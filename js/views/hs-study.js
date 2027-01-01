// HS · Học module: mô hình 3D + luyện tập theo mục tiêu (ghi dấu vết để phân tích)
import * as D from '../core/data.js?v=20270102b';
import { $, $$, esc, toast } from '../core/util.js?v=20270102b';
import { ic } from '../core/icons.js?v=20270102b';
import { allQ, MOD, ERR, OBJ, matOf, deckOf, EXT_LINK, phieuOf } from '../core/qbank.js?v=20270102b';
import { moduleProgress } from '../core/insight.js?v=20270102b';
import { statePill, objChip, L, stemHTML } from './parts.js?v=20270102b';

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// học liệu lớp 11 tích hợp ngay trong module: HS vừa xem bài giảng vừa làm bài tập biểu đồ / Atlas / mô phỏng / bản đồ kể chuyện
const ACTS = m => { const L = m.links || {}; return [L.ex?.length && ['lab', `Luyện vẽ biểu đồ (${L.ex.length})`, 'chart'], L.atlas && ['atlas', 'Atlas số', 'globe'], L.sim && ['sim', 'Mô phỏng ra quyết định', 'target'], L.story && ['story', 'Bản đồ kể chuyện', 'map']].filter(Boolean); };
// Bài 18: thêm trò chơi “Phá án 4 hồ sơ” và mục Thảo luận ngay trong module
const XT = code => code === 'DL10.B18' ? [['b18game', 'Trò chơi: Phá án 4 hồ sơ', 'flame'], ['b18talk', 'Thảo luận', 'comment']] : [];
const TD = m => (m.tdecks || []).map(([id, lb]) => [`td:${id}`, `Bài giảng của thầy · ${lb.split(' – ')[0]}`, 'slides', lb]);
function tabs(m, mat, code) {
  const A = ACTS(m), T = TD(m), X = XT(code), D2 = deckOf(m); if (!A.length && !T.length && !X.length && !D2) return '';
  return `<div class="seg mod-tabs" role="tablist" style="margin-bottom:10px;flex-wrap:wrap">${mat ? `<button class="on" data-act-tab="mat" role="tab">${ic(mat.kind === 'deck' ? 'slides' : 'cube')} ${mat.kind === 'deck' ? (T.length ? 'Bài giảng AIDA' : 'Bài giảng') : 'Mô hình 3D'}</button>` : ''}${D2 ? `<button data-act-tab="sl" role="tab">${ic('slides')} Slide bài giảng</button>` : ''}${EXT_LINK[code]?.hs ? `<button data-act-tab="ext" role="tab">${ic('globe')} ${EXT_LINK[code].name}</button>` : ''}${T.map(([k, t, i, lb]) => `<button data-act-tab="${k}" role="tab" title="${esc(lb)}">${ic(i)} ${esc(t)}</button>`).join('')}${A.map(([k, t, i], n) => `<button data-act-tab="${k}" role="tab" class="${!mat && n === 0 ? 'on' : ''}">${ic(i)} ${t}</button>`).join('')}${X.map(([k, t, i]) => `<button data-act-tab="${k}" role="tab" class="b18-tab">${ic(i)} ${t}</button>`).join('')}</div>`;
}
const hsgBtn = m => m.links?.hsg ? `<div class="row" style="gap:8px;margin:6px 2px 0"><span class="muted" style="font-size:12.5px">Ôn sâu hơn:</span><button class="btn sm" data-go="on-thi-hsg" data-p='${JSON.stringify({ g: 11, u: m.links.hsg })}'>${ic('flame')} Ôn thi HSG phần này</button></div>` : '';
export default {
  title: p => p.o ? 'Luyện tập cải thiện' : (MOD[p.code] ? `${MOD[p.code].bai}: ${MOD[p.code].title}` : 'Học module'),
  onData: (why, local, p) => why.type === 'module' && why.code === p.code && why.state === 'locked',
  render(el, ctx, p) {
    const c = D.cls(); const u = D.me();
    const code = p.code || allQ(c).find(q => q.o === p.o)?.m; const m = MOD[code];
    if (!m) { ctx.go('hs-lo-trinh'); return; }
    const st = c.modules[code]?.state || 'locked';
    if (st === 'locked' && !p.o) { el.innerHTML = `<div class="empty">${ic('lock')}<b>Module đang khoá</b><span>Thầy/cô sẽ mở module này theo lịch học.</span><a class="btn" href="#hs-lo-trinh">Về lộ trình</a></div>`; return; }
    const pool = allQ(c).filter(q => q.t === 'mc' && (p.o ? q.o === p.o : q.m === code)); const mat = matOf(m), sl = deckOf(m);
    el.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn ghost sm" id="back">${ic('arrowL')} ${p.o ? 'Việc cần làm' : 'Lộ trình'}</button>${statePill(st)}<span class="mono muted" style="font-size:12px">${code}</span>
      ${p.o ? `${objChip(p.o)}<span class="muted" style="font-size:12.5px">${esc((OBJ[p.o] || '').slice(0, 90))}…</span>` : ''}<span class="sp"></span>${phieuOf(m) ? `<a class="btn sm" href="${phieuOf(m)[0]}" target="_blank" rel="noopener" download="Phieu-hoc-tap-${m.deck}.pdf">${ic('download')} Tải phiếu học tập</a>` : ''}${mat ? `<a class="btn sm" id="fullLink" href="${mat.url}" target="_blank" rel="noopener">${ic('arrowR')} Mở ${mat.name} toàn màn hình</a>` : ''}</div>
      <div class="study${pool.length ? '' : ' solo'}"><div style="min-width:0">${tabs(m, mat, code)}<div id="actPane" hidden></div>${sl ? `<div class="mod-pick" id="pick"><p>Em muốn bắt đầu với phần nào? Đổi qua lại lúc nào cũng được bằng các nút phía trên.</p><div><button type="button" data-pick="mat"><img src="deck/img/lab10/${m.lab}-1.webp" alt="" loading="lazy"><span><b>${ic('cube')} Mô hình 3D</b><i>Tự xoay, phóng to, làm nhiệm vụ khám phá</i></span></button><button type="button" data-pick="sl"><img src="deck/img/cover10/${m.lab}.webp" alt="" loading="lazy"><span><b>${ic('slides')} Slide bài giảng</b><i>Học đủ kiến thức SGK, trò chơi, ghi bài</i></span></button>${EXT_LINK[code]?.hs ? `<button type="button" data-pick="ext"><img src="${EXT_LINK[code].img}" alt="" loading="lazy"><span><b>${ic('globe')} ${EXT_LINK[code].name}</b><i>${EXT_LINK[code].desc}</i></span></button>` : ''}</div></div>` : ''}<div id="matPane"${sl ? ' hidden' : ''}>${mat ? `<iframe id="lab" title="${esc(mat.name)} ${esc(m.title)}" ${sl ? '' : `src="${mat.url}"`} allow="fullscreen; camera"></iframe>
        <p class="muted" style="font-size:12.5px;margin:8px 2px">${mat.kind === 'deck' ? 'Các trang em đã xem và câu trả lời nhanh' : 'Các bước em khám phá và câu trả lời'} được ghi lại để gợi ý cách học phù hợp với em.</p>` : ACTS(m).length ? '' : `<div class="empty">${ic('book')}<b>${m.soon ? 'Nội dung module đang được cập nhật' : 'Bài này chưa có học liệu số'}</b><span>Em học theo SGK và hướng dẫn của thầy/cô trên lớp.</span></div>`}</div>${hsgBtn(m)}</div>
        ${pool.length || p.o ? '<div class="card qpanel" id="quiz"></div>' : ''}</div>`;
    $('#back').onclick = () => ctx.go(p.o ? 'hs-viec-can-lam' : 'hs-lo-trinh');
    $$('[data-go]', el).forEach(b => (b.onclick = () => ctx.go(b.dataset.go, JSON.parse(b.dataset.p))));
    // chuyển giữa bài giảng và các hoạt động học liệu (giữ nguyên trạng thái bài giảng trong khung)
    let xClean = null;
    const showAct = async k => {
      $$('[data-act-tab]', el).forEach(b => b.classList.toggle('on', b.dataset.actTab === k));
      const mp = $('#matPane', el), ap = $('#actPane', el); if (!ap) return; $('#pick', el)?.remove();
      xClean?.(); xClean = null;
      el.querySelector('.study')?.classList.toggle('b18-wide', k.startsWith('b18') || k === 'ext'); // trò chơi, thảo luận, hành trình 3D: dùng cả chiều ngang
      if (k.startsWith('b18')) {
        mp.hidden = true; ap.hidden = false; const vq = new URL(import.meta.url).search || '';
        if (k === 'b18game') { const { mountGame } = await import('./b18-game.js' + vq); xClean = mountGame(ap); }
        else { const { mountTalk } = await import('./b18-talk.js' + vq); xClean = mountTalk(ap); D.act.logEvent({ m: code, type: 'activity_open', payload: { kind: 'talk' } }); }
        return;
      }
      if (k === 'mat' || k === 'sl' || k === 'ext' || k.startsWith('td:')) {
        mp.hidden = false; ap.hidden = true; const fr = $('#lab', el); const url = k === 'mat' ? mat.url : k === 'sl' ? sl.url : k === 'ext' ? EXT_LINK[code].url : `deck.html?embed=1&d=${k.slice(3)}#${k.slice(3)}`;
        if (fr && fr.getAttribute('src') !== url) fr.setAttribute('src', url);
        const fl = $('#fullLink', el); if (fl) fl.href = url.replace('embed=1&', '').replace('?embed=1', '');
        if (fl) fl.innerHTML = `${ic('arrowR')} Mở ${k === 'mat' ? mat.name : k === 'sl' ? sl.name : k === 'ext' ? 'hành trình' : 'bài giảng'} toàn màn hình`;
        if (k === 'sl') D.act.logEvent({ m: code, type: 'activity_open', payload: { kind: 'deck' } });
        else if (k === 'ext') D.act.logEvent({ m: code, type: 'activity_open', payload: { kind: 'diadoi' } });
        else if (k !== 'mat') D.act.logEvent({ m: code, type: 'activity_open', payload: { kind: 'teacher_deck', deck: k.slice(3) } });
        return;
      }
      mp.hidden = true; ap.hidden = false; ap.innerHTML = `<div class="empty">${ic('book')}<b>Đang mở học liệu…</b></div>`;
      const L = m.links; const P = { embed: true, t: k, only: L.ex || [], e: L.ex?.[0], r: L.atlas && L.atlas !== 'inc' ? L.atlas : null,
        onDone: (ex, score) => D.act.logEvent({ m: code, type: 'activity_done', payload: { kind: 'chart', ex, score } }) };
      D.act.logEvent({ m: code, type: 'activity_open', payload: { kind: k } });
      const V = (await import('./hl11.js' + (new URL(import.meta.url).search || ''))).default;
      await V.render(ap, { params: P, go: (r, p) => ctx.go(r, p) }, P);
    };
    $$('[data-act-tab]', el).forEach(b => (b.onclick = () => showAct(b.dataset.actTab)));
    $$('[data-pick]', el).forEach(b => (b.onclick = () => showAct(b.dataset.pick)));
    if (sl) $$('[data-act-tab]', el).forEach(b => b.classList.remove('on'));
    if (!mat && ACTS(m).length) showAct(ACTS(m)[0][0]);
    D.act.logEvent({ m: code, type: 'module_open', payload: { from: p.o ? 'remedy' : 'path' } });
    const onMsg = e => { const d = e.data; if (!d || d.source !== 'aida-lab') return; D.act.logEvent({ m: d.module || code, type: d.type, payload: d.payload || {}, ts: d.ts || Date.now() }); };
    addEventListener('message', onMsg);
    if ($('#quiz')) quiz($('#quiz'), pool, { title: p.o ? 'Luyện tập cải thiện' : 'Luyện tập', code, remedy: !!p.o, onStep: s => { if (sl && !($('#lab')?.getAttribute('src') || '').startsWith('lab')) showAct('mat'); $('#lab')?.contentWindow?.postMessage({ aida: 'goStep', step: s }, '*'); } });
    if (p.tab && XT(code).some(x => x[0] === p.tab)) showAct(p.tab);
    return () => { removeEventListener('message', onMsg); xClean?.(); };
  },
};

function quiz(box, qs, opt) {
  const c = D.cls(); const u = D.me(); const pick = () => { if (opt.remedy || qs.length <= 12) return shuffle(qs); const okS = new Set(c.attempts.filter(a => a.s === u.uid && a.correct).map(a => a.q)); return [...shuffle(qs.filter(q => !okS.has(q.id))), ...shuffle(qs.filter(q => okS.has(q.id)))].slice(0, 10); }; let order = pick(); let i = 0; const res = []; let t0 = Date.now(); // bài nhiều câu: mỗi lượt 10 câu, ưu tiên câu chưa làm đúng
  if (!qs.length) { box.innerHTML = `<div class="empty">${ic('test')}<b>Chưa có câu luyện tập</b></div>`; return; }
  const draw = () => {
    if (i >= order.length) {
      const ok = res.filter(Boolean).length; const pr = moduleProgress(c, u.uid, opt.code);
      box.innerHTML = `<div class="stack" style="gap:12px"><span class="eyebrow">${esc(opt.title)}</span><h2 style="font-size:20px">Em đúng ${ok}/${order.length} câu ngay lần đầu</h2>
        <div><div class="row between" style="font-size:13px"><span>Tiến độ module</span><b class="num">${Math.round(pr.pct * 100)}%</b></div><div class="prog lg" style="margin-top:6px"><i style="width:${pr.pct * 100}%"></i></div></div>
        ${ok < order.length ? `<button class="btn pri" id="redo">${ic('repeat')} Làm lại các câu sai</button>` : `<div class="note">${ic('check')}<div>Tuyệt vời! ${opt.remedy ? 'Nhiệm vụ cải thiện sẽ được đánh dấu hoàn thành.' : 'Hãy chuyển sang module tiếp theo hoặc ôn lại sau 1–2 ngày.'}</div></div>`}
        <button class="btn" id="again">${ic('shuffle')} ${qs.length > 12 ? 'Luyện lượt mới (10 câu)' : 'Luyện lại từ đầu'}</button></div>`;
      $('#redo', box)?.addEventListener('click', () => { order = order.filter((_, k) => !res[k]); res.length = 0; i = 0; draw(); });
      $('#again', box).onclick = () => { order = pick(); res.length = 0; i = 0; draw(); };
      return;
    }
    const q = order[i]; const idx = shuffle([0, 1, 2, 3]); t0 = Date.now();
    const tries = c.attempts.filter(a => a.s === u.uid && a.q === q.id).length;
    box.innerHTML = `<div class="row between"><span class="eyebrow">${esc(opt.title)}</span><span class="mono muted" style="font-size:12px">${i + 1}/${order.length}</span></div>
      <div class="prog" style="margin:8px 0 12px"><i style="width:${i / order.length * 100}%"></i></div>
      <div class="row" style="margin-bottom:8px">${objChip(q.o)}</div>${stemHTML(q)}
      <div class="opts">${idx.map((k, j) => `<button type="button" class="opt" data-k="${k}"><span class="l">${L[j]}</span><span>${esc(q.a[k])}</span></button>`).join('')}</div><div id="fb"></div>`;
    box.querySelectorAll('.opt').forEach(b => (b.onclick = () => {
      const k = +b.dataset.k; const ok = k === q.k; const ms = Date.now() - t0;
      D.act.addAttempt({ m: q.m, q: q.id, o: q.o, choice: k, correct: ok, err: ok ? null : q.e?.[k], ms, tryNo: tries + 1, ctx: opt.remedy ? 'remedy' : 'module' });
      res[i] = res[i] ?? ok;
      box.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.k) x.classList.add('ok'); }); if (!ok) b.classList.add('no');
      const er = !ok && q.e?.[k] && ERR[q.e[k]];
      $('#fb', box).innerHTML = `<div class="explain"><b style="color:${ok ? 'var(--good)' : 'var(--bad)'}">${ok ? 'Chính xác!' : 'Chưa đúng.'}</b> ${esc(q.x || '')}${er ? `<div class="muted" style="margin-top:6px">Lỗi thường gặp <span class="mono">${q.e[k]}</span>: ${esc(er[0])}.</div>` : ''}</div>
        <div class="row" style="margin-top:10px">${!ok && q.s ? `<button class="btn" id="see">${ic('eye')} Xem lại bước ${q.s} trên mô hình</button>` : ''}<span class="sp"></span><button class="btn pri" id="next">${i === order.length - 1 ? 'Xem kết quả' : 'Câu tiếp'} ${ic('arrowR')}</button></div>`;
      $('#see', box)?.addEventListener('click', () => { opt.onStep(q.s); D.act.logEvent({ m: q.m, type: 'review_from_quiz', payload: { step: q.s, q: q.id } }); toast('Đã chuyển mô hình đến bước ' + q.s, 'eye'); });
      $('#next', box).onclick = () => { i++; draw(); };
    }));
  };
  draw();
}
