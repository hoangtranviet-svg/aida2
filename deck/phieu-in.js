// Trang xem, in phiếu học tập: phieu.html#9-03 (cả 4 nhóm), #9-03/2 (nhóm 2), #9-03/da (đáp án)
import { doc, phieu, tuBai } from './phieu.js?v=20270102a';
const $ = s => document.querySelector(s);
// chỉnh cỡ chữ cho vừa đúng một mặt A4; còn chỗ thì thêm dòng kẻ để học sinh viết
export function vuaTrang(p) {
  const K = [...p.children], H = p.clientHeight - 2, cs = getComputedStyle(p), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), gap = 5, need = () => K.reduce((s, c) => s + c.getBoundingClientRect().height, 0) + (K.length - 1) * gap + pad, mm = 96 / 25.4;
  let s = p.dataset.da ? 12.2 : 12.4; for (; s > 8.5; s -= .1) { p.style.fontSize = s.toFixed(2) + 'pt'; if (need() <= H) break; }
  if (!p.dataset.da) { const Ls = [...p.querySelectorAll('.o4 .ls,.o5 .ls,.o3 .ls')]; let i = 0, g = 0; while (Ls.length && g++ < 12) { const L = Ls[i % Ls.length], d = document.createElement('div'); L.prepend(d); if (need() > H) { d.remove(); if (++i >= Ls.length) break; continue; } i++; } }
  const du = (H - need()) / mm; if (du > 5) { const t = [...p.querySelectorAll('.t1 td,.tq td,.t7 td')]; const trs = [...new Set(t.map(x => x.parentElement))], add = Math.min(2.6, (du - 3) / Math.max(1, trs.length)) * mm; trs.forEach(r => { const h = r.getBoundingClientRect().height; r.style.height = h + add + 'px'; [...r.children].forEach(c => (c.style.height = h + add + 'px')); }); }
  p.dataset.co = s.toFixed(1); p.dataset.du = ((H - need()) / mm).toFixed(0);
}
export async function dung() {
  const [id, phan] = location.hash.slice(1).split('/'), V = new URL(import.meta.url).search; try {
    if (id === '10-18') { location.replace(`deck/files/10-18-${phan === 'da' ? 'phieu-dap-an' : phan ? 'phieu-nhom-' + phan : 'phieu-hoc-tap'}.pdf${V}`); return; }
    const [{ default: def }, { default: SP }] = await Promise.all([import(`./decks/${id}.js${V}`), import(`./spec/${id.split('-')[0]}.js${V}`)]); const S = doc(SP[id]), D = tuBai(def, S), A = phieu(S, D, phan === 'da');
    const gs = /^[1-4]$/.test(phan) ? [+phan] : [1, 2, 3, 4]; $('#to').innerHTML = gs.map(g => A.truoc(g) + (phan === 'da' ? '' : A.sau(g))).join('') + (phan === 'da' ? A.sau() : '');
    $('#ten').textContent = `${def.title} · ${phan === 'da' ? 'Đáp án phiếu' : 'Phiếu học tập'}`; document.title = $('#ten').textContent + ' – AIDA 2.0'; $('#loi').remove();
    $('#chon').innerHTML = [['', 'Cả 4 nhóm'], ['1', 'Nhóm 1'], ['2', 'Nhóm 2'], ['3', 'Nhóm 3'], ['4', 'Nhóm 4'], ['da', 'Đáp án']].map(([k, t]) => `<a href="#${id}${k ? '/' + k : ''}" class="${(phan || '') === k ? 'on' : ''}">${t}</a>`).join('');
    $('#tai').href = `deck/files/${id}-${phan === 'da' ? 'dap-an' : 'phieu-hoc-tap'}.pdf${V}`; $('#tai').download = `${phan === 'da' ? 'Dap-an-phieu' : 'Phieu-hoc-tap'}-${id}.pdf`; $('#in').onclick = () => print();
    await document.fonts.load("400 16px 'Patrick Hand'", 'Địa lí ơ'); await document.fonts.load('700 16px Mali', 'Địa lí ơ'); await document.fonts.ready; document.querySelectorAll('.pg').forEach(p => { if (phan === 'da') p.dataset.da = 1; vuaTrang(p); }); document.body.dataset.xong = 1;
  } catch (e) { console.error(e); $('#loi').textContent = 'Bài này chưa có phiếu học tập.'; document.body.dataset.xong = 'loi'; }
}
