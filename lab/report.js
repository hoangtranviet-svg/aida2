// Khung dùng chung cho bài thực hành “Viết báo cáo” (Bài 32, Bài 38):
// các tấm bảng 3D là các bước viết báo cáo, ở giữa là biểu đồ số liệu mẫu, kèm ô tự tính.
import { THREE, vec, boxM, cylM, rbox, bars, stage } from './kit.js?v=20261223a';

export const REPORT_STEPS = [
  ['Chọn đề tài', 'Chọn vấn đề cụ thể, vừa sức, có nguồn tư liệu; đặt tên đề tài ngắn gọn, rõ phạm vi (không gian, thời gian).'],
  ['Xây dựng đề cương', 'Lập dàn ý: <b>Mở đầu</b> (lí do chọn đề tài, mục tiêu) – <b>Nội dung</b> (vai trò, tình hình phát triển, phân bố, nguyên nhân, hạn chế) – <b>Kết luận</b> (đánh giá, đề xuất) – <b>Tài liệu tham khảo</b>.'],
  ['Thu thập tư liệu', 'Tìm số liệu, bản đồ, hình ảnh từ nguồn tin cậy (niên giám thống kê, báo cáo của tổ chức quốc tế, SGK, báo chính thống); ghi lại nguồn.'],
  ['Xử lí và trình bày số liệu', 'Chọn lọc, tính toán (tỉ trọng, tốc độ tăng trưởng…), lập bảng, vẽ biểu đồ phù hợp; rút ra nhận xét.'],
  ['Viết và trình bày báo cáo', 'Viết theo đề cương, lời văn khoa học, có dẫn chứng số liệu; trình bày ngắn gọn bằng trang chiếu, kết hợp bản đồ, biểu đồ; trả lời câu hỏi của người nghe.'],
];

// opts: { rows, series, unit, scale, axisMax, axisStep, outline (html), calc: {label, answer, tol, ok, hint}, chartTitle, onBar(r,s) }
// mặt bảng: số thứ tự, tên bước, hình vẽ minh hoạ
function boardTex(i, t) {
  const c = document.createElement('canvas'); c.width = 584; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 584, 384); x.fillStyle = '#e4572e'; x.beginPath(); x.arc(66, 66, 40, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 48px Inter,Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i + 1, 66, 69);
  x.fillStyle = '#1c2f42'; x.textAlign = 'left'; x.font = '700 36px Inter,Arial,sans-serif'; const w = t.split(' '), L = ['']; w.forEach(q => { const k = L.length - 1; if (x.measureText(L[k] + ' ' + q).width > 420) L.push(q); else L[k] = (L[k] + ' ' + q).trim(); }); L.forEach((q, k) => x.fillText(q, 126, 66 + (k - (L.length - 1) / 2) * 42)); x.strokeStyle = '#d9cfb8'; x.lineWidth = 3; x.beginPath(); x.moveTo(30, 130); x.lineTo(554, 130); x.stroke();
  const P = (a, col = '#2f6f9f', lw = 9) => { x.strokeStyle = col; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.beginPath(); a.forEach(([u, v], k) => (k ? x.lineTo(u, v) : x.moveTo(u, v))); x.stroke(); }, R = (u, v, a, b, col) => { x.fillStyle = col; x.fillRect(u, v, a, b); };
  if (i === 0) { x.strokeStyle = '#f0a42e'; x.lineWidth = 11; x.beginPath(); x.arc(292, 228, 58, .75 * Math.PI, 2.25 * Math.PI); x.stroke(); P([[252, 270], [262, 306], [322, 306], [332, 270]], '#f0a42e'); P([[266, 330], [318, 330]], '#5c6f80'); P([[276, 236], [292, 252], [312, 222]], '#e4572e', 8); [[-1, 0], [-.7, -.7], [0, -1], [.7, -.7], [1, 0]].forEach(([a, b]) => P([[292 + a * 84, 226 + b * 78], [292 + a * 108, 226 + b * 98]], '#f0a42e', 7)); }
  if (i === 1) ['Mở đầu', 'Nội dung', 'Kết luận', 'Tài liệu tham khảo'].forEach((q, k) => { R(60, 160 + k * 52, 22, 22, ['#2f8fd0', '#e4572e', '#2fa36b', '#8a63c9'][k]); x.fillStyle = '#33475a'; x.font = '600 30px Inter,Arial,sans-serif'; x.fillText(q, 104, 173 + k * 52); P([[390, 173 + k * 52], [530, 173 + k * 52]], '#d3dbe2', 8); });
  if (i === 2) { [[90, '#2f8fd0', 170], [140, '#e4572e', 150], [190, '#2fa36b', 176], [240, '#f0a42e', 160]].forEach(([u, c2, h]) => { R(u, 345 - h, 42, h, c2); R(u + 8, 345 - h + 22, 26, 9, '#fff'); }); x.strokeStyle = '#33475a'; x.lineWidth = 12; x.beginPath(); x.arc(420, 228, 56, 0, 7); x.stroke(); P([[461, 270], [508, 322]], '#33475a', 16); P([[60, 350], [524, 350]], '#b9a789', 6); }
  if (i === 3) { P([[84, 158], [84, 340], [500, 340]], '#33475a', 6); [70, 110, 90, 150].forEach((h, k) => R(120 + k * 92, 338 - h, 52, h, ['#8cc5ea', '#5aa9dc', '#2f8fd0', '#1f6fae'][k])); P([[146, 240], [238, 208], [330, 222], [422, 168]], '#e4572e', 8); }
  if (i === 4) { P([[70, 160], [330, 160], [330, 310], [70, 310], [70, 160]], '#33475a', 8); R(110, 236, 34, 56, '#5aa9dc'); R(160, 206, 34, 86, '#2f8fd0'); R(210, 222, 34, 70, '#2fa36b'); R(260, 190, 34, 102, '#e4572e'); P([[200, 312], [160, 350]], '#33475a', 8); P([[200, 312], [240, 350]], '#33475a', 8); x.fillStyle = '#e9bd95'; x.beginPath(); x.arc(440, 200, 28, 0, 7); x.fill(); x.fillStyle = '#2f7fc0'; x.beginPath(); x.moveTo(392, 350); x.quadraticCurveTo(396, 242, 440, 240); x.quadraticCurveTo(484, 242, 488, 350); x.fill(); P([[404, 270], [356, 226]], '#2f7fc0', 14); }
  const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 8; return q;
}
export function reportScene(api, opts) {
  const { scene, state } = api;
  stage(api, { bg: 0x13212f });
  scene.add(boxM(34, .12, 20, 0x1b344a, [0, -.07, 0]));
  // các tấm bảng các bước
  const boards = []; let next = 0;
  REPORT_STEPS.forEach(([t, h], i) => {
    const x = (i - 2) * 3.5, g = new THREE.Group(); g.position.set(x, 0, -3.4 + Math.abs(i - 2) * .55); g.rotation.y = -(i - 2) * .13; scene.add(g);
    for (const k of [-1, 1]) g.add(cylM(.045, .055, 3.4, 0x9b7450, [k * 1.25, 1.7, -.1])); g.add(rbox(3.1, 2.1, .1, 0x9b7450, [0, 2.3, 0], { r: .03 }));
    const tx = boardTex(i, t); const m0 = new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }); const board = new THREE.Mesh(new THREE.PlaneGeometry(2.92, 1.92), m0); board.position.set(0, 2.3, .056); g.add(board); const num = board;
    api.label(`${i + 1}. ${t}`, { cls: 'sm', pos: vec(0, 3.75, 0), parent: g });
    const info = () => {
      let msg = h;
      if (state.order) { if (i === next) { next++; board.material.color.setHex(0xb9f0b4); msg = `✓ Đúng thứ tự (bước ${i + 1}).<br>` + h; if (next === REPORT_STEPS.length) { api.done('order'); api.toast('Em đã sắp xếp đúng 5 bước viết báo cáo!'); } } else if (i > next) { msg = `✗ Chưa đúng thứ tự – trước đó cần làm bước khác.<br>` + h; } }
      return { title: `Bước ${i + 1}: ${t}`, html: msg, id: 'b' + i };
    };
    api.hotspot(g, info); boards.push({ g, board });
  });
  // biểu đồ số liệu mẫu
  const C = new THREE.Group(); C.position.set(0, 0, 3.4); scene.add(C);
  C.add(rbox(opts.rows.length * 1.6 + 1, .2, 2.2, 0x2c4d6b, [0, .1, 0], { r: .06 }));
  const ch = bars(api, { rows: opts.rows, series: opts.series, scale: opts.scale, gap: 1.6, w: .55, depth: .55, parent: C, axisMax: opts.axisMax, axisStep: opts.axisStep, unit: opts.unit, info: opts.info });
  ch.group.position.y = .2;
  api.label(opts.chartTitle, { cls: 'sm', pos: vec(0, -.75, 1.9), parent: C });
  api.legend(opts.series.map(s => ({ t: s.t, c: '#' + s.c.toString(16).padStart(6, '0') })));
  // điều khiển
  api.heading('Luyện tập');
  api.toggle('order', 'Thử thách: bấm 5 tấm bảng theo đúng thứ tự', false, v => { state.order = v; next = 0; boards.forEach(b => b.board.material.color.setHex(0xffffff)); if (v) api.toast('Bấm lần lượt các tấm bảng từ bước đầu tiên'); });
  api.toggle('outline', 'Xem đề cương mẫu', false, v => { api.readout(v ? opts.outline : null); if (v && state.ready) api.done('outline'); });
  if (opts.calc) {
    const box = document.createElement('div'); box.className = 'ctl';
    box.innerHTML = `<label><span>${opts.calc.label}</span></label><div style="display:flex;gap:6px"><input inputmode="decimal" placeholder="Nhập kết quả" style="flex:1;min-width:0;padding:7px 9px;border-radius:8px;border:1px solid #ccc;font:inherit"><button type="button" style="padding:7px 12px;border-radius:8px">Kiểm tra</button></div><div class="fb" style="font-size:12.5px;margin-top:6px"></div>`;
    api.controlsBox.append(box);
    box.querySelector('button').onclick = () => { const v = parseFloat(box.querySelector('input').value.replace(/\s/g, '').replace(',', '.')); const ok = Math.abs(v - opts.calc.answer) <= opts.calc.tol; const fb = box.querySelector('.fb'); fb.innerHTML = isNaN(v) ? 'Em hãy nhập một số.' : ok ? '✓ ' + opts.calc.ok : 'Chưa đúng. ' + opts.calc.hint; fb.style.color = ok ? '#1e8e5a' : '#c0392b'; api.track('control', { id: 'calc', value: v, ok }); if (ok) api.done('calc'); };
  }
  state.ready = true;
  return { boards, chart: ch };
}
