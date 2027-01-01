// Phiếu học tập dùng chung: đọc nội dung từng bài (deck/spec), dựng 9 ô. Slide và bản in dùng đúng cùng một khung.
import { DO } from './doodle.js?v=20270102b';
export const NH = { 1: { c: '#e2393f', d: '#a51c22', s: '#fdebeb' }, 2: { c: '#f5b301', d: '#7d5600', s: '#fff4cf' }, 3: { c: '#1f9d57', d: '#0e6a37', s: '#e2f5e9' }, 4: { c: '#3fa9e4', d: '#0a629b', s: '#e0f2fc' } };
export const TEN = t => ({ 1: ['Em đoán trước', `${t.mo} phút`], 2: ['Câu hỏi của em', 'cùng lúc với ô 1'], 3: ['Việc cơ bản', `${t.o3} phút`], 4: ['Câu chốt của nhóm', `${t.o4} phút`], 5: ['Thử thách chuyên gia', `${t.o5} phút`], 6: ['Phòng tranh', `4 trạm, mỗi trạm ${t.tr} phút`], 7: ['Bảng tổng kết', `${t.o7} phút`], 8: ['Kiểm tra nhanh', `${t.o8} phút`], 9: ['Đóng bài', `${t.o9} phút`] });
export const NGAN = ['Đoán', 'Hỏi', 'Cơ bản', 'Câu chốt', 'Thử thách', 'Phòng tranh', 'Tổng kết', 'Kiểm tra', 'Đóng bài'];
// thời lượng theo số phút của bài: 45 phút gọn hơn 90 phút
export const GIO = m => { const g = m <= 60; const t = g ? { kd: 4, mo: 2, o3: 5, o4: 2, o5: 1, tr: 1.5, o7: 3, o8: 2, o9: 2 } : { kd: 6, mo: 3, o3: 6, o4: 3, o5: 2, tr: 3, o7: 5, o8: 4, o9: 3 }; t.vai = 1; t.day = 1; t.cg = t.vai + t.o3 + t.o4 + t.o5 + t.day; t.doi = g ? 10 : 20; t.pt = Math.round((t.tr * 240 + t.doi * 3) / 60); t.chot = m - t.kd - t.mo - t.cg - t.pt - t.o7 - t.o8 - t.o9; t.tr = String(t.tr).replace('.', ','); t.m = m; return t; };
// ---------- đọc nội dung ----------
export function doc(text) {
  const S = { g: {}, tr: {}, t: [], tf: [] }; let c = null, k = 0;
  for (const raw of text.trim().split('\n')) { const l = raw.trim(); if (!l) continue; const b = l.slice(1).trim(); let m;
    if ((m = l.match(/^([1-4]) (.+)$/))) { const [t, i, muc, sg] = m[2].split('|').map(x => x.trim()); c = S.g[m[1]] = { t, i: i || 'star', muc: (muc || '').match(/"[^"]+"|[^,"]+/g)?.map(x => x.trim()).filter(Boolean) || [], sg: sg || '', q: [], k: null, h: null }; }
    else if (/^M \d/.test(l)) S.m = +b; else if (/^H /.test(l)) S.hoi = b.split('|').map(x => x.trim()); else if (l[0] === '-') c.q.push(cau(b)); else if (l[0] === '+') c.k = cau(b); else if (l[0] === '!') c.h = cau(b);
    else if (l[0] === '@') S.tr[++k] = b.split(' / ').map(x => x.trim()); else if (l[0] === 'T') S.t.push(b.split('|').map(x => x.trim())); else if (l[0] === '?') { const [q, a] = b.split(' = '); const [d, ...w] = a.split(':'); S.tf.push([q, /^Đ/.test(d.trim()) ? 1 : 0, w.join(':').trim()]); } else if (l[0] === '*') S.ten7 = b; else throw new Error('Dòng lạ: ' + l); }
  return S;
}
function cau(b) { let fig = ''; b = b.replace(/\s*~(\w+)$/, (_, f) => { fig = f; return ''; }); const m = b.match(/^(.*?[?.:!)”]) = /), i = m ? m[1].length : /\[/.test(b) ? -1 : b.indexOf(' = '); const q = i < 0 ? b : b.slice(0, i), a = i < 0 ? '' : b.slice(i + 3).trim(); if (a[0] !== '|' && !/ → /.test(a) && /\[/.test(a)) return { q: b, a: '', loai: 'trong', fig }; const loai = a[0] === '|' ? 'bang' : / → /.test(a) ? 'chuoi' : a ? 'dong' : 'trong'; return { q, a, loai, fig }; }
// ---------- dựng khung ----------
const sm = (t, e, c) => `<svg viewBox="-1 -1 26 26" style="width:${e}em;color:${c}" aria-hidden="true"><path d="${DO.ic[t] || DO.ic.star}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const hinh = sm;
export function phieu(S, D, da) {                      // S: nội dung, D: {title, bai, sgk, hoi, tf, muc, fig, t}, da: có đáp án
  const W = a => Math.max(2.6, Math.min(15, a.length * .46 + 1)).toFixed(1);
  const F = (a, w = W(a)) => `<span class="f" style="min-width:${w}em">${da ? `<i>${a}</i>` : ''}</span>`, X = (a = '') => `<span class="f x">${da && a ? `<i>${a}</i>` : ''}</span>`, A = a => (da ? `<i class="a">${a}</i>` : '');
  const L = (n, a = '') => `<div class="ls" style="--n:${n}">${'<div></div>'.repeat(n)}${da && a ? `<i>${a}</i>` : ''}</div>`, soDong = a => Math.max(1, Math.min(3, Math.ceil(a.length / 88)));
  const nb = h => h.replace(/(<span class="f" style="[^"]*">(?:<i>[^<]*<\/i>)?<\/span>)([,.;:?)%])/g, '<span class="nw">$1$2</span>');
  const tr = s => s.replace(/\[([^\]]+)\]/g, (_, a) => F(a));
  const T9 = TEN(D.t), o = (k, body, them = '', ten) => nb(`<section class="o o${k}"><h4><b class="no">${k}</b><span>${ten || T9[k][0]}</span><small>${T9[k][1]}</small>${them}</h4>${body}</section>`);
  const bang = a => { const R = a.slice(1).split(' // ').map(r => r.split('|').map(x => x.trim())); const n = R[0].length, tat = R[0][0][0] === '^'; if (tat) R[0][0] = R[0][0].slice(1); return `<table class="tq">${R.map((r, i) => `<tr>${r.map((x, j) => (i ? `<td${j || tat ? '' : ' class="dau"'}>${j || tat ? (/^\*/.test(x) ? x.slice(1) : A(x)) : x.replace(/^\*/, '')}</td>` : `<th${tat ? ` style="width:${100 / n}%"` : j ? '' : ` style="width:${n > 4 ? 15 : 22}%"`}>${x}</th>`)).join('')}</tr>`).join('')}</table>`; };
  const chuoi = a => `<div class="cs">${a.split(' → ').map(x => (/^\*/.test(x) ? `<span>${x.slice(1)}</span>` : `<span class="oo">${A(x)}</span>`)).join('<em>→</em>')}</div>`;
  const hoi = (q, i, pre = '3') => { const nh = `<b>${pre}${'abcd'[i]}</b>`; if (q.loai === 'trong') return `<p class="y">${nh}<span class="dien">${tr(q.q)}</span></p>`; return `<p class="y">${nh}<span>${tr(q.q)}</span></p>${q.loai === 'bang' ? bang(q.a) : q.loai === 'chuoi' ? chuoi(q.a) : L(soDong(q.a), q.a)}`; };
  const P = { ten: T9 };
  P.o1 = () => o(1, `<table class="t1 t1x"><tr><th>Câu hỏi lớn của bài</th><th style="width:38%">Em đoán, trước khi học</th><th style="width:10%">Cuối giờ<br>đúng / sai</th></tr>${D.hoi.slice(0, 4).map((t, i) => `<tr><td><b class="so">${i + 1}</b>${t}</td><td></td><td></td></tr>`).join('')}</table>`);
  P.o2 = () => `<section class="o o2"><p class="n"><b class="no">2</b><span class="t2">Câu hỏi của em</span> <small>điều em muốn biết nhất về bài này</small> ${X()}</p></section>`;
  P.o3 = g => { const G = S.g[g], f = G.q.map(q => q.fig && D.fig?.(q.fig)).filter(Boolean); return o(3, `<div class="o3b ${f.length ? 'cohinh' : ''}"><div class="o3q">${G.q.map((q, i) => hoi(q, i)).join('')}</div>${f.length ? `<div class="o3h">${f.join('')}</div>` : ''}</div>`, G.sg ? `<em class="ct">SGK ${G.sg}</em>` : ''); };
  const dai = (k, q, n, them) => o(k, `<p>${q.q}</p>${q.loai === 'bang' ? bang(q.a) : q.loai === 'chuoi' ? chuoi(q.a) : L(n, q.a)}`, them);
  P.o4 = g => dai(4, S.g[g].k, 4, '<em class="ct">2 – 4 câu, có từ khoá, có dẫn chứng</em>'); P.o5 = g => dai(5, S.g[g].h, 2, '');
  const tram = g => `<div class="tr" style="--c:${NH[g].c};--d:${NH[g].d};--s:${NH[g].s}"><h5>${sm(S.g[g].i, 1.6, NH[g].d)}<span><b>Trạm ${g}</b> ${S.g[g].t}</span><em>${DO.sao.repeat(3)}</em></h5>${S.tr[g].map(x => `<p>${tr(x)}</p>`).join('')}</div>`;
  P.o6 = () => o(6, `<div class="g4">${[1, 2, 4, 3].map(tram).join('')}<div class="vong">${DO.vong}</div></div>`, '<em class="ct">nghe chuyên gia dạy lại, ghi vào đúng trạm, tô sao cho poster</em>');
  P.o7 = () => { const R = S.t, n = R[0].length; return o(7, `<table class="t7">${R.map((r, i) => (i ? `<tr class="h${Math.min(3, Math.ceil(Math.max(...r.slice(1).map(x => x.length)) / (n > 3 ? 26 : 46)))}"><td>${r[0]}</td>${r.slice(1).map(x => `<td>${/^\*/.test(x) ? x.slice(1) : A(x)}</td>`).join('')}</tr>` : `<tr><th style="width:${n > 3 ? 16 : 18}%">${r[0]}</th>${r.slice(1).map((x, j) => `<th class="h${j + 1}">${x}</th>`).join('')}</tr>`)).join('')}</table>`, '', S.ten7); };
  P.o8 = () => o(8, `${D.tf.map(([q, k], i) => `<p class="n df"><span>${i + 1}. ${q}</span><em><b class="k4 ${da && k ? 'dung' : ''}">Đ</b><b class="k4 ${da && !k ? 'dung' : ''}">S</b></em></p>`).join('')}<p class="n">Chọn một câu sai, sửa lại cho đúng: ${X(da ? (D.tf.find(x => !x[1]) || [])[2] || '' : '')}</p>`);
  P.o9 = () => o(9, `<div class="o9c"><p class="n">Em đạt mục tiêu số: ${D.muc.map((_, i) => `<b class="k4">${i + 1}</b>`).join('')} &nbsp; Xem lại ô 1, em đoán đúng ${F('', 2)}/${Math.min(4, D.hoi.length)} câu.</p><p class="n">Điều em nhớ nhất hôm nay: ${X()}</p></div>`);
  P.duong = hi => `<div class="dg9">${NGAN.map((t, i) => `${i === 5 ? '<u>lật mặt sau</u>' : ''}<span class="${hi.includes(i + 1) ? 'on' : ''}"><b class="no">${i + 1}</b>${t}</span>`).join('')}</div>`;
  P.truoc = g => { const G = S.g[g]; return `<section class="pg ph-o f${g}" style="--c:${NH[g].c};--d:${NH[g].d};--s:${NH[g].s};--nt:${g === 2 ? '#4a3300' : '#fff'}"><header class="hd2"><div class="h-l"><p class="tr0">Trường PT liên cấp Wellspring &nbsp;·&nbsp; ${D.sgk}</p><h1>${sm(G.i, 1.9, NH[g].c)}<span>Phiếu học tập nhóm ${g}</span></h1><p class="hs">${D.title}<br>Chuyên gia: ${G.t}</p><div class="nm2"><span>Họ tên</span>${X()}<span>Lớp</span>${F('', 5)}</div></div><div class="h-r">${DO.ghe[g]}<p>Khoanh ghế của em. Chữ cái là đội phòng tranh.</p></div></header>${P.duong([1, 2, 3, 4, 5])}${P.o1()}${P.o2()}${P.o3(g)}${P.o4(g)}${P.o5(g)}</section>`; };
  P.sau = g => `<section class="pg ph-o bk"><div class="ts2">${DO.kinh}<h1>Mặt sau: tổng kết bài</h1><p>Bạn nào cũng làm, cuối giờ nộp cho thầy cô.</p><span style="margin-left:auto">${g ? 'Nhóm ' + g : ''}</span></div>${P.duong([6, 7, 8, 9])}${P.o6()}${P.o7()}${P.o8()}${P.o9()}</section>`;
  return P;
}
// chữ trong biểu đồ to hơn để in ra giấy vẫn đọc được
const toHon = h => h.replace(/<text\b[^>]*>/g, m => m.replace(/font-size="([\d.]+)"/, (_, v) => `font-size="${Math.round(Math.max(v * 1.42, 21))}"`).replace(/ fill="([^"]+)"/, ' style="fill:$1"'));
// lấy dữ liệu có sẵn trong bài giảng: câu hỏi mở bài, mục tiêu, câu đúng sai, biểu đồ
export function tuBai(def, S) {
  const R = k => def.slides.filter(s => s.raw?.[0] === k).map(s => s.raw), hoi = (R('problem')[0]?.[2] || []).map(x => x[1]), goc = R('goals')[0]?.[1] || [], muc = goc.map(x => x[0]), m = +R('journey')[0]?.[1] || 45;
  let tf = S.tf.length ? S.tf : R('tf').flatMap(r => r[3]); { const d = tf.filter(x => x[1]), s = tf.filter(x => !x[1]); const c = [...s.slice(0, 2), ...d.slice(0, 2)]; if (c.length < 4) c.push(...tf.filter(x => !c.includes(x)).slice(0, 4 - c.length)); tf = tf.filter(x => c.includes(x)).slice(0, 4); }
  const hinhs = def.slides.flatMap(s => (s.raw && ['chart', 'mapF', 'mapS', 'mapW', 'charts', 'vn', 'split'].includes(s.raw[0]) || s.t === 'charts' || s.t === 'split' || s.t === 'map' ? [...s.body.matchAll(/<svg class="(?:ct|mp|map)[^"]*"[\s\S]*?<\/svg>/g)].map(x => x[0]) : []));
  const g = def.grade; return { title: def.title, hoi: S.hoi || hoi, muc: muc.length ? muc : ['', '', ''], tf, t: GIO(S.m || m), sgk: (g === 9 ? 'Lịch sử và Địa lí 9' : 'Địa lí ' + g) + (S.sgk ? ', SGK trang ' + S.sgk : ''), hinhs, fig: f => { const n = +f.replace(/\D/g, '') - 1; return hinhs[n] ? `<div class="bd${/<image/.test(hinhs[n]) ? ' bando' : ''}">${toHon(hinhs[n])}</div>` : ''; } };
}
