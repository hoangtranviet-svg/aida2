// GV · Ngân hàng câu hỏi
import * as D from '../core/data.js?v=20261225g';
import { $, esc, toast, modal, uid, saveFile } from '../core/util.js?v=20261225g';
import { ic } from '../core/icons.js?v=20261225g';
import { allQ, modsOf, MOD, TYPE_NAME, LEVEL_NAME, OBJ, ERR } from '../core/qbank.js?v=20261225g';
import { qHTML, lvChip, objChip, confirmInline } from './parts.js?v=20261225g';
import { buildXlsx, toBlob } from '../lib/office.js?v=20261225g';
const VQ = (v => v ? '?v=' + v : '')(new URL(import.meta.url).searchParams.get('v'));

let F = { m: '', t: '', lv: '', q: '', src: 'bank' }; let open = null; let G0 = 0;
const strip = h => { const d = new DOMParser().parseFromString(String(h || '').replace(/<\/(p|li|td|th|h\d)>/g, ' </$1>'), 'text/html'); d.querySelectorAll('svg').forEach(x => x.remove()); return d.body.textContent.replace(/\s+/g, ' ').trim(); };
// câu hỏi học sinh giỏi của khối, đã gắn bài và mã mục tiêu (hsg/<khối>.json)
const HS = {};
const loadHS = g => (HS[g] ||= fetch(`hsg/${g}.json${VQ}`).then(r => r.json()).then(d => d.units.flatMap(u => u.qs.filter(q => q.code).map(q => ({ id: q.code, t: 'hsg', src: 'hsg', m: q.m, o: q.o, lv: q.lv, raw: q, unit: u.title, q: strip(q.lead || q.q) })))).catch(() => { delete HS[g]; return []; }));
const hsBody = q => { const r = q.raw; return `<div class="hsg-ans" style="margin-top:10px">${r.items ? `<ol type="a" style="margin:0 0 8px;padding-left:20px">${r.items.map((t, i) => `<li>${t} <b>[${r.dkey[i] === 'Đ' ? 'Đúng' : 'Sai'}]</b></li>`).join('')}</ol>` : r.tn ? `<div style="margin-bottom:8px">${Object.entries(r.opts).map(([l, t]) => `<div${l === r.key ? ' style="font-weight:700"' : ''}>${l}. ${esc(t)}</div>`).join('')}</div><b>Đáp án: ${r.key}</b>` : '<div class="hsg-ans-h">Đáp án mẫu (hướng dẫn chấm)</div>'}<div class="hsg-rich">${r.ans || r.exp || ''}</div></div>`; };

export default {
  title: 'Ngân hàng câu hỏi',
  onData: why => why.type === 'bank',
  async render(el, ctx) {
    const c = D.cls(); const G = c?.grade || 10; if (G !== G0) { G0 = G; F = { m: '', t: '', lv: '', q: '', src: 'bank' }; open = null; }
    const mods = modsOf(G); const BK = allQ(c).filter(q => (MOD[q.m]?.grade || 10) === G); const HQ = [10, 11, 12].includes(G) ? await loadHS(G) : [];
    const ALL = [...BK, ...HQ]; const COL = [['mc', 'Trắc nghiệm'], ['ds', 'Đúng/Sai'], ['tln', 'Trả lời ngắn'], ['tlu', 'Tự luận'], ...(HQ.length ? [['hsg', 'HSG']] : [])];
    const N = {}; ALL.forEach(q => { const r = N[q.m] ||= { n: 0, o: new Set() }; r[q.t] = (r[q.t] || 0) + 1; r.n++; r.o.add(q.o); });
    const sum = t => ALL.filter(q => q.t === t).length; const lv = l => ALL.filter(q => q.lv === l).length; const nObj = new Set(ALL.map(q => q.o)).size;
    el.innerHTML = `<div class="lead"><p>${ALL.length.toLocaleString('vi-VN')} câu hỏi Địa lí ${G}, xếp theo từng bài trong SGK và đánh mã theo ${nObj} mục tiêu. Bấm vào một bài để xem câu hỏi. Câu thầy cô tự thêm chỉ dùng trong lớp này.</p>
      <div class="acts"><button class="btn" id="exp">${ic('download')} Tải ngân hàng (Excel)</button><button class="btn" id="tpl">${ic('excel')} Tải mẫu nhập</button><button class="btn" id="imp">${ic('upload')} Nhập từ Excel</button><button class="btn pri" id="add">${ic('plus')} Thêm câu hỏi</button></div></div>
    <details class="hsg-tip bk-code"><summary>${ic('info')} Cách đọc mã câu hỏi</summary><p><b class="mono">DL${G}.${G === 10 ? '04' : '05'}.02-Q03</b> gồm: <b>DL${G}</b> là Địa lí ${G}; <b>${G === 10 ? '04' : '05'}</b> là ${G === 10 ? 'chương 4 của SGK' : 'Bài 5 trong SGK'}; <b>02</b> là mục tiêu (yêu cầu cần đạt) thứ hai; <b>Q03</b> là câu trắc nghiệm số 3 của mục tiêu đó. Kí hiệu dạng câu: <b>Q</b> trắc nghiệm, <b>DS</b> đúng/sai, <b>TL</b> trả lời ngắn, <b>TU</b> tự luận, <b>HS</b> câu ôn học sinh giỏi.</p><p>Mức độ hiện có: Biết ${lv('B')} câu, Hiểu ${lv('H')} câu, Vận dụng ${lv('V')} câu.</p></details>
    <div class="toolbar"><div class="search">${ic('search')}<input class="inp" id="fq" placeholder="Tìm theo nội dung hoặc mã" value="${esc(F.q)}"></div>
      <select class="inp" id="fm" aria-label="Chọn bài"><option value="">Tất cả các bài</option>${mods.map(m => `<option value="${m.code}" ${F.m === m.code ? 'selected' : ''}>${m.bai} – ${esc(m.title)}</option>`).join('')}</select>
      <select class="inp" id="ft" aria-label="Chọn dạng câu"><option value="">Mọi dạng</option>${COL.map(([k, v]) => `<option value="${k}" ${F.t === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <select class="inp" id="fl" aria-label="Chọn mức độ"><option value="">Mọi mức độ</option>${Object.entries(LEVEL_NAME).map(([k, v]) => `<option value="${k}" ${F.lv === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div id="list" class="stack"></div>`;
    const card = q => `<div class="card flat" style="padding:12px 14px">
        <div class="row bk-row"><div style="flex:1;min-width:0;cursor:pointer" data-toggle="${esc(q.id)}">
          <div class="row" style="gap:6px;margin-bottom:4px"><span class="mono bk-id">${esc(q.src === 'custom' ? q.o : q.id)}</span><span class="tag">${q.t === 'hsg' ? 'Ôn HSG' : TYPE_NAME[q.t]}</span>${q.src === 'custom' ? '<span class="pill p-open plain">Câu của lớp</span>' : ''}</div>
          <div style="font-size:14px">${esc(q.q.length > 200 && open !== q.id ? q.q.slice(0, 200) + '…' : q.q)}</div></div>
          <div class="row" style="gap:6px;flex-wrap:nowrap">${q.src === 'hsg' ? `<span class="tag">${LEVEL_NAME[q.lv]}</span>` : `<div class="seg" data-lv="${esc(q.id)}">${['B', 'H', 'V'].map(l => `<button type="button" class="${q.lv === l ? 'on' : ''}" data-v="${l}" data-tip="${LEVEL_NAME[l]}">${l}</button>`).join('')}</div>`}
          ${q.src === 'custom' ? `<button class="btn sm ghost" data-del="${esc(q.id)}" aria-label="Xoá">${ic('trash')}</button>` : ''}</div></div>
        ${open === q.id ? (q.t === 'hsg' ? (/<(table|img|svg)/.test(q.raw.q) ? `<div class="hsg-rich q-rich" style="margin-top:10px">${q.raw.q}</div>` : '') + hsBody(q) : `<div style="margin-top:12px">${qHTML(q, { no: '', mode: 'preview', ans: q.t === 'tlu' ? '' : q.k })}</div>`) : ''}</div>`;
    const TO = Object.fromEntries(['mc', 'ds', 'tln', 'tlu', 'hsg'].map((t, i) => [t, i]));
    const sortQ = L => L.slice().sort((a, b) => TO[a.t] - TO[b.t] || (a.id < b.id ? -1 : 1));
    const byObj = L => { const g = {}; L.forEach(q => (g[q.o] ||= []).push(q)); return Object.keys(g).sort().map(o => `<section class="bk-obj"><div class="bk-obj-h"><b class="mono">${o}</b><span>${esc(OBJ[o] || '')}</span><i>${g[o].length} câu</i></div>${sortQ(g[o]).map(card).join('')}</section>`).join(''); };
    const draw = () => {
      const s = F.q.trim().toLowerCase(); const on = F.m || F.t || F.lv || s; const box = $('#list');
      if (!on) {
        let ch = '';
        box.innerHTML = `<div class="tbl-wrap"><table class="tbl bk-tbl"><thead><tr><th>Bài</th>${COL.map(([, v]) => `<th class="r">${v}</th>`).join('')}<th class="r">Mục tiêu</th><th class="r">Tổng</th></tr></thead><tbody>${mods.map(m => { const r = N[m.code] || { n: 0, o: new Set() }; const h = m.chap !== ch ? `<tr class="bk-ch"><td colspan="${COL.length + 3}">${esc(m.chap)}</td></tr>` : ''; ch = m.chap;
          return h + `<tr class="click" data-m="${m.code}" tabindex="0"><td><b>${m.bai}.</b> ${esc(m.title)}</td>${COL.map(([t]) => `<td class="r num">${r[t] || '<span class="muted">0</span>'}</td>`).join('')}<td class="r num">${r.o.size}</td><td class="r num"><b>${r.n}</b></td></tr>`; }).join('')}
          <tr class="bk-sum"><td><b>Cả khối ${G}</b></td>${COL.map(([t]) => `<td class="r num"><b>${sum(t)}</b></td>`).join('')}<td class="r num"><b>${nObj}</b></td><td class="r num"><b>${ALL.length}</b></td></tr></tbody></table></div>`;
        box.querySelectorAll('[data-m]').forEach(tr => { const go = () => { F.m = tr.dataset.m; $('#fm').value = F.m; draw(); scrollTo({ top: 0 }); }; tr.onclick = go; tr.onkeydown = e => { if (e.key === 'Enter') go(); }; });
        return;
      }
      const L = ALL.filter(q => (!F.m || q.m === F.m) && (!F.t || q.t === F.t) && (!F.lv || q.lv === F.lv) && (!s || q.q.toLowerCase().includes(s) || q.o.toLowerCase().includes(s) || q.id.toLowerCase().includes(s)));
      const i = mods.findIndex(m => m.code === F.m); const m = mods[i];
      let left = 150; const groups = mods.filter(x => L.some(q => q.m === x.code));
      box.innerHTML = `<div class="row between bk-top"><button class="btn sm" id="bkAll">${ic('arrowL')} Danh sách bài</button><span class="muted" style="font-size:13px">${L.length} câu</span>${m ? `<span class="row" style="gap:6px"><button class="btn sm" id="bkP" ${i ? '' : 'disabled'}>Bài trước</button><button class="btn sm" id="bkN" ${i < mods.length - 1 ? '' : 'disabled'}>Bài sau</button></span>` : ''}</div>`
        + (L.length ? groups.map(x => { if (left <= 0) return ''; const g = L.filter(q => q.m === x.code).slice(0, left); left -= g.length; return `<div class="bk-les"><span class="eyebrow">${esc(x.chap)}</span><h2>${x.bai}. ${esc(x.title)}</h2></div>${byObj(g)}`; }).join('') : `<div class="empty">${ic('bank')}<b>Chưa có câu hỏi phù hợp</b><span>Thử bỏ bớt điều kiện lọc.</span></div>`)
        + (L.length > 150 ? '<p class="muted">Đang hiện 150 câu đầu. Chọn bài hoặc lọc thêm để thu hẹp.</p>' : '');
      $('#bkAll').onclick = () => { F = { m: '', t: '', lv: '', q: '', src: F.src }; open = null; ['#fm', '#ft', '#fl', '#fq'].forEach(x => ($(x).value = '')); draw(); };
      if (m) [['#bkP', -1], ['#bkN', 1]].forEach(([x, d]) => ($(x).onclick = () => { F.m = mods[i + d].code; $('#fm').value = F.m; open = null; draw(); scrollTo({ top: 0 }); }));
      box.querySelectorAll('[data-toggle]').forEach(d => (d.onclick = () => { open = open === d.dataset.toggle ? null : d.dataset.toggle; const y = scrollY; draw(); scrollTo({ top: y }); }));
      box.querySelectorAll('.seg[data-lv] button').forEach(b => (b.onclick = () => { D.act.setLevel(b.parentElement.dataset.lv, b.dataset.v); toast('Đã đổi mức độ', 'check'); }));
      box.querySelectorAll('[data-del]').forEach(b => (b.onclick = () => confirmInline(b, 'Xoá?', () => D.act.delQuestion(b.dataset.del))));
    };
    draw();
    $('#fq').oninput = e => { F.q = e.target.value; draw(); };
    [['#fm', 'm'], ['#ft', 't'], ['#fl', 'lv']].forEach(([s, k]) => ($(s).onchange = e => { F[k] = e.target.value; open = null; draw(); }));
    $('#add').onclick = () => editor();
    $('#exp').onclick = () => { const rows = L => mods.flatMap(m => { const g = L.filter(q => q.m === m.code); return [...new Set(g.map(q => q.o))].sort().flatMap(o => sortQ(g.filter(q => q.o === o))); }).map(q => { const m = MOD[q.m]; const r = q.raw; const a = q.a || q.st || (r?.tn ? ['A', 'B', 'C', 'D'].map(k => r.opts[k]) : r?.items ? r.items.map(strip) : []);
        const key = q.t === 'mc' ? 'ABCD'[q.k] : q.t === 'ds' ? q.k.map(x => x ? 'Đ' : 'S').join('') : q.t === 'tln' ? `${q.k} ${q.unit || ''}`.trim() : q.t === 'tlu' ? q.rubric.map(x => `${x.d} (${String(x.p).replace('.', ',')} đ)`).join('\n') : r.tn ? r.key : r.items ? r.dkey : strip(r.ans);
        return [q.id, m?.bai || '', m?.title || '', q.o, OBJ[q.o] || '', LEVEL_NAME[q.lv] || '', q.t === 'hsg' ? 'Ôn HSG' : TYPE_NAME[q.t], q.h ? strip(q.h) : q.q, a[0] || '', a[1] || '', a[2] || '', a[3] || '', key, q.t === 'hsg' ? strip(r.exp) : q.x || '']; });
      const HD = ['Mã câu', 'Bài', 'Tên bài', 'Mã mục tiêu', 'Yêu cầu cần đạt', 'Mức độ', 'Dạng', 'Câu hỏi', 'A / a', 'B / b', 'C / c', 'D / d', 'Đáp án', 'Giải thích']; const W = [18, 8, 30, 13, 40, 11, 14, 60, 24, 24, 24, 24, 40, 50];
      const sh = [{ name: 'Ngân hàng chung', header: true, freeze: 'B2', widths: W, rows: [HD, ...rows(BK)] }]; if (HQ.length) sh.push({ name: 'Ôn HSG', header: true, freeze: 'B2', widths: W, rows: [HD, ...rows(HQ)] });
      saveFile(`Ngan_hang_cau_hoi_Dia_li_${G}.xlsx`, toBlob(buildXlsx(sh), 'xlsx')); };
    $('#tpl').onclick = () => saveFile('Mau_ngan_hang_cau_hoi_AIDA.xlsx', toBlob(buildXlsx([{ name: 'Câu hỏi', header: true, freeze: 'A2', widths: [8, 11, 13, 6, 60, 22, 22, 22, 22, 9, 40], rows: [HEAD,
      ['mc', 'DL10.B09', 'DL10.04.04', 'B', 'Gió Đông cực thổi từ', 'áp cao cực về áp thấp ôn đới', 'áp thấp ôn đới về áp cao cực', 'áp cao cận chí tuyến về xích đạo', 'xích đạo về áp cao cận chí tuyến', 'A', 'Gió luôn thổi từ áp cao về áp thấp.'],
      ['ds', 'DL10.B09', 'DL10.04.02', 'H', 'Cho thông tin về nhiệt độ không khí.', 'Nhiệt độ giảm dần từ xích đạo về cực.', 'Lên cao nhiệt độ tăng.', 'Lục địa có biên độ nhiệt lớn hơn đại dương.', 'Đại dương nóng lên nhanh hơn lục địa.', 'ĐSĐS', ''],
      ['tln', 'DL10.B19', 'DL10.08.08', 'V', 'Tỉ suất sinh thô 20‰, tử thô 7‰. Tỉ suất gia tăng tự nhiên là bao nhiêu %?', '', '', '', '', '1,3', 'Đơn vị: %'],
      ['tlu', 'DL10.B12', 'DL10.05.09', 'H', 'Trình bày tác động của dòng biển nóng, lạnh đến khí hậu ven bờ.', 'Dòng biển nóng làm khí hậu ấm, ẩm, mưa nhiều (0,5)', 'Dòng biển lạnh làm khí hậu khô, ít mưa (0,5)', '', '', '', 'Ghi mỗi ý chấm vào một cột A–D, điểm trong ngoặc']] }]), 'xlsx'));
    $('#imp').onclick = () => importDialog(c);
  },
};

const HEAD = ['Dạng (mc/ds/tln/tlu)', 'Module', 'Mã mục tiêu', 'Mức (B/H/V)', 'Câu hỏi / dẫn', 'A / ý a / ý chấm 1', 'B / ý b / ý chấm 2', 'C / ý c / ý chấm 3', 'D / ý d / ý chấm 4', 'Đáp án', 'Giải thích'];

function fromRow(r) {
  const [t, m, o, lv, q, A, B, C, Dd, k, x] = r.map(v => String(v ?? '').trim());
  if (!['mc', 'ds', 'tln', 'tlu'].includes(t) || !q || !OBJ[o] || !MOD[m]) return null;
  const base = { id: uid('q'), t, m, o, lv: ['B', 'H', 'V'].includes(lv) ? lv : 'H', q, x, s: null };
  if (t === 'mc') { const kk = 'ABCD'.indexOf(k.toUpperCase()); if (kk < 0) return null; return { ...base, a: [A, B, C, Dd], k: kk, e: [0, 1, 2, 3].map(i => i === kk ? null : 'E27') }; }
  if (t === 'ds') { const s = k.toUpperCase().replace(/\s/g, ''); if (s.length !== 4) return null; return { ...base, st: [A, B, C, Dd], k: [...s].map(ch => ch === 'Đ' || ch === 'D' || ch === 'T'), e: [null, null, null, null] }; }
  if (t === 'tln') return k ? { ...base, k, tol: 0, unit: (x.match(/Đơn vị:\s*(.+)/) || [])[1] || '' } : null;
  const rub = [A, B, C, Dd].filter(Boolean).map(d => { const p = parseFloat(((d.match(/\(([\d.,]+)\)\s*$/) || [])[1] || '0.25').replace(',', '.')); return { d: d.replace(/\(([\d.,]+)\)\s*$/, '').trim(), p, kw: d.toLowerCase().split(/[,;]/).map(s => s.trim()).filter(s => s.length > 3).slice(0, 4) }; });
  return { ...base, rubric: rub };
}

function importDialog(c) {
  const m = modal({ title: 'Nhập câu hỏi từ Excel', wide: true, body: `<div class="stack"><p class="muted">Mở tệp mẫu, điền câu hỏi, chọn toàn bộ các dòng (không gồm dòng tiêu đề) rồi dán vào ô dưới. Mã mục tiêu phải đúng theo bảng mã hoá (ví dụ DL10.04.03).</p>
    <textarea class="inp mono" id="ta" rows="10" placeholder="Dán các dòng từ Excel vào đây"></textarea><div id="rs" class="muted"></div></div>`, foot: '<button class="btn pri" id="ok">Thêm vào ngân hàng</button>' });
  const ta = m.el.querySelector('#ta');
  const parse = () => ta.value.split('\n').filter(l => l.trim()).map(l => fromRow(l.split('\t')));
  ta.oninput = () => { const r = parse(); m.el.querySelector('#rs').textContent = `${r.filter(Boolean).length} câu hợp lệ · ${r.filter(x => !x).length} dòng lỗi`; };
  m.el.querySelector('#ok').onclick = () => { const r = parse().filter(Boolean); r.forEach(q => D.act.saveQuestion(q)); m.close(); toast(`Đã thêm ${r.length} câu hỏi`, 'check'); };
}

function editor() {
  let t = 'mc';
  const m = modal({ title: 'Thêm câu hỏi', wide: true, body: `<div class="stack" style="gap:12px">
    <div class="row"><label class="field" style="flex:1;min-width:150px"><span>Dạng câu</span><select class="inp" id="t">${Object.entries(TYPE_NAME).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
      <label class="field" style="flex:2;min-width:200px"><span>Module</span><select class="inp" id="m">${modsOf(D.cls()?.grade).map(x => `<option value="${x.code}">${x.bai} – ${esc(x.title)}</option>`).join('')}</select></label>
      <label class="field" style="flex:1;min-width:120px"><span>Mức độ</span><select class="inp" id="lv"><option value="B">Biết</option><option value="H">Hiểu</option><option value="V">Vận dụng</option></select></label></div>
    <label class="field"><span>Mã mục tiêu</span><select class="inp mono" id="o"></select></label>
    <label class="field"><span>Câu hỏi / phần dẫn</span><textarea class="inp" id="q" rows="3"></textarea></label>
    <div id="body"></div>
    <label class="field"><span>Giải thích đáp án</span><textarea class="inp" id="x" rows="2"></textarea></label><div class="err-msg" id="er"></div></div>`, foot: '<button class="btn pri" id="ok">Lưu câu hỏi</button>' });
  const E = s => m.el.querySelector(s);
  const objs = () => { const md = MOD[E('#m').value]; const chap = md?.code; const pre = Object.keys(OBJ).filter(o => o.startsWith('DL' + (D.cls()?.grade || 10) + '.')); E('#o').innerHTML = pre.map(o => `<option value="${o}">${o} – ${esc(OBJ[o].slice(0, 90))}</option>`).join(''); const first = allQ(D.cls()).find(q => q.m === chap)?.o; if (first) E('#o').value = first; };
  const body = () => { t = E('#t').value; E('#body').innerHTML = t === 'mc' ? `<div class="grid g2" style="gap:8px">${'ABCD'.split('').map((l, i) => `<label class="field"><span>Phương án ${l}</span><input class="inp" data-a="${i}"></label>`).join('')}</div><label class="field" style="margin-top:8px;max-width:200px"><span>Đáp án đúng</span><select class="inp" id="k">${'ABCD'.split('').map((l, i) => `<option value="${i}">${l}</option>`).join('')}</select></label>`
    : t === 'ds' ? `<div class="stack" style="gap:8px">${'abcd'.split('').map((l, i) => `<div class="row" style="flex-wrap:nowrap"><b class="mono">${l})</b><input class="inp" data-a="${i}" placeholder="Nhận định ${l}"><select class="inp" data-k="${i}" style="width:100px"><option value="1">Đúng</option><option value="0">Sai</option></select></div>`).join('')}</div>`
    : t === 'tln' ? `<div class="row"><label class="field"><span>Đáp án (số)</span><input class="inp mono" id="k" placeholder="13,4"></label><label class="field"><span>Sai số cho phép</span><input class="inp mono" id="tol" value="0"></label><label class="field"><span>Đơn vị</span><input class="inp" id="unit" placeholder="°C"></label></div>`
    : `<div class="stack" style="gap:8px"><span class="lab">Các ý chấm (mỗi dòng: nội dung | điểm)</span><textarea class="inp" id="rub" rows="4" placeholder="Nêu đúng nguyên nhân do sức hút của Mặt Trăng, Mặt Trời | 0,5&#10;Nêu đúng thời điểm triều cường | 0,5"></textarea></div>`; };
  E('#m').onchange = objs; E('#t').onchange = body; objs(); body();
  E('#ok').onclick = () => {
    const q = { id: uid('q'), t, m: E('#m').value, o: E('#o').value, lv: E('#lv').value, q: E('#q').value.trim(), x: E('#x').value.trim(), s: null };
    if (!q.q) { E('#er').textContent = 'Nhập nội dung câu hỏi.'; return; }
    if (t === 'mc') { q.a = [...m.el.querySelectorAll('[data-a]')].map(i => i.value.trim()); q.k = +E('#k').value; q.e = q.a.map((_, i) => i === q.k ? null : 'E27'); if (q.a.some(a => !a)) { E('#er').textContent = 'Nhập đủ 4 phương án.'; return; } }
    if (t === 'ds') { q.st = [...m.el.querySelectorAll('[data-a]')].map(i => i.value.trim()); q.k = [...m.el.querySelectorAll('[data-k]')].map(s => s.value === '1'); q.e = [null, null, null, null]; if (q.st.some(a => !a)) { E('#er').textContent = 'Nhập đủ 4 nhận định.'; return; } }
    if (t === 'tln') { q.k = E('#k').value.trim(); q.tol = parseFloat(E('#tol').value.replace(',', '.')) || 0; q.unit = E('#unit').value.trim(); if (!q.k) { E('#er').textContent = 'Nhập đáp án.'; return; } }
    if (t === 'tlu') { q.rubric = E('#rub').value.split('\n').filter(l => l.trim()).map(l => { const [d, p] = l.split('|'); return { d: d.trim(), p: parseFloat(String(p || '0.25').replace(',', '.')) || .25, kw: d.toLowerCase().split(/[,;]| và /).map(s => s.trim()).filter(s => s.length > 3).slice(0, 4) }; }); if (!q.rubric.length) { E('#er').textContent = 'Nhập ít nhất một ý chấm.'; return; } }
    D.act.saveQuestion(q); m.close(); toast('Đã thêm câu hỏi vào ngân hàng của lớp', 'check');
  };
}
