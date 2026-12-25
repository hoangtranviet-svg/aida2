// GV · Theo dõi đội tuyển HSG: học sinh đã mở bài nào, làm câu nào (tự luận, trắc nghiệm), tự đánh giá ra sao,
// đã làm bài luyện biểu đồ nào. Dữ liệu lấy từ nhật kí lớp đang chọn (attempts kind hsg / hsgv / hl11).
import * as D from '../core/data.js?v=20261225j';
import { $, $$, esc, modal, dfull, dtime, rel, initials } from '../core/util.js?v=20261225j';
import { ic } from '../core/icons.js?v=20261225j';

const V = new URL(import.meta.url).searchParams.get('v') || '';
const cache = {};
const get1 = n => fetch(`hsg/${n}.json?v=${V}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
// gộp cả giáo án chuyên đề (lớp 10, 11) để theo dõi chung một bảng
const loadHsg = g => (cache[g] ||= Promise.all([get1(g), [10, 11].includes(+g) ? get1('cd' + g) : null]).then(([a, b]) => (a && b ? { ...a, chapters: [...a.chapters, ...b.chapters.map(t => 'Chuyên đề · ' + t)], units: [...a.units, ...b.units.map(u => ({ ...u, cd: true, ch: u.ch + a.chapters.length }))] } : a)));
const getJ = u => fetch(`${u}?v=${V}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
// bài biểu đồ: Phòng số liệu (Địa lí 11) + Biểu đồ K9 + K12 ôn tập
const loadHl = () => (cache.hl ||= Promise.all([getJ('hl11/data.json'), getJ('onthi/bieudo/lab.json')]).then(([a, b]) => ({ ex: [...(a?.ex || []), ...(b?.ex || [])] })));
const SELF = { full: ['Đủ ý', 'p-good'], part: ['Thiếu ý', 'p-warn'], miss: ['Chưa đúng', 'p-bad'] };
const TYPE = { 1: 'So sánh', 2: 'Phân tích đặc điểm', 3: 'Phân tích tác động', 4: 'Mối quan hệ', 5: 'Giải thích', 6: 'Quy luật', 7: 'Kĩ năng', 10: 'Nhận xét số liệu' };
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export default {
  title: 'Theo dõi HSG',
  onData: why => ['attempt', 'switch'].includes(why.type),
  async render(el, ctx, params) {
    const c = D.cls();
    if (!c) { el.innerHTML = `<div class="empty">${ic('users')}<b>Chưa chọn lớp</b><span>Chọn lớp (hoặc lớp đội tuyển HSG) ở góc trái để theo dõi.</span></div>`; return; }
    const g = [9, 10, 11, 12].includes(+params.g) ? +params.g : [9, 10, 11, 12].includes(c.grade) ? c.grade : 10;
    el.innerHTML = `<div class="empty">${ic('book')}<b>Đang tổng hợp dữ liệu ôn thi…</b></div>`;
    const [data, hl] = await Promise.all([loadHsg(g), loadHl()]);
    if (!data) { el.innerHTML = `<div class="empty">${ic('alert')}<b>Chưa có dữ liệu ôn thi khối ${g}</b></div>`; return; }
    const Q = {}; data.units.forEach((u, ui) => u.qs.forEach((q, k) => (Q[q.id] = { q, u, ui, k })));
    const EXT = Object.fromEntries((hl?.ex || []).map(e => [e.id, e]));
    const att = (c.attempts || []).filter(a => a.s);
    // bản ghi mới nhất cho mỗi (HS, câu)
    const last = {}; att.filter(a => a.kind === 'hsg' && Q[a.qid]).forEach(a => { const k = a.s + '|' + a.qid; const o = last[k]; if (!o || o.ts < a.ts) last[k] = { ...a, text: a.text || o?.text, choice: a.choice || o?.choice, ok: a.ok ?? o?.ok, self: a.self || o?.self }; });
    const views = att.filter(a => a.kind === 'hsgv' && (a.g ? +a.g === g : true) && data.units.some(u => u.id === a.unit));
    const hlBest = {}; att.filter(a => a.kind === 'hl11' && a.ex && EXT[a.ex]).forEach(a => { const k = a.s + '|' + a.ex; if (!hlBest[k] || hlBest[k].ts < a.ts) hlBest[k] = a; });
    const S = D.students(c);
    const per = S.map(s => {
      const rec = Object.values(last).filter(a => a.s === s.id);
      const tl = rec.filter(a => !(Q[a.qid].q.tn || Q[a.qid].q.items)), tn = rec.filter(a => Q[a.qid].q.tn || Q[a.qid].q.items);
      const vw = views.filter(a => a.s === s.id); const units = new Set([...vw.map(a => a.unit), ...rec.map(a => a.unit)]);
      const hx = Object.values(hlBest).filter(a => a.s === s.id);
      const ts = Math.max(0, ...rec.map(a => a.ts), ...vw.map(a => a.ts), ...hx.map(a => a.ts));
      const selfC = { full: 0, part: 0, miss: 0 }; tl.forEach(a => a.self && selfC[a.self]++);
      return { ...s, rec, tl, tn, tnOk: tn.filter(a => a.ok).length, units, opens: vw.length, hx, hlAvg: hx.length ? hx.reduce((x, a) => x + (+a.score || 0), 0) / hx.length : null, ts, selfC, act: rec.length + vw.length + hx.length };
    });
    let onlyAct = params.all ? false : true;
    const totalQ = data.units.reduce((s, u) => s + u.qs.length, 0);
    const paint = () => {
      const P = per.filter(p => !onlyAct || p.act).sort((a, b) => b.ts - a.ts || a.name.localeCompare(b.name));
      const A = per.filter(p => p.act);
      const allTl = A.reduce((s, p) => s + p.tl.length, 0), allTn = A.reduce((s, p) => s + p.tn.length, 0), allTnOk = A.reduce((s, p) => s + p.tnOk, 0);
      const act7 = A.filter(p => p.ts > Date.now() - 7 * 864e5).length;
      // câu được làm nhiều nhất / bài chưa ai mở
      const qCount = {}; Object.values(last).forEach(a => (qCount[a.qid] = (qCount[a.qid] || 0) + 1));
      const untouched = data.units.filter(u => !A.some(p => p.units.has(u.id)));
      el.innerHTML = `<div class="lead"><p>Theo dõi việc ôn thi của đội tuyển trong lớp <b>${esc(c.name)}</b>: em nào đã mở bài nào, làm câu nào, tự đánh giá ra sao, đã luyện bài biểu đồ nào. Bấm tên học sinh để xem chi tiết từng câu và bài làm; bấm ô trong bảng nhiệt để mở bài đó.</p></div>
      <div class="card" style="margin-bottom:16px"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div class="seg" id="gsel">${[9, 10, 11, 12].map(x => `<button class="${x === g ? 'on' : ''}" data-g="${x}">Đội tuyển khối ${x}</button>`).join('')}</div>
        <label class="row" style="gap:6px;font-size:13.5px;cursor:pointer"><input type="checkbox" id="onlyAct" ${onlyAct ? 'checked' : ''}> Chỉ hiện học sinh có ôn HSG</label></div></div>
      <div class="kpis">
        <div class="kpi"><span class="k">Học sinh đang ôn</span><span class="v num">${A.length}<small>/${S.length}</small></span><span class="d">${act7} em hoạt động trong 7 ngày</span></div>
        <div class="kpi"><span class="k">Câu tự luận đã nộp</span><span class="v num">${allTl}</span><span class="d">${A.length ? (allTl / A.length).toFixed(1).replace('.', ',') : 0} câu/em · ngân hàng ${totalQ} câu</span></div>
        <div class="kpi"><span class="k">Trắc nghiệm đúng</span><span class="v num">${allTn ? Math.round(allTnOk / allTn * 100) : 0}<small>%</small></span><span class="d">${allTnOk}/${allTn} lượt trả lời</span></div>
        <div class="kpi"><span class="k">Bài chưa em nào mở</span><span class="v num">${untouched.length}<small>/${data.units.length}</small></span><span class="d">${untouched.slice(0, 2).map(u => esc(u.title)).join('; ')}${untouched.length > 2 ? '…' : ''}</span></div>
      </div>
      <div class="card"><div class="card-h"><div><h2>Từng học sinh</h2><p>Số liệu tính theo bài làm mới nhất của mỗi câu</p></div></div>
        ${P.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Học sinh</th><th class="r">Bài đã học</th><th class="r">Tự luận</th><th>Tự đánh giá</th><th class="r">Trắc nghiệm</th><th class="r">Bài biểu đồ</th><th>Gần nhất</th></tr></thead><tbody>
        ${P.map(p => `<tr class="click" data-sid="${p.id}"><td><span class="row" style="gap:8px"><span class="av sm">${esc(initials(p.name))}</span><b>${esc(p.name)}</b></span></td>
          <td class="r num">${p.units.size}<span class="muted">/${data.units.length}</span></td><td class="r num">${p.tl.length}</td>
          <td>${p.tl.length ? Object.entries(SELF).map(([k, [t, cl]]) => p.selfC[k] ? `<span class="pill ${cl} plain" title="${t}">${p.selfC[k]} ${t.toLowerCase()}</span>` : '').join(' ') || '<span class="muted">chưa tự đánh giá</span>' : '<span class="muted">–</span>'}</td>
          <td class="r num">${p.tn.length ? `${p.tnOk}/${p.tn.length}` : '–'}</td><td class="r num">${p.hx.length ? `${p.hx.length} · ${(p.hlAvg).toFixed(1).replace('.', ',')}đ` : '–'}</td>
          <td class="muted">${p.ts ? rel(p.ts) : 'chưa ôn'}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${ic('users')}<b>Chưa có học sinh nào ôn HSG khối ${g} trong lớp này</b><span>Học sinh vào mục <b>Ôn thi HSG</b> để học và làm câu hỏi; hoạt động sẽ hiện ở đây.</span></div>`}
      </div>
      ${P.length ? `<div class="card" style="margin-top:16px"><div class="card-h"><div><h2>Bảng nhiệt theo bài</h2><p>Mỗi ô: số câu em đã làm / số câu của bài · ô viền nét đứt = mới mở bài, chưa làm câu nào</p></div></div>
        <div class="tbl-wrap"><table class="tbl hsgt-heat"><thead><tr><th>Học sinh</th>${data.units.map((u, i) => `<th class="c" title="${esc(u.title)}">${i + 1}</th>`).join('')}</tr></thead><tbody>
        ${P.map(p => `<tr><td><b>${esc(p.name)}</b></td>${data.units.map((u, i) => { const n = p.rec.filter(a => a.unit === u.id).length; const r = n / u.qs.length; const seen = p.units.has(u.id);
          return `<td class="c"><button class="hsgt-c" data-go="${u.id}" title="${esc(p.name)} · ${esc(u.title)}: ${n}/${u.qs.length} câu${seen && !n ? ' (đã mở bài)' : ''}" style="${n ? `background:color-mix(in srgb,var(--ocean) ${Math.round(18 + r * 70)}%,transparent);color:${r > .5 ? '#fff' : 'inherit'}` : seen ? 'outline:1.5px dashed var(--ocean)' : ''}">${n || ''}</button></td>`; }).join('')}</tr>`).join('')}
        </tbody></table></div>
        <div class="muted" style="font-size:12px;margin-top:8px">${data.units.map((u, i) => `${i + 1}. ${esc(u.title)}`).join(' · ')}</div></div>
      <div class="card" style="margin-top:16px"><div class="card-h"><div><h2>Câu được làm nhiều nhất</h2><p>Bấm để mở câu và xem toàn bộ bài làm của học sinh</p></div></div>
        ${Object.keys(qCount).length ? `<div class="list">${Object.entries(qCount).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, n]) => { const x = Q[id]; return `<button class="li" data-go="${x.u.id}" style="width:100%;border:0;border-bottom:1px solid var(--line);background:none;text-align:left"><span class="pill ${x.q.tn || x.q.items ? 'p-open' : 'p-review'} plain">${x.q.items ? 'Đ/S' : x.q.tn ? 'TN' : TYPE[x.q.type] || 'Tự luận'}</span><span class="t"><b>${x.u.cd ? "Chuyên đề " + +x.u.id.split("-c")[1] : "Bài " + (x.ui + 1)} · Câu ${x.k + 1}</b> <span class="muted">${esc(strip(x.q.q).slice(0, 110))}…</span></span><span class="num"><b>${n}</b> HS</span></button>`; }).join('')}</div>` : '<p class="muted">Chưa có câu nào được làm.</p>'}</div>` : ''}`;
      $$('#gsel [data-g]', el).forEach(b => (b.onclick = () => ctx.go('gv-theo-doi-hsg', { g: +b.dataset.g })));
      $('#onlyAct', el).onchange = e => { onlyAct = e.target.checked; paint(); };
      $$('[data-go]', el).forEach(b => (b.onclick = e => { e.stopPropagation(); ctx.go('on-thi-hsg', { g, u: b.dataset.go, ...(/-c\d/.test(b.dataset.go) ? { m: 'cd' } : {}) }); }));
      $$('tr[data-sid]', el).forEach(tr => (tr.onclick = () => detail(per.find(p => p.id === tr.dataset.sid))));
    };
    function detail(p) {
      const byU = data.units.map((u, i) => ({ u, i, rec: p.rec.filter(a => a.unit === u.id).sort((a, b) => Q[a.qid].k - Q[b.qid].k), opens: views.filter(a => a.s === p.id && a.unit === u.id) })).filter(x => x.rec.length || x.opens.length);
      const body = `<div class="kpis" style="margin-bottom:12px">
          <div class="kpi"><span class="k">Bài đã học</span><span class="v num">${p.units.size}<small>/${data.units.length}</small></span><span class="d">${p.opens} lượt mở bài</span></div>
          <div class="kpi"><span class="k">Tự luận đã nộp</span><span class="v num">${p.tl.length}</span><span class="d">${p.selfC.full} đủ ý · ${p.selfC.part} thiếu ý · ${p.selfC.miss} chưa đúng</span></div>
          <div class="kpi"><span class="k">Trắc nghiệm</span><span class="v num">${p.tnOk}<small>/${p.tn.length}</small></span><span class="d">câu đúng</span></div>
          <div class="kpi"><span class="k">Bài biểu đồ</span><span class="v num">${p.hx.length}</span><span class="d">${p.hlAvg != null ? 'điểm TB ' + p.hlAvg.toFixed(1).replace('.', ',') : 'chưa làm'}</span></div></div>
        ${byU.length ? byU.map(x => `<details class="hsg-tip" ${x.rec.length ? 'open' : ''}><summary><b>Bài ${x.i + 1}. ${esc(x.u.title)}</b> <span class="muted">· ${x.rec.length}/${x.u.qs.length} câu · mở ${x.opens.length} lần${x.opens.length ? ', gần nhất ' + dtime(Math.max(...x.opens.map(a => a.ts))) : ''}</span></summary>
          ${x.rec.length ? `<div class="stack" style="gap:8px;margin-top:8px">${x.rec.map(a => { const qq = Q[a.qid]; return `<div class="hsgt-r"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><span><b>Câu ${qq.k + 1}</b> <span class="pill ${qq.q.tn || qq.q.items ? 'p-open' : 'p-review'} plain">${qq.q.items ? 'Đúng/sai' : qq.q.tn ? 'Trắc nghiệm' : TYPE[qq.q.type] || 'Tự luận'}</span> ${qq.q.items ? `<span class="pill ${a.ok ? 'p-good' : 'p-bad'} plain">${[...(a.choice || '')].filter((v, i) => v === qq.q.dkey[i]).length}/4 ý (chọn ${esc(a.choice || '?')})</span>` : qq.q.tn ? `<span class="pill ${a.ok ? 'p-good' : 'p-bad'} plain">${a.ok ? 'Đúng' : 'Sai'} (chọn ${esc(a.choice || '?')})</span>` : a.self ? `<span class="pill ${SELF[a.self][1]} plain">${SELF[a.self][0]}</span>` : '<span class="pill plain">Chưa tự đánh giá</span>'}</span><span class="muted" style="font-size:12px">${dtime(a.ts)}</span></div>
            <div class="muted" style="font-size:12.5px;margin:4px 0">${esc(strip(qq.q.q).slice(0, 220))}</div>${!qq.q.tn && !qq.q.items && a.text ? `<details><summary style="cursor:pointer;font-size:12.5px">Xem bài làm (${a.text.length} kí tự)</summary><div class="hsg-mine-t" style="margin-top:6px">${esc(a.text).replace(/\n/g, '<br>')}</div></details>` : ''}</div>`; }).join('')}</div>` : '<p class="muted" style="margin:6px 0 0">Đã mở bài, chưa làm câu nào.</p>'}</details>`).join('') : '<p class="muted">Em chưa mở bài ôn HSG nào.</p>'}
        ${p.hx.length ? `<h4 style="margin:14px 0 6px">Bài luyện biểu đồ đã làm</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Bài tập</th><th class="r">Điểm</th><th>Ngày</th></tr></thead><tbody>${p.hx.sort((a, b) => b.ts - a.ts).map(a => `<tr><td>${esc(strip(EXT[a.ex].task).slice(0, 120))}</td><td class="r num"><b>${(+a.score || 0).toFixed(1).replace('.', ',')}</b></td><td>${dfull(a.ts)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
      modal({ title: `${p.name} · ôn HSG khối ${g}`, wide: true, body });
    }
    paint();
  },
};
