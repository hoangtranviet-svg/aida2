// Học liệu Địa lí 11 (Kết nối tri thức): Phòng số liệu (vẽ & phân tích biểu đồ từ bảng số liệu SGK), Atlas số,
// Mô phỏng ra quyết định (Đông Nam Á) và Bản đồ kể chuyện (dầu khí Tây Nam Á). Số liệu lấy đúng từ SGK Địa lí 11.
import * as D from '../core/data.js?v=20261214a';
import { $, $$, esc, toast, store, modal, rel } from '../core/util.js?v=20261214a';
import { ic } from '../core/icons.js?v=20261214a';

const V = new URL(import.meta.url).searchParams.get('v') || '';
let DATA = null;
const load = () => (DATA ||= fetch(`hl11/data.json?v=${V}`).then(r => { if (!r.ok) throw new Error('Không tải được học liệu'); return r.json(); }));
// Bộ bài tập "Biểu đồ K9 + K12 ôn tập" – cùng khuôn với Phòng số liệu (số liệu Việt Nam, SGK Lịch sử và Địa lí 9, Niên giám thống kê)
let BDD = null;
const loadBd = () => (BDD ||= fetch(`onthi/bieudo/lab.json?v=${V}`).then(r => { if (!r.ok) throw new Error('Không tải được bài tập biểu đồ'); return r.json(); }));
const TABS0 = [['lab', 'Phòng số liệu', 'chart'], ['atlas', 'Atlas số', 'globe'], ['sim', 'Mô phỏng ra quyết định', 'target'], ['story', 'Bản đồ kể chuyện', 'map'], ['bd', 'Biểu đồ K9 + K12 ôn tập', 'chart']];
let TABS = TABS0;
const TIP = {
  cot: 'Biểu đồ cột dùng để so sánh <b>quy mô, độ lớn</b> giữa các đối tượng hoặc qua một số năm.',
  cotchong: 'Biểu đồ cột chồng thể hiện <b>tổng và các thành phần</b> cấu thành tổng, hoặc <b>cơ cấu</b> (cột 100%) khi có <b>nhiều đối tượng</b>.',
  duong: 'Biểu đồ đường thể hiện <b>tốc độ tăng trưởng</b>, sự thay đổi liên tục qua <b>nhiều năm</b>.',
  tron: 'Biểu đồ tròn thể hiện <b>cơ cấu</b> ở <b>1 – 3 thời điểm</b>, ít đối tượng.',
  mien: 'Biểu đồ miền thể hiện <b>sự chuyển dịch cơ cấu</b> qua <b>nhiều năm</b> (từ 4 năm trở lên).',
  kethop: 'Biểu đồ kết hợp thể hiện <b>hai chỉ tiêu khác đơn vị</b> có liên quan, theo thời gian.',
};
const SELF = { full: ['Đủ ý', 'p-good', 1], part: ['Thiếu ý', 'p-warn', .6], miss: ['Chưa đúng', 'p-bad', .3] };
const W8 = { choose: 2, proc: 2, draw: 3, fin: 1, cm: 2 };
const MIN = 60;
const num = s => { if (s == null) return NaN; const t = String(s).trim().replace(/\s/g, '').replace(',', '.'); return t === '' ? NaN : +t; };
const fmt = (v, dp = 1) => { const s = Math.abs(v).toFixed(dp).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (v < 0 ? '-' : '') + s.join(','); };
const dec = v => typeof v === 'number' ? (String(v).split('.')[1] || '').length : 0;
const cell = (v, dp) => typeof v === 'number' ? fmt(v, dp ?? dec(v)) : esc(v);

export function scoreOf(e, s) {
  if (!s) return null; let w = 0, p = 0;
  const add = (k, v) => { w += W8[k]; p += W8[k] * v; };
  add('choose', s.choose?.ok ? (s.choose.tries.length === 1 ? 1 : s.choose.tries.length === 2 ? .5 : 0) : 0);
  if (e.proc) add('proc', !s.proc?.done ? 0 : s.proc.rev ? .5 * (s.proc.r0 || 0) : Math.max(.4, 1 - .15 * ((s.proc.checks || 1) - 1)));
  const d = s.draw || {}; add('draw', !d.done ? 0 : d.rev ? .5 * (d.r0 || 0) : Math.max(.4, 1 - .12 * ((d.checks || 1) - 1)));
  add('fin', !d.done ? 0 : d.rev ? .5 * (d.f0 || 0) : 1);
  add('cm', s.cm?.t ? (SELF[s.cm.self]?.[2] ?? .6) : 0);
  return Math.round(p / w * 100) / 10;
}

export default {
  title: 'Học liệu',
  onData: (why, local) => (why.type === 'attempt' && !local) || why.type === 'switch',
  async render(el, ctx, params) {
    const u = D.me(); const c = D.cls(); const gv = u.role === 'gv';
    // embed: nhúng vào trang học module (hs-study) – chỉ các bài tập của module, không có khung trang
    const embed = !!params.embed; const ONLY = embed && params.only?.length ? params.only : null;
    // lớp 9, 12: chỉ có phần Biểu đồ K9 + K12 ôn tập; lớp 10, 11: đủ học liệu Địa lí 11 và phần biểu đồ
    const onlyBd = !gv && !embed && ![10, 11].includes(c?.grade); TABS = onlyBd ? TABS0.filter(t => t[0] === 'bd') : TABS0;
    el.innerHTML = `<div class="empty">${ic('book')}<b>Đang tải học liệu…</b></div>`;
    let data, bd, CH; try { [data, bd, CH] = await Promise.all([load(), embed ? null : loadBd(), import('./hl11-chart.js' + (V ? '?v=' + V : ''))]); } catch (e) { el.innerHTML = `<div class="empty">${ic('alert')}<b>${esc(e.message)}</b></div>`; return; }
    const KEY = 'aida2-hl11-' + u.uid;
    const S = store.get(KEY) || { ex: {}, sim: {}, story: {} }; S.ex ||= {}; S.sim ||= {}; S.story ||= {};
    // đồng bộ điểm từ máy chủ (khi HS đổi máy): chỉ lấy bản ghi mới hơn
    (c?.attempts || []).filter(a => a.kind === 'hl11' && a.s === u.uid && a.st).forEach(a => { const cur = a.ex === 'sim' ? S.sim : a.ex === 'story' ? S.story : S.ex[a.ex]; if (!cur || (cur.ts || 0) < a.ts) { if (a.ex === 'sim') S.sim = { ...a.st, ts: a.ts }; else if (a.ex === 'story') S.story = { ...a.st, ts: a.ts }; else S.ex[a.ex] = { ...a.st, ts: a.ts }; } });
    const save = () => store.set(KEY, S);
    const send = (ex, score, extra = {}) => { const st = ex === 'sim' ? S.sim : ex === 'story' ? S.story : S.ex[ex]; st.ts = Date.now(); save(); if (c && !gv) D.act.addAttempt({ kind: 'hl11', ex, score, st: JSON.parse(JSON.stringify(st)), ...extra }); };
    const HEXI = Object.fromEntries(data.ex.map(e => [e.id, e])); // bài tập Địa lí 11 (dùng cho Atlas số)
    let tab = TABS.some(t => t[0] === params.t) ? params.t : onlyBd ? 'bd' : 'lab';
    // LD: bộ bài tập đang mở – 'lab' (Phòng số liệu Địa lí 11) hoặc 'bd' (Biểu đồ K9 + K12 ôn tập); hai tab dùng chung một khuôn
    let LD = data, EXI = HEXI, EXL = data.ex, cur = null; const CUR = {};
    const useLab = t => { LD = t === 'bd' ? bd : data; EXI = Object.fromEntries(LD.ex.map(e => [e.id, e])); EXL = t === 'lab' && ONLY ? LD.ex.filter(e => ONLY.includes(e.id)) : LD.ex; cur = CUR[t] || (EXI[params.e] ? params.e : EXL[0].id); CUR[t] = cur; };
    const isLab = () => tab === 'lab' || tab === 'bd';
    useLab(tab === 'bd' ? 'bd' : 'lab');
    let showAns = gv;
    let region = params.r || null, layer = 'reg';
    let chartCtl = null;
    const go = p => Object.assign(ctx.params, p);

    const top0 = () => { if (!embed) scrollTo({ top: 0 }); else el.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    function head() {
      if (embed) return '';
      const done = LD.ex.filter(e => S.ex[e.id]?.cm?.t).length;
      return `<div class="card hsg-hero hl-hero"><div class="row" style="justify-content:space-between;gap:14px;flex-wrap:wrap"><div class="stack" style="gap:6px;min-width:0">
        <span class="eyebrow">Học liệu số${tab === 'bd' ? ' · Biểu đồ K9 + K12 ôn tập' : ' · Địa lí 11 (Kết nối tri thức)'}</span><h2 style="margin:0">${tab === 'bd' ? 'Rèn kĩ năng biểu đồ địa lí Việt Nam' : 'Học địa lí thế giới qua số liệu, bản đồ và tình huống'}</h2>
        <p class="muted" style="margin:0;font-size:13.5px">${tab === 'bd' ? `20 bài tập biểu đồ số liệu Việt Nam (SGK Lịch sử và Địa lí 9, Niên giám thống kê 2024) cho ôn thi HSG 9, vào lớp 10 và tốt nghiệp THPT: em tự chọn dạng, xử lí số liệu, kéo vẽ biểu đồ rồi viết nhận xét. ${gv ? 'Thầy cô xem được đáp án, biểu đồ mẫu và kết quả của từng học sinh.' : `Em đã hoàn thành <b>${done}</b>/${LD.ex.length} bài.`}` : `Số liệu lấy từ bảng, hình trong SGK Địa lí 11; một số bài mở rộng dùng nguồn ghi kèm dưới bảng. ${gv ? 'Thầy cô xem được đáp án, biểu đồ mẫu và kết quả của từng học sinh.' : `Em đã hoàn thành <b>${done}</b>/${LD.ex.length} bài luyện vẽ biểu đồ.`}`}</p></div>
        <button class="btn" data-act="skill">${ic('book')} Kĩ năng biểu đồ: chọn – vẽ – nhận xét</button></div>
        <div class="seg hl-tabs" role="tablist" style="margin-top:14px">${TABS.map(([k, t, i]) => `<button role="tab" data-tab="${k}" class="${tab === k ? 'on' : ''}" aria-selected="${tab === k}">${ic(i)} ${t}</button>`).join('')}</div></div>`;
    }

    // ================= PHÒNG SỐ LIỆU =================
    function labSide() {
      let last = -1;
      return `<nav class="hsg-side card" aria-label="Danh sách bài tập">${LD.ex.map(e => { const h = e.bai !== last ? `<div class="hsg-ch">${esc(LD.chap[e.bai])}</div>` : ''; last = e.bai;
        const s = S.ex[e.id]; const sc = s?.cm?.t ? scoreOf(e, s) : null; const nA = gv ? new Set((c?.attempts || []).filter(a => a.kind === 'hl11' && a.ex === e.id).map(a => a.s)).size : 0;
        return h + `<button class="hsg-u ${e.id === cur ? 'on' : ''}" data-ex="${e.id}"><span class="t">${esc(shortTask(e))}${e.sgk ? ' <span class="hl-sgk">SGK</span>' : ''}</span><span class="n">${gv ? (nA ? nA + ' HS' : '') : sc != null ? fmt(sc, 1) + 'đ' : s ? '…' : ''}</span></button>`; }).join('')}</nav>`;
    }
    const shortTask = e => e.chart.title.replace(/^Biểu đồ /, '').replace(/^\w/, m => m.toUpperCase());
    function table(t, cols) {
      const T = LD.tables[t]; const multi = T.rows.length && T.rows[0].length > 2; const DP = T.cols.map((_, i) => Math.max(0, ...T.rows.map(r => dec(r[i + 1]))));
      return `<div class="hl-tbl"><div class="hl-tbl-h">${esc(T.title.toUpperCase())}${T.unit ? ` <span class="muted">(Đơn vị: ${esc(T.unit)})</span>` : ''}</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th>${T.cols.map((h, i) => `<th class="${cols?.includes(i) ? 'use' : ''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${T.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td>${r.slice(1).map((v, i) => `<td class="num ${cols?.includes(i) ? 'use' : ''}">${cell(v, DP[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <div class="muted hl-src">(Nguồn: ${esc(T.src)})${T.page ? ` · SGK Địa lí 11, trang ${T.page}` : ''}${T.fig ? ' – ' + T.fig : ''}${multi ? '' : ''}</div></div>`;
    }
    function steps(e, s) {
      const L = [['choose', 'Chọn dạng biểu đồ'], ...(e.proc ? [['proc', 'Xử lí số liệu']] : []), ['draw', 'Vẽ & hoàn thiện'], ['cm', 'Nhận xét, giải thích']];
      const doneK = { choose: s.choose?.ok, proc: s.proc?.done, draw: s.draw?.done, cm: !!s.cm?.t };
      let open = true;
      return { L, html: `<ol class="hl-steps">${L.map(([k, t], i) => { const st = doneK[k] ? 'done' : open ? 'now' : 'lock'; if (!doneK[k]) open = false; return `<li class="${st}"><span>${doneK[k] ? ic('check') : i + 1}</span>${t}</li>`; }).join('')}</ol>`, doneK };
    }
    function exView() {
      const e = EXI[cur]; const s = (S.ex[cur] ||= {}); const sc = s.cm?.t ? scoreOf(e, s) : null;
      const top = `<div class="card"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><span class="eyebrow">${esc(LD.chap[e.bai])}</span><span class="row" style="gap:6px">${e.sgk ? '<span class="pill p-review plain">Bài tập trong SGK</span>' : '<span class="pill p-open plain">Bài tập mở rộng</span>'}${sc != null && !gv ? `<span class="pill p-good">${fmt(sc, 1)}/10 điểm</span>` : ''}</span></div>
        <h3 style="margin:6px 0 12px;line-height:1.4">${esc(e.task)}</h3>${table(e.tbl, e.cols)}</div>`;
      if (gv && showAns) return top + answerView(e) + classView(e);
      const { L, html, doneK } = steps(e, s);
      const now = L.find(([k]) => !doneK[k])?.[0] || 'end';
      const blocks = [];
      // 1. chọn dạng
      const ch = s.choose || { tries: [] };
      blocks.push(`<section class="card hl-step ${doneK.choose ? 'is-done' : ''}" id="st-choose"><h4>${ic('target')} Bước 1. Chọn dạng biểu đồ thích hợp nhất</h4>
        <p class="muted hl-help">Gạch chân các từ khoá trong đề: <i>quy mô, cơ cấu, chuyển dịch, tốc độ tăng, tỉ lệ…</i>; đếm số năm và số đối tượng; xem các chỉ tiêu có cùng đơn vị không.</p>
        <div class="hl-types">${Object.entries(LD.types).map(([k, t]) => { const tried = ch.tries.includes(k); const cls = tried ? (k === e.choose.key ? 'ok' : 'no') : ''; return `<button class="hl-type ${cls}" data-type="${k}" ${ch.ok ? 'disabled' : ''}>${typeIcon(k)}<span>${t}</span></button>`; }).join('')}</div>
        ${ch.ok ? `<div class="hsg-ans tn"><b>${ch.tries.length === 1 ? 'Chính xác ngay lần đầu!' : 'Đúng rồi.'}</b> ${e.choose.why}</div>` : ch.tries.length ? `<div class="hl-fb no">${ic('alert')} <span><b>Chưa phù hợp.</b> ${TIP[ch.tries[ch.tries.length - 1]]} Đọc lại đề và thử dạng khác.</span></div>` : ''}</section>`);
      // 2. xử lí số liệu
      if (e.proc) {
        const p = s.proc || {}; const lock = !doneK.choose;
        blocks.push(`<section class="card hl-step ${p.done ? 'is-done' : ''} ${lock ? 'is-lock' : ''}" id="st-proc"><h4>${ic('pen')} Bước 2. Xử lí số liệu</h4>${lock ? '<p class="muted">Hoàn thành bước 1 để mở.</p>' : `
          <p>${e.proc.q}</p><div class="hl-formula">${ic('spark')} <span>${e.proc.f} <span class="muted">· làm tròn ${e.proc.dp} chữ số thập phân · đơn vị: ${e.proc.u}</span></span></div>
          <div class="hl-proc">${e.proc.cells.map((x, i) => { const v = p.inp?.[i]; const m = p.mark?.[i]; return `<label class="hl-cell ${m == null ? '' : m ? 'ok' : 'no'}"><span>${esc(x.l)}</span><input class="inp" inputmode="decimal" data-pi="${i}" value="${esc(p.rev || p.done ? fmt(x.v, e.proc.dp) : v ?? '')}" ${p.done ? 'disabled' : ''} aria-label="${esc(x.l)}"></label>`; }).join('')}</div>
          ${p.done ? `<div class="hsg-ans tn"><b>${p.rev ? 'Đáp án đúng đã được điền.' : 'Chính xác!'}</b> Số liệu đã xử lí là dẫn chứng quan trọng khi nhận xét.</div>` : `<div class="row" style="gap:8px;margin-top:10px"><button class="btn pri" data-act="pcheck">${ic('check')} Kiểm tra</button>${(p.checks || 0) >= 2 ? `<button class="btn" data-act="preveal">${ic('eye')} Xem đáp án</button>` : ''}${p.mark ? `<span class="muted" style="align-self:center;font-size:13px">Đúng ${p.mark.filter(Boolean).length}/${p.mark.length} ô</span>` : ''}</div>`}`}</section>`);
      }
      // 3. vẽ
      const dr = s.draw || {}; const lockD = !doneK.choose || (e.proc && !doneK.proc); const FIN = CH.finishes(e);
      blocks.push(`<section class="card hl-step ${dr.done ? 'is-done' : ''} ${lockD ? 'is-lock' : ''}" id="st-draw"><h4>${ic('chart')} Bước ${e.proc ? 3 : 2}. Vẽ và hoàn thiện biểu đồ</h4>${lockD ? '<p class="muted">Hoàn thành các bước trước để mở bảng vẽ.</p>' : `
        <p class="muted hl-help">${drawHelp(e)}</p><div class="hl-board" id="board"></div>
        <div class="hl-fin"><span class="lab">Hoàn thiện biểu đồ (bấm để thêm):</span>${FIN.map(([k, t]) => `<button class="chip ${dr.tog?.[k] ? 'on' : ''}" data-fin="${k}" ${dr.done ? 'disabled' : ''}>${dr.tog?.[k] ? ic('check') : ic('plus')} ${t}</button>`).join('')}</div>
        <div id="dfb">${dr.done ? `<div class="hsg-ans tn"><b>${dr.rev ? 'Đây là biểu đồ mẫu.' : 'Biểu đồ đúng và đầy đủ!'}</b> ${CH.needProp(e) ? 'Lưu ý: khoảng cách các năm trên trục hoành phải đúng tỉ lệ thời gian.' : ''}</div>` : ''}</div>
        ${dr.done ? '' : `<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn pri" data-act="dcheck">${ic('check')} Kiểm tra biểu đồ</button><button class="btn" data-act="dreset">${ic('repeat')} Vẽ lại</button>${(dr.checks || 0) >= 2 ? `<button class="btn" data-act="dreveal">${ic('eye')} Xem biểu đồ mẫu</button>` : ''}</div>`}`}</section>`);
      // 4. nhận xét
      const cm = s.cm || {}; const lockC = !dr.done;
      blocks.push(`<section class="card hl-step ${cm.t ? 'is-done' : ''} ${lockC ? 'is-lock' : ''}" id="st-cm"><h4>${ic('comment')} Bước ${e.proc ? 4 : 3}. Nhận xét và giải thích</h4>${lockC ? '<p class="muted">Vẽ xong biểu đồ để viết nhận xét.</p>' : !cm.t ? `
        <details class="hsg-tip" open><summary>${ic('spark')} Khung nhận xét</summary><ol><li><b>Khái quát</b> xu hướng chung (tăng/giảm, lớn/nhỏ, chuyển dịch theo hướng…).</li><li><b>Chi tiết</b>: dẫn chứng số liệu (đầu – cuối, gấp bao nhiêu lần, tăng/giảm bao nhiêu).</li><li><b>Ngoại lệ</b>: năm/đối tượng khác xu hướng chung.</li><li><b>Giải thích</b> nguyên nhân (dựa vào kiến thức bài học).</li></ol></details>
        <textarea class="inp hsg-ta" id="cmt" rows="7" placeholder="- Nhận xét chung: …&#10;- Dẫn chứng: …&#10;- Giải thích: …">${esc(store.get(KEY + '-draft-' + cur) || '')}</textarea>
        <div class="row" style="justify-content:space-between;gap:8px;margin-top:8px"><span class="muted hsg-cnt" style="font-size:12px">Viết ít nhất ${MIN} kí tự để nộp</span><button class="btn pri" data-act="csub" disabled>${ic('lock')} Nộp & mở nhận xét mẫu</button></div>` : `
        <div class="hsg-mine"><div class="hsg-ans-h">${ic('pen')} Nhận xét của em</div><div class="hsg-mine-t">${esc(cm.t).replace(/\n/g, '<br>')}</div></div>${modelBox(e)}
        <div class="row hsg-self" style="gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap"><span class="muted" style="font-size:12.5px">Đối chiếu với nhận xét mẫu, em tự đánh giá:</span>${Object.entries(SELF).map(([k, [t]]) => `<button class="btn sm ${cm.self === k ? 'pri' : ''}" data-self="${k}">${t}</button>`).join('')}<button class="btn sm" data-act="redo" style="margin-left:auto">${ic('repeat')} Làm lại cả bài</button></div>`}</section>`);
      const i = EXL.findIndex(x => x.id === cur);
      return top + html + blocks.join('') + `<div class="row" style="justify-content:space-between">${i > 0 ? `<button class="btn" data-ex="${EXL[i - 1].id}">${ic('chevL')} Bài trước</button>` : '<span></span>'}${i < EXL.length - 1 ? `<button class="btn pri" data-ex="${EXL[i + 1].id}">Bài sau ${ic('chevR')}</button>` : ''}</div>`;
    }
    const typeIcon = k => `<svg viewBox="0 0 40 28" class="hl-ti" aria-hidden="true">${{ cot: '<rect x="6" y="12" width="6" height="14"/><rect x="17" y="5" width="6" height="21"/><rect x="28" y="9" width="6" height="17"/>', cotchong: '<rect x="7" y="4" width="8" height="10" opacity=".5"/><rect x="7" y="14" width="8" height="12"/><rect x="24" y="4" width="8" height="6" opacity=".5"/><rect x="24" y="10" width="8" height="16"/>', duong: '<polyline points="4,22 14,14 24,17 36,5" fill="none" stroke-width="2.5"/>', tron: '<circle cx="20" cy="14" r="11" opacity=".45"/><path d="M20 14 L20 3 A11 11 0 0 1 30 19 Z"/>', mien: '<polygon points="4,26 4,14 18,10 36,12 36,26" opacity=".45"/><polygon points="4,26 4,20 18,17 36,21 36,26"/>', kethop: '<rect x="6" y="12" width="6" height="14" opacity=".55"/><rect x="17" y="8" width="6" height="18" opacity=".55"/><rect x="28" y="14" width="6" height="12" opacity=".55"/><polyline points="9,8 20,13 31,4" fill="none" stroke-width="2.5"/>' }[k]}</svg>`;
    function drawHelp(e) {
      return { bar: 'Kéo <b>ô vuông ở đầu mỗi cột</b> lên/xuống đến đúng giá trị (hoặc bấm vào ô rồi dùng phím ↑ ↓, giữ Shift để chỉnh nhanh).', line: 'Kéo <b>các điểm tròn</b> đến đúng giá trị; đường nối sẽ tự vẽ (phím ↑ ↓ để chỉnh tinh).',
        combo: 'Kéo đầu <b>cột</b> theo trục bên trái và các <b>điểm</b> của đường theo trục bên phải. Mỗi trục có đơn vị riêng.', stack: 'Mỗi cột là 100%. Kéo các <b>ranh giới</b> giữa các thành phần đến đúng giá trị <b>cộng dồn</b>.',
        stackv: 'Cột chồng theo giá trị: mỗi cột cao bằng <b>tổng</b>. Kéo các <b>ranh giới</b> đến đúng giá trị <b>cộng dồn</b> (thành phần 1, rồi 1 + 2 = tổng); nếu có đường, kéo các <b>điểm</b> theo trục bên phải.',
        area: 'Biểu đồ miền: kéo các <b>ranh giới</b> ở từng năm đến đúng giá trị <b>cộng dồn</b> (thành phần 1, rồi 1 + 2…).', pie: 'Kéo các <b>ranh giới hình quạt</b> theo vòng tròn: vẽ bắt đầu từ tia 12 giờ, theo chiều kim đồng hồ; mỗi 1% = 3,6°.' }[e.kind];
    }
    function modelBox(e) {
      return `<div class="hsg-ans"><div class="hsg-ans-h">${ic('check')} Nhận xét mẫu</div><p class="y0">a) Nhận xét</p>${e.model.nx.map(x => `<p class="y1">${x}</p>`).join('')}<p class="y0">b) Giải thích</p>${e.model.gt.map(x => `<p class="y1">${x}</p>`).join('')}${e.model.tip ? `<div class="hsg-tip"><b>Lưu ý ăn điểm:</b> ${e.model.tip}</div>` : ''}</div>`;
    }
    function answerView(e) {
      return `<div class="card"><div class="hsg-ans-h">${ic('check')} Đáp án (giáo viên)</div><p><b>Dạng biểu đồ:</b> ${LD.types[e.choose.key]}. ${e.choose.why}</p>
        ${e.proc ? `<p><b>Xử lí số liệu:</b> ${e.proc.f}</p><div class="hl-proc">${e.proc.cells.map(x => `<div class="hl-cell ok"><span>${esc(x.l)}</span><b>${fmt(x.v, e.proc.dp)} ${esc(e.proc.u)}</b></div>`).join('')}</div>` : ''}
        <div class="hl-board" id="board" style="margin-top:12px"></div>${modelBox(e)}</div>`;
    }
    function classView(e) {
      const L = (c?.attempts || []).filter(a => a.kind === 'hl11' && a.ex === e.id).sort((a, b) => b.ts - a.ts); const seen = new Set(); const rows = L.filter(a => !seen.has(a.s) && seen.add(a.s));
      const avg = rows.length ? rows.reduce((t, a) => t + (a.score || 0), 0) / rows.length : 0;
      return `<div class="card"><div class="row" style="justify-content:space-between"><div class="hsg-ans-h" style="margin:0">${ic('users')} Kết quả của lớp</div><span class="muted">${rows.length} HS · điểm TB ${rows.length ? fmt(avg, 1) : '–'}</span></div>${rows.length ? `<div class="hsg-hs">${rows.map(a => `<div class="hsg-hs-i"><div class="row" style="justify-content:space-between"><b>${esc(D.userName(a.s))}</b><span class="muted" style="font-size:12px">${fmt(a.score || 0, 1)}/10${a.st?.cm?.self ? ' · tự đánh giá: ' + SELF[a.st.cm.self][0] : ''} · ${rel(a.ts)}</span></div><div>${esc(a.st?.cm?.t || '').replace(/\n/g, '<br>')}</div></div>`).join('')}</div>` : '<p class="muted" style="margin:8px 0 0">Chưa có học sinh làm bài này.</p>'}</div>`;
    }

    // ================= ATLAS SỐ =================
    function atlasView() {
      const A = data.atlas[region];
      return `<div class="hl-atlas"><div class="card" style="min-width:0"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px"><div class="hsg-ans-h" style="margin:0">${ic('globe')} Bản đồ thế giới – bấm vào một khu vực để xem hồ sơ</div>
          <div class="seg" id="layer"><button data-l="reg" class="${layer === 'reg' ? 'on' : ''}">Khu vực trong SGK</button><button data-l="inc" class="${layer === 'inc' ? 'on' : ''}">Nhóm nước theo thu nhập</button></div></div>
        <div class="hl-mapbox lay-${layer}" id="amap">${data.maps.atlas}</div>
        <div class="hl-legend">${layer === 'reg' ? Object.entries(data.atlas).map(([k, a]) => `<button class="hl-lg" data-r="${k}"><i style="background:${a.color}"></i>${esc(a.n)}</button>`).join('') : data.income.map(([t, i]) => `<span class="hl-lg"><i class="i${i}"></i>${t}</span>`).join('') + '<span class="muted" style="font-size:12px">Phân loại theo GNI/người của Ngân hàng Thế giới (dữ liệu bản đồ Natural Earth).</span>'}</div></div>
        <aside class="card hl-prof" id="prof">${A ? profile(region, A) : layer === 'inc' ? incomePanel() : `<div class="empty" style="border:0">${ic('pin')}<b>Chọn một khu vực</b><span>Bấm vào khu vực tô màu trên bản đồ hoặc chú giải bên dưới.</span></div>`}</aside></div>`;
    }
    function profile(k, A) {
      const ex = A.ex.map(id => HEXI[id]).filter(Boolean);
      return `<span class="eyebrow">${esc(A.bai)} · SGK Địa lí 11</span><h3 style="margin:4px 0 10px">${esc(A.n)}</h3>
        <dl class="hl-facts">${A.facts.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
        <div class="hsg-ans-h" style="margin-top:12px">${ic('flame')} Điểm nhấn</div><ul class="hl-notes">${A.notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="stack" style="gap:8px;margin-top:12px">${ex.length ? `<button class="btn pri" data-goex="${ex[0].id}">${ic('chart')} Luyện vẽ biểu đồ (${ex.length} bài)</button>` : ''}
        ${A.sim ? `<button class="btn" data-tab="sim">${ic('target')} Mô phỏng: cố vấn đầu tư Đông Nam Á</button>` : ''}${A.story ? `<button class="btn" data-tab="story">${ic('map')} Bản đồ kể chuyện: dầu khí Tây Nam Á</button>` : ''}
        ${A.deck ? `<a class="btn" href="deck.html#${A.deck}" target="_blank" rel="noopener">${ic('slides')} Xem bài giảng</a>` : ''}</div>`;
    }
    function incomePanel() {
      const T = data.tables.b1_1;
      return `<span class="eyebrow">Bài 1 · SGK Địa lí 11</span><h3 style="margin:4px 0 8px">Các nhóm nước</h3><p class="muted" style="font-size:13px;margin:0 0 10px">Chỉ tiêu phân biệt nhóm nước phát triển và đang phát triển: GNI/người, cơ cấu kinh tế, chỉ số phát triển con người (HDI).</p>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nước</th><th>GNI/người (USD)</th><th>HDI</th></tr></thead><tbody>${T.rows.map((r, i) => `<tr${i === 3 ? ' class="sep"' : ''}><td>${esc(r[0])}</td><td class="num">${cell(r[1], 0)}</td><td class="num">${cell(r[6], 3)}</td></tr>`).join('')}</tbody></table></div>
        <div class="muted hl-src">Bảng 1.1 – năm 2020 (Nguồn: Ngân hàng Thế giới và Liên hợp quốc, 2022). Ba nước đầu: phát triển; ba nước sau: đang phát triển.</div>
        <button class="btn pri" data-goex="e01" style="margin-top:10px">${ic('chart')} Vẽ biểu đồ GNI/người</button>`;
    }

    // ================= MÔ PHỎNG =================
    function simView() {
      const M = data.sim, s = S.sim; s.ans ||= {}; const n = M.rounds.length; const i = Math.min(s.i || 0, n);
      const total = M.rounds.reduce((t, r) => t + (s.ans[r.id]?.pts || 0), 0);
      if (gv && showAns) return `<div class="card"><span class="eyebrow">Bài 12 · Kinh tế khu vực Đông Nam Á</span><h3 style="margin:4px 0 8px">Mô phỏng: Cố vấn đầu tư Đông Nam Á</h3><p>${M.intro}</p></div>` + M.rounds.map((r, k) => `<div class="card"><h4 style="margin:0 0 6px">${k + 1}. ${esc(r.t)}</h4><p style="margin:0 0 8px">${r.need}</p><p><b>Phương án tốt:</b> ${r.opts.filter(o => o[1] === 2).map(o => esc(o[0])).join(', ')}${r.opts.some(o => o[1] === 1) ? `; chấp nhận được: ${r.opts.filter(o => o[1] === 1).map(o => esc(o[0])).join(', ')}` : ''}</p><p><b>Bằng chứng đúng:</b></p><ul>${r.good.map(g => `<li>${esc(data.ev[g])}</li>`).join('')}</ul><div class="hsg-ans tn">${esc(r.fb)}</div></div>`).join('') + simClass();
      if (i >= n) return `<div class="card hl-sim-end"><span class="eyebrow">Kết quả mô phỏng</span><h3 style="margin:4px 0">Em đạt ${total}/${n * 4} điểm (${fmt(total / (n * 4) * 10, 1)}/10)</h3>${M.rounds.map(r => { const a = s.ans[r.id] || {}; return `<div class="hl-sim-row"><b>${esc(r.t)}</b><span>${esc(a.loc || '–')}</span><span class="pill ${a.pts >= 3 ? 'p-good' : a.pts >= 2 ? 'p-warn' : 'p-bad'}">${a.pts || 0}/4</span></div>`; }).join('')}
        <div class="hsg-ans" style="margin-top:12px"><div class="hsg-ans-h">${ic('spark')} Bài học rút ra</div>${M.end.map(x => `<p class="y1">${esc(x)}</p>`).join('')}</div><button class="btn" data-act="simredo" style="margin-top:12px">${ic('repeat')} Chơi lại</button></div>`;
      const r = M.rounds[i], a = s.ans[r.id] || {};
      return `<div class="card"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><span class="eyebrow">Bài 12 · Mô phỏng ra quyết định · Dự án ${i + 1}/${n}</span><span class="muted">Điểm hiện tại: <b>${total}</b></span></div>
        ${i === 0 && !a.done ? `<p style="margin:8px 0 0">${M.intro}</p>` : ''}<div class="prog" style="margin-top:10px"><i style="width:${i / n * 100}%"></i></div></div>
        <div class="card hl-sim"><h3 style="margin:0 0 6px">${ic(r.icon)} ${esc(r.t)}</h3><p style="margin:0 0 14px">${r.need}</p>
        <div class="hsg-ans-h">1. Chọn địa điểm đầu tư</div><div class="hl-opts">${r.opts.map(([o, p]) => `<button class="hl-opt ${a.loc === o ? 'on' : ''} ${a.done ? (p === 2 ? 'ok' : p === 1 ? 'mid' : a.loc === o ? 'no' : '') : ''}" data-loc="${esc(o)}" ${a.done ? 'disabled' : ''}>${ic('pin')} ${esc(o)}</button>`).join('')}</div>
        <div class="hsg-ans-h" style="margin-top:14px">2. Chọn 2 bằng chứng (SGK) để thuyết phục</div><div class="hl-ev">${r.ev.map(k => `<button class="hl-evc ${(a.ev || []).includes(k) ? 'on' : ''} ${a.done ? (r.good.includes(k) ? 'ok' : (a.ev || []).includes(k) ? 'no' : '') : ''}" data-ev="${k}" ${a.done ? 'disabled' : ''}>${ic('book')}<span>${esc(data.ev[k])}</span></button>`).join('')}</div>
        ${a.done ? `<div class="hsg-ans" style="margin-top:14px"><div class="hsg-ans-h">${ic('check')} Phản hồi của ban giám đốc · +${a.pts}/4 điểm</div><p>${esc(r.fb)}</p></div><button class="btn pri" data-act="simnext" style="margin-top:12px">${i < n - 1 ? 'Dự án tiếp theo' : 'Xem kết quả'} ${ic('arrowR')}</button>`
          : `<button class="btn pri" data-act="simgo" style="margin-top:14px" ${a.loc && (a.ev || []).length === 2 ? '' : 'disabled'}>${ic('check')} Chốt phương án</button>`}</div>`;
    }
    function simClass() {
      const L = (c?.attempts || []).filter(a => a.kind === 'hl11' && a.ex === 'sim').sort((a, b) => b.ts - a.ts); const seen = new Set(); const rows = L.filter(a => !seen.has(a.s) && seen.add(a.s));
      return `<div class="card"><div class="hsg-ans-h">${ic('users')} Kết quả của lớp (${rows.length} HS)</div>${rows.length ? rows.map(a => `<div class="hl-sim-row"><b>${esc(D.userName(a.s))}</b><span>${rel(a.ts)}</span><span class="pill p-good">${fmt(a.score || 0, 1)}/10</span></div>`).join('') : '<p class="muted">Chưa có học sinh hoàn thành.</p>'}</div>`;
    }

    // ================= BẢN ĐỒ KỂ CHUYỆN =================
    function storyView() {
      const M = data.story, s = S.story; const n = M.scenes.length; const i = Math.min(s.i || 0, n); const sc = M.scenes[i];
      const quiz = i >= n;
      return `<div class="hl-story"><div class="card hl-story-map"><span class="eyebrow">${esc(M.bai)} · Bản đồ kể chuyện</span><h3 style="margin:4px 0 10px">${esc(M.t)}</h3><div class="hl-mapbox" id="smap">${data.maps.story}</div><div class="muted hl-src">Rê chuột (hoặc chạm) vào một nước để xem tên. Đường nét đứt: tuyến hàng hải Địa Trung Hải – kênh Xuy-ê – Biển Đỏ – Ấn Độ Dương.</div></div>
        <div class="card hl-scene">${quiz ? storyQuiz() : `<div class="hl-dots">${M.scenes.map((x, k) => `<button class="${k === i ? 'on' : k < (s.max || 0) + 1 ? 'seen' : ''}" data-sc="${k}" aria-label="${esc(x.t)}"></button>`).join('')}<button class="${quiz ? 'on' : ''}" data-sc="${n}" aria-label="Câu hỏi kiểm tra">?</button></div>
          <h3 style="margin:10px 0 8px">${esc(sc.t)}</h3>${sc.p.map(x => `<p>${x}</p>`).join('')}${sc.chart ? `<figure class="hl-fig"><figcaption>${esc(sc.chart.t)}</figcaption>${CH.miniBars(sc.chart, '#c9a227')}</figure>` : ''}
          <div class="row" style="justify-content:space-between;margin-top:12px">${i > 0 ? `<button class="btn" data-sc="${i - 1}">${ic('chevL')} Trước</button>` : '<span></span>'}<button class="btn pri" data-sc="${i + 1}">${i < n - 1 ? 'Tiếp theo' : 'Kiểm tra nhanh'} ${ic('chevR')}</button></div>`}</div></div>`;
    }
    function storyQuiz() {
      const M = data.story, s = S.story; s.q ||= {}; const done = s.done; const right = M.quiz.filter((q, k) => s.q[k] === q.k).length;
      return `<div class="hl-dots">${M.scenes.map((x, k) => `<button class="seen" data-sc="${k}" aria-label="${esc(x.t)}"></button>`).join('')}<button class="on" aria-label="Câu hỏi kiểm tra">?</button></div><h3 style="margin:10px 0 8px">Kiểm tra nhanh</h3>
        ${M.quiz.map((q, k) => `<div class="hl-q"><p><b>${k + 1}.</b> ${esc(q.q)}</p><div class="hsg-opts">${q.o.map((o, j) => `<button class="hsg-opt ${done ? (j === q.k ? 'ok' : s.q[k] === j ? 'no' : '') : s.q[k] === j ? 'sel' : ''}" data-qk="${k}" data-qj="${j}" ${done ? 'disabled' : ''}><b>${'ABCD'[j]}</b><span>${esc(o)}</span></button>`).join('')}</div>${done ? `<div class="muted" style="font-size:13px;margin-top:4px">${esc(q.why)}</div>` : ''}</div>`).join('')}
        ${done ? `<div class="hsg-ans tn"><b>Em trả lời đúng ${right}/${M.quiz.length} câu.</b></div><button class="btn" data-act="stredo" style="margin-top:10px">${ic('repeat')} Làm lại</button>` : `<button class="btn pri" data-act="stsub" ${Object.keys(s.q).length === M.quiz.length ? '' : 'disabled'}>${ic('check')} Nộp bài</button>`}
        ${gv ? storyClass() : ''}`;
    }
    function storyClass() {
      const L = (c?.attempts || []).filter(a => a.kind === 'hl11' && a.ex === 'story').sort((a, b) => b.ts - a.ts); const seen = new Set(); const rows = L.filter(a => !seen.has(a.s) && seen.add(a.s));
      return `<div class="hsg-ans-h" style="margin-top:16px">${ic('users')} Kết quả của lớp (${rows.length} HS)</div>${rows.map(a => `<div class="hl-sim-row"><b>${esc(D.userName(a.s))}</b><span>${rel(a.ts)}</span><span class="pill p-good">${fmt(a.score || 0, 1)}/10</span></div>`).join('')}`;
    }
    function storyMap() {
      const box = $('#smap', el); if (!box) return; const M = data.story; const i = Math.min(S.story.i || 0, M.scenes.length); const sc = M.scenes[i] || { hi: [], pts: [] };
      $$('path[data-c]', box).forEach(p => p.classList.toggle('on', sc.hi.includes(p.dataset.c)));
      $$('text.lb', box).forEach(p => p.classList.toggle('on', sc.hi.includes(p.dataset.c)));
      $$('g.pt', box).forEach(g => g.classList.toggle('on', sc.pts.includes(g.dataset.p)));
      box.classList.toggle('route', !!sc.route);
    }

    // ================= KHUNG =================
    function paint(keep) {
      const y = scrollY; chartCtl = null;
      const gvBar = gv && (isLab() || tab === 'sim') ? `<div class="row" style="justify-content:flex-end;margin:-4px 0 0"><button class="btn sm" id="tgl">${ic('eye')} ${showAns ? 'Chuyển sang giao diện học sinh (trình chiếu)' : 'Hiện đáp án và kết quả lớp'}</button></div>` : '';
      const chips = () => `<div class="row hl-exchips" style="gap:6px;flex-wrap:wrap">${EXL.map((e, k) => { const s = S.ex[e.id]; const sc = s?.cm?.t ? scoreOf(e, s) : null; return `<button class="btn sm ${e.id === cur ? 'pri' : ''}" data-ex="${e.id}">${k + 1}. ${esc(shortTask(e).slice(0, 70))}${sc != null ? ` · ${fmt(sc, 1)}đ` : ''}</button>`; }).join('')}</div>`;
      const body = tab === 'lab' && embed ? `<div class="stack" style="gap:14px;min-width:0">${chips()}${exView()}</div>` : isLab() ? `<div class="hsg-grid">${labSide()}<div id="hlMain" class="stack" style="gap:16px;min-width:0">${gvBar}${exView()}</div></div>` : tab === 'atlas' ? atlasView() : tab === 'sim' ? `<div class="stack" style="gap:16px;max-width:980px">${gvBar}${simView()}</div>` : storyView();
      el.innerHTML = head() + body;
      if (keep) scrollTo(0, y);
      wire();
    }
    function wire() {
      $$('[data-tab]', el).forEach(b => (b.onclick = () => { tab = b.dataset.tab; if (isLab()) useLab(tab); go({ t: tab, e: isLab() ? cur : undefined }); paint(); top0(); }));
      $('[data-act="skill"]', el) && ($('[data-act="skill"]', el).onclick = skillGuide);
      $('#tgl', el) && ($('#tgl', el).onclick = () => { showAns = !showAns; paint(true); });
      $$('[data-goex]', el).forEach(b => (b.onclick = () => { tab = 'lab'; useLab('lab'); cur = CUR.lab = b.dataset.goex; go({ t: 'lab', e: cur }); paint(); top0(); }));
      if (isLab()) wireLab(); else if (tab === 'atlas') wireAtlas(); else if (tab === 'sim') wireSim(); else wireStory();
    }
    function wireLab() {
      const e = EXI[cur]; const s = S.ex[cur];
      $$('[data-ex]', el).forEach(b => (b.onclick = () => { cur = CUR[tab] = b.dataset.ex; go({ e: cur }); paint(); top0(); }));
      const board = $('#board', el);
      if (board && gv && showAns) { const st = { tog: {} }; const ctl = CH.mountChart(board, e, st); ctl.reveal(); return; }
      $$('[data-type]', el).forEach(b => (b.onclick = () => { s.choose ||= { tries: [] }; if (s.choose.tries.includes(b.dataset.type)) return; s.choose.tries.push(b.dataset.type); if (b.dataset.type === e.choose.key) s.choose.ok = true; save(); paint(true); }));
      // xử lí số liệu
      $$('[data-pi]', el).forEach(inp => (inp.oninput = () => { s.proc ||= {}; (s.proc.inp ||= {})[inp.dataset.pi] = inp.value; s.proc.mark = null; save(); inp.closest('.hl-cell').classList.remove('ok', 'no'); }));
      $('[data-act="pcheck"]', el) && ($('[data-act="pcheck"]', el).onclick = () => {
        s.proc ||= {}; const P = e.proc; const tol = 1.01 * 10 ** -P.dp; s.proc.checks = (s.proc.checks || 0) + 1;
        s.proc.mark = P.cells.map((x, i) => { const v = num(s.proc.inp?.[i]); return !isNaN(v) && Math.abs(v - x.v) <= Math.max(tol, Math.abs(x.v) * .001); });
        const r = s.proc.mark.filter(Boolean).length / P.cells.length; if (s.proc.checks === 1) s.proc.r0 = r;
        if (r === 1) { s.proc.done = true; toast('Xử lí số liệu chính xác!', 'check'); } save(); paint(true);
      });
      $('[data-act="preveal"]', el) && ($('[data-act="preveal"]', el).onclick = () => { s.proc.rev = true; s.proc.done = true; save(); paint(true); });
      // bảng vẽ
      if (board) {
        s.draw ||= {}; const st = s.draw; st.tog ||= {};
        chartCtl = CH.mountChart(board, e, st, () => { $('#dfb', el).innerHTML = ''; save(); });
        if (st.done) chartCtl.check();
        $$('[data-fin]', el).forEach(b => (b.onclick = () => { const k = b.dataset.fin; st.tog[k] = !st.tog[k]; b.classList.toggle('on', st.tog[k]); b.innerHTML = (st.tog[k] ? ic('check') : ic('plus')) + ' ' + CH.finishes(e).find(f => f[0] === k)[1]; chartCtl.redraw(); save(); }));
        $('[data-act="dcheck"]', el) && ($('[data-act="dcheck"]', el).onclick = () => {
          const r = chartCtl.check(); st.checks = (st.checks || 0) + 1; if (st.checks === 1) { st.r0 = r.ratio; st.f0 = r.fin; }
          if (r.ok) { st.done = true; save(); toast('Biểu đồ chính xác và đầy đủ!', 'check'); paint(true); return; }
          save();
          $('#dfb', el).innerHTML = `<div class="hl-fb no">${ic('alert')}<span>${r.ratio < 1 ? `<b>${Math.round(r.ratio * chartCtl.n)}/${chartCtl.n}</b> giá trị đúng (tay nắm màu đỏ là chưa đúng – sai số cho phép khoảng 2% thang đo). ` : '<b>Các giá trị đã đúng.</b> '}${r.miss.length ? `Biểu đồ còn thiếu: <b>${r.miss.join(', ')}</b>.` : ''}</span></div>`;
          if (st.checks >= 2 && !$('[data-act="dreveal"]', el)) { const b = document.createElement('button'); b.className = 'btn'; b.dataset.act = 'dreveal'; b.innerHTML = ic('eye') + ' Xem biểu đồ mẫu'; $('[data-act="dreset"]', el).after(b); b.onclick = revealD; }
        });
        const revealD = () => { chartCtl.reveal(); st.rev = true; st.done = true; save(); paint(true); };
        $('[data-act="dreveal"]', el) && ($('[data-act="dreveal"]', el).onclick = revealD);
        $('[data-act="dreset"]', el) && ($('[data-act="dreset"]', el).onclick = () => { st.vals = null; st.tog = {}; save(); paint(true); });
      }
      // nhận xét
      const ta = $('#cmt', el);
      if (ta) { const btn = $('[data-act="csub"]', el), cnt = $('.hsg-cnt', el);
        const upd = () => { const n = ta.value.trim().length; btn.disabled = n < MIN; btn.innerHTML = (n < MIN ? ic('lock') : ic('check')) + ' Nộp & mở nhận xét mẫu'; cnt.textContent = n < MIN ? `Viết thêm ${MIN - n} kí tự để nộp` : `${n} kí tự`; };
        ta.oninput = () => { store.set(KEY + '-draft-' + cur, ta.value); upd(); }; upd();
        btn.onclick = () => { s.cm = { t: ta.value.trim().slice(0, 4000) }; store.set(KEY + '-draft-' + cur, ''); send(cur, scoreOf(e, s)); params.onDone?.(cur, scoreOf(e, s)); paint(true); $('#st-cm', el)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      }
      $$('[data-self]', el).forEach(b => (b.onclick = () => { s.cm.self = b.dataset.self; send(cur, scoreOf(e, s)); toast(`Điểm bài luyện: ${fmt(scoreOf(e, s), 1)}/10`, 'check'); paint(true); }));
      $('[data-act="redo"]', el) && ($('[data-act="redo"]', el).onclick = () => { S.ex[cur] = {}; save(); paint(); });
    }
    function wireAtlas() {
      const box = $('#amap', el); const svg = $('svg', box);
      const hl = r => { svg.dataset.hover = r || ''; };
      if (region) svg.dataset.sel = region;
      box.addEventListener('pointerover', ev => { if (layer !== 'reg') return; const p = ev.target.closest('[data-r]'); hl(p?.dataset.r); });
      box.addEventListener('pointerleave', () => hl(''));
      box.addEventListener('click', ev => { const p = ev.target.closest('[data-r]'); if (layer !== 'reg' || !p) return; region = p.dataset.r; go({ r: region }); paint(true); });
      $$('.hl-lg[data-r]', el).forEach(b => (b.onclick = () => { region = b.dataset.r; go({ r: region }); paint(true); }));
      $$('#layer button', el).forEach(b => (b.onclick = () => { layer = b.dataset.l; if (layer === 'inc') region = null; paint(true); }));
    }
    function wireSim() {
      const M = data.sim, s = S.sim; s.ans ||= {}; const i = s.i || 0; const r = M.rounds[i];
      $$('[data-loc]', el).forEach(b => (b.onclick = () => { (s.ans[r.id] ||= {}).loc = b.dataset.loc; save(); paint(true); }));
      $$('[data-ev]', el).forEach(b => (b.onclick = () => { const a = (s.ans[r.id] ||= {}); a.ev ||= []; const k = b.dataset.ev; a.ev = a.ev.includes(k) ? a.ev.filter(x => x !== k) : [...a.ev, k].slice(-2); save(); paint(true); }));
      $('[data-act="simgo"]', el) && ($('[data-act="simgo"]', el).onclick = () => { const a = s.ans[r.id]; const lp = r.opts.find(o => o[0] === a.loc)?.[1] || 0; const ep = a.ev.filter(k => r.good.includes(k)).length; a.pts = lp + ep; a.done = true; save(); paint(true); });
      $('[data-act="simnext"]', el) && ($('[data-act="simnext"]', el).onclick = () => { s.i = i + 1; if (s.i >= M.rounds.length) { const t = M.rounds.reduce((x, rr) => x + (s.ans[rr.id]?.pts || 0), 0); send('sim', Math.round(t / (M.rounds.length * 4) * 100) / 10); } else save(); paint(); top0(); });
      $('[data-act="simredo"]', el) && ($('[data-act="simredo"]', el).onclick = () => { S.sim = {}; save(); paint(); });
    }
    function wireStory() {
      storyMap();
      const s = S.story;
      $$('[data-sc]', el).forEach(b => (b.onclick = () => { s.i = +b.dataset.sc; s.max = Math.max(s.max || 0, s.i); save(); paint(true); }));
      $$('[data-qk]', el).forEach(b => (b.onclick = () => { (s.q ||= {})[b.dataset.qk] = +b.dataset.qj; save(); paint(true); }));
      $('[data-act="stsub"]', el) && ($('[data-act="stsub"]', el).onclick = () => { s.done = true; const r = data.story.quiz.filter((q, k) => s.q[k] === q.k).length; send('story', Math.round(r / data.story.quiz.length * 100) / 10); paint(true); });
      $('[data-act="stredo"]', el) && ($('[data-act="stredo"]', el).onclick = () => { S.story = { i: data.story.scenes.length, max: data.story.scenes.length }; save(); paint(true); });
    }
    function skillGuide() {
      modal({ title: 'Kĩ năng biểu đồ: chọn – vẽ – nhận xét', wide: true, body: `<div class="hsg-rich hl-guide">
        <h4>1. Chọn dạng biểu đồ</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Dạng</th><th>Từ khoá / dấu hiệu</th><th>Lưu ý</th></tr></thead><tbody>
        <tr><td><b>Cột</b></td><td>quy mô, sản lượng, số lượng, so sánh…</td><td>Nhiều đối tượng hoặc ít năm; có thể cột đơn, cột ghép.</td></tr>
        <tr><td><b>Đường</b></td><td>tốc độ tăng trưởng, tốc độ tăng, sự thay đổi… qua nhiều năm</td><td>Từ 4 năm trở lên; nếu khác đơn vị phải xử lí ra % (năm đầu = 100%); khoảng cách năm đúng tỉ lệ.</td></tr>
        <tr><td><b>Tròn</b></td><td>cơ cấu, tỉ lệ, tỉ trọng… ở 1 – 3 thời điểm</td><td>Có quy mô khác nhau → bán kính tỉ lệ √(tổng); vẽ từ tia 12 giờ, theo chiều kim đồng hồ; 1% = 3,6°.</td></tr>
        <tr><td><b>Miền</b></td><td>chuyển dịch cơ cấu, thay đổi cơ cấu… qua nhiều năm</td><td>Từ 4 năm trở lên; vẽ cộng dồn; khoảng cách năm đúng tỉ lệ; năm đầu và năm cuối nằm trên hai cạnh.</td></tr>
        <tr><td><b>Cột chồng</b></td><td>cơ cấu của nhiều đối tượng; quy mô và cơ cấu</td><td>Mỗi cột 100% (hoặc tổng giá trị).</td></tr>
        <tr><td><b>Kết hợp</b></td><td>hai chỉ tiêu khác đơn vị có liên quan (số dân và tỉ lệ tăng…)</td><td>Hai trục tung, mỗi trục một đơn vị; cột ứng trục trái, đường ứng trục phải.</td></tr></tbody></table></div>
        <h4>2. Vẽ – nhớ đủ 5 yếu tố</h4><p class="y1">Tên biểu đồ (thể hiện cái gì, của đâu, thời gian nào).</p><p class="y1">Hệ trục: đơn vị ở đầu trục tung, “Năm” hoặc tên đối tượng ở trục hoành; chia thang đúng.</p><p class="y1">Số liệu ghi trên cột, điểm hoặc trong hình quạt.</p><p class="y1">Chú giải (khi có từ 2 thành phần trở lên).</p><p class="y1">Khoảng cách năm đúng tỉ lệ (biểu đồ đường, miền, kết hợp).</p>
        <h4>3. Nhận xét – giải thích</h4><p class="y1">Đi từ khái quát đến chi tiết, có số liệu dẫn chứng (tăng/giảm bao nhiêu, gấp bao nhiêu lần).</p><p class="y1">Nêu ngoại lệ (năm/đối tượng đi ngược xu hướng).</p><p class="y1">Giải thích dựa vào kiến thức bài học (điều kiện tự nhiên, dân cư, chính sách, bối cảnh…).</p></div>` });
    }
    paint();
    return () => {};
  },
};
