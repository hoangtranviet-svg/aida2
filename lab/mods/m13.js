// 3D-13 · Bài 13 – Thực hành: Phân tích chế độ nước của sông Hồng
import { THREE } from '../core.js?v=20261223k';
import { v3, fbm, lerp, smooth, clamp, mixC, terrain, plant, scatter, sunlight, waterMat, cloud, precip } from '../gfx.js?v=20261223k';
import { rbox, house, field, boat } from '../kit.js?v=20261223k';

// Lưu lượng nước trung bình tháng của sông Hồng tại trạm Sơn Tây (m³/s) và lượng mưa trung bình tháng ở Hà Nội (mm)
// Số liệu tham khảo dùng phổ biến trong SGK Địa lí (NXB Giáo dục Việt Nam).
const Q = [1318, 1100, 914, 1071, 1893, 4692, 7986, 9246, 6690, 4122, 2813, 1746];
const R = [18.6, 26.2, 43.8, 90.1, 188.5, 239.9, 288.2, 318.0, 265.4, 130.7, 43.4, 23.4];
const QTB = Q.reduce((a, b) => a + b, 0) / 12;          // ≈ 3 633 m³/s
const fmt = v => Math.round(v).toLocaleString('vi-VN');
const SQ = 0.6 / 1000, SR = 1 / 70;                      // tỉ lệ chiều cao cột

export default {
  id: '3D-13', code: 'DL10.B13', title: 'Thực hành: Chế độ nước sông Hồng',
  objectives: [
    { c: 'DL10.05.03', t: 'Trình bày được chế độ nước của một con sông cụ thể' },
    { c: 'DL10.05.02', t: 'Phân tích các nhân tố ảnh hưởng tới chế độ nước sông' },
    { c: 'DL10.05.11', t: 'Phân tích bản đồ, hình vẽ, số liệu về thuỷ quyển' },
  ],
  sources: [
    { t: 'Số liệu lưu lượng trạm Sơn Tây và lượng mưa Hà Nội – SGK Địa lí, NXB Giáo dục Việt Nam (số liệu tham khảo)', u: 'https://hanhtrangso.nxbgd.vn/' },
    { t: 'SGK Địa lí 10 – Kết nối tri thức, Bài 13', u: 'https://hanhtrangso.nxbgd.vn/' },
    { t: 'USGS – Streamflow and the Water Cycle', u: 'https://www.usgs.gov/special-topics/water-science-school/science/streamflow-and-water-cycle' },
  ],
  view: { pos: [2, 6.5, 15], target: [1.2, 2.2, 0] },
  steps: [
    { title: 'Bảng số liệu', html: '<p>Mô hình dựng biểu đồ 3D từ <b>lưu lượng nước trung bình tháng của sông Hồng tại trạm Sơn Tây</b> (m³/s). Mỗi cột là một tháng.</p><table style="width:100%;font-size:12.5px;border-collapse:collapse">' +
        '<tr><td><b>Tháng</b></td>' + Q.map((_, i) => `<td style="text-align:center">${i + 1}</td>`).join('') + '</tr>' +
        '<tr><td><b>Q</b></td>' + Q.map(v => `<td style="text-align:center;font-size:11px">${v}</td>`).join('') + '</tr></table>' +
        '<div class="tip">Kéo thanh <b>Tháng</b> trong mục điều khiển để xem mực nước sông thay đổi ở mặt cắt bên phải.</div>',
      enter: a => { a.fly([2.4, 6, 18.6], [2.5, 2.3, 0]); a.state.showRain(false); } },
    { title: 'Lưu lượng trung bình năm', html: '<p>Lưu lượng trung bình năm = tổng lưu lượng 12 tháng ÷ 12</p><p style="text-align:center"><b>43 591 ÷ 12 ≈ 3 633 m³/s</b></p><p>Dải màu cam là mức trung bình năm. Theo quy ước, <b>tháng có lưu lượng lớn hơn trung bình năm thuộc mùa lũ</b>, nhỏ hơn thuộc mùa cạn.</p>',
      enter: a => { a.fly([-1.6, 4.4, 13.6], [-1.2, 2.6, 0]); a.state.pulseMean(); } },
    { title: 'Mùa lũ và mùa cạn', html: '<ul><li><b>Mùa lũ: tháng 6 – 10</b> (5 tháng), đỉnh lũ vào <b>tháng 8</b> (9 246 m³/s).</li><li><b>Mùa cạn: tháng 11 – 5</b> (7 tháng), cạn nhất vào <b>tháng 3</b> (914 m³/s).</li><li>Chênh lệch lưu lượng tháng lớn nhất và nhỏ nhất gấp khoảng <b>10 lần</b> → chế độ nước phân mùa rõ rệt.</li></ul>',
      enter: a => { a.fly([1.8, 5.4, 18], [2.5, 2.4, 0]); a.state.colorSeason(true); } },
    { title: 'Vì sao có chế độ nước như vậy?', html: '<p>Bật <b>Lượng mưa</b> để so sánh. Sông Hồng được cấp nước chủ yếu bởi <b>nước mưa</b>; lưu vực chịu ảnh hưởng của gió mùa:</p><ul><li>Mùa hạ mưa nhiều (tháng 5 – 10) → mùa lũ trùng mùa mưa.</li><li>Mùa đông ít mưa → mùa cạn.</li><li>Lũ lớn nhất vào tháng 8 cùng lúc lượng mưa lớn nhất.</li></ul><p>Ngoài ra: <b>hồ thuỷ điện Hoà Bình, Sơn La</b> điều tiết lũ; <b>rừng đầu nguồn</b> bị chặt phá làm lũ lên nhanh, mùa cạn càng cạn.</p>',
      enter: a => { a.fly([2.8, 5, 17.8], [2.5, 2.3, 0]); a.state.showRain(true); } },
    { title: 'Vận dụng', html: '<p>Tổng lượng nước sông Hồng chảy qua trạm Sơn Tây trong một năm:</p><p style="text-align:center"><b>3 633 m³/s × 31 536 000 s ≈ 114,6 tỉ m³</b></p><p>Hãy tự tính lượng nước chảy qua trong <b>riêng tháng 8</b> (31 ngày) và so sánh với tháng 3.</p><div class="tip">Gợi ý: Q × số ngày × 86 400 giây.</div>',
      enter: a => { a.fly([2.4, 6, 18.6], [2.5, 2.3, 0]); } },
  ],
  tasks: [
    { id: 'peak', text: 'Kéo thanh Tháng đến <b>tháng có lũ lớn nhất</b>.' },
    { id: 'low', text: 'Tìm <b>tháng cạn nhất</b> trên thanh Tháng.' },
    { id: 'mean', text: 'Bấm vào <b>mức lưu lượng trung bình năm</b> (dải màu cam).' },
    { id: 'rain', text: 'Bật <b>lượng mưa</b> để so sánh mùa mưa và mùa lũ.' },
  ],

  async setup(api) {
    const { scene, state } = api; sunlight(api, { pos: [5, 12, 9], power: 2.4, area: 16 });
    // khung biểu đồ
    const X0 = -7; scene.add(rbox(13, .18, 2.2, 0x3a536c, [X0 + 5.5, -.09, 0], { r: .07 })); const pn = new THREE.Mesh(new THREE.PlaneGeometry(12.8, 6.5), new THREE.MeshBasicMaterial({ color: 0x16304a, transparent: true, opacity: .8, depthWrite: false })); pn.position.set(X0 + 5.5, 3.2, -1); pn.userData.noShadow = true; scene.add(pn);
    for (let v = 0; v <= 10000; v += 2000) { const y = v * SQ; const l = new THREE.Mesh(new THREE.BoxGeometry(12.6, .014, .014), new THREE.MeshBasicMaterial({ color: 0x4d6c88 })); l.position.set(X0 + 5.5, y, -.97); l.userData.noShadow = true; scene.add(l); api.label(fmt(v), { cls: 'sm plain', pos: v3(X0 - 1.35, y, -.9) }); }
    api.label('m³/s', { cls: 'sm', pos: v3(X0 - 1.3, 6.6, -.9) });
    // cột lưu lượng
    const bars = Q.map((q, i) => {
      const m = rbox(.62, q * SQ, .7, 0x5a9fd6, [X0 + i, q * SQ / 2, 0], { r: .04, rough: .4 }); m.material = m.material.clone(); scene.add(m);
      api.label('T' + (i + 1), { cls: 'sm plain', pos: v3(X0 + i, -.5, 1.1) });
      api.hotspot(m, { title: `Tháng ${i + 1}`, html: `Lưu lượng trung bình: <b>${fmt(q)} m³/s</b> (${q > QTB ? 'cao hơn' : 'thấp hơn'} trung bình năm → <b>${q > QTB ? 'mùa lũ' : 'mùa cạn'}</b>).<br>Lượng mưa ở Hà Nội: ${String(R[i]).replace('.', ',')} mm.`, id: 'bar' + (i + 1) });
      return m;
    });
    // cột lượng mưa (ẩn lúc đầu)
    const rainG = new THREE.Group(); scene.add(rainG); R.forEach((r, i) => rainG.add(rbox(.26, Math.max(.05, r * SR), .26, 0x57c98c, [X0 + i + .3, Math.max(.05, r * SR) / 2, .62], { r: .03, rough: .4 })));
    const rainLbl = api.label('Lượng mưa Hà Nội (mm) – cột xanh lá', { cls: 'sm', pos: v3(X0 + 2.4, 5.4, -.6) });
    // mức trung bình năm
    const meanM = new THREE.Mesh(new THREE.BoxGeometry(12.6, .05, 1.5), new THREE.MeshBasicMaterial({ color: 0xffa63d, transparent: true, opacity: .75, toneMapped: false })); meanM.position.set(X0 + 5.5, QTB * SQ, 0); meanM.userData.noShadow = true; scene.add(meanM);
    const meanInfo = { title: 'Lưu lượng trung bình năm', html: '≈ <b>3 633 m³/s</b>. Các tháng có cột vượt lên trên dải cam thuộc <b>mùa lũ</b> (tháng 6 – 10).', id: 'mean', onPick: () => api.done('mean') };
    api.hotspot(meanM, meanInfo); api.label('Trung bình năm ≈ 3 633 m³/s', { cls: 'warm', pos: v3(X0 + 1.6, QTB * SQ + .55, .7), from: v3(X0 + 1.6, QTB * SQ, .7), onClick: meanInfo });

    // ===== khối cắt lòng sông có đê hai bên =====
    const sec = new THREE.Group(); sec.position.set(9.4, 0, 0); sec.scale.setScalar(.92); scene.add(sec); const W = 7, D = 6, F = D / 2, cxz = z => .28 * Math.sin(z * .8);
    const h = (x, z) => { const d = Math.abs(x - cxz(z)); let y = .22 + .06 * fbm(x * 1.5, z * 1.5); if (d < 1.62) y = lerp(.12, 1.75, smooth(.35, 1.5, d)) + .1 * (fbm(x * 2, z * 1.2) - .5); else { y = 1.72; } const dk = Math.exp(-((d - 2.15) ** 2) / .09); y = lerp(d < 1.62 ? y : 1.7 + .05 * fbm(x, z), 2.3, dk); if (d > 2.15) y = Math.max(1.62 + .04 * fbm(x * 2, z * 2), 2.3 * dk + 1.62 * (1 - dk)); return y; };
    const land = terrain({ w: W, d: D, nx: 130, nz: 90, h, scale: 1.8, amp: .32, color: (x, z, y, s) => { const d = Math.abs(x - cxz(z)); return d < 1.35 ? mixC([.62, .5, .34], [.77, .66, .46], fbm(x * 2, z * 2)) : y > 2.2 ? [.72, .67, .58] : mixC([.38, .57, .27], [.29, .47, .21], fbm(x * 2, z * 2)); }, layers: [{ c: 0x7a5536, kind: 'soil', scale: 2.4, y: (x, z, t) => t - .3 }, { c: 0xb08a5c, kind: 'soil', scale: 1.6, y: (x, z, t) => Math.min(t - .35, .1 + .06 * Math.sin(x * 2)) }, { c: 0x8a867f, kind: 'rock', scale: 1, y: () => -.75 }] }); sec.add(land);
    const wm = waterMat(api, { color: 0x4a9bd8, deep: 0x2a6fa8, opacity: .9, flow: [0, .6], scale: 1.6 }), NZ = 40, NX = 14, wg = new THREE.PlaneGeometry(1, 1, NX, NZ).rotateX(-Math.PI / 2), wp = wg.attributes.position; const water = new THREE.Mesh(wg, wm); water.frustumCulled = false; water.userData.noCast = true; sec.add(water);
    const fg = new THREE.BufferGeometry(), fp = new Float32Array(41 * 6), fi = []; for (let i = 0; i < 40; i++) { const a = i * 2; fi.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } fg.setIndex(fi); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); const fm = new THREE.MeshStandardMaterial({ color: 0x3f8fd0, transparent: true, opacity: .8, roughness: .3, side: THREE.DoubleSide, depthWrite: false }); const ff = new THREE.Mesh(fg, fm); ff.frustumCulled = false; ff.userData.noCast = true; sec.add(ff);
    const span = (lv, z) => { const c = cxz(z); let a = 0; while (a < 2.1 && h(c + a, z) < lv) a += .03; let b = 0; while (b < 2.1 && h(c - b, z) < lv) b += .03; return [c - b, c + a]; };
    const setWater = lv => { for (let j = 0; j <= NZ; j++) { const z = lerp(-F, F, j / NZ), [a, b] = span(lv, z); for (let i = 0; i <= NX; i++) wp.setXYZ(j * (NX + 1) + i, lerp(a - .06, b + .06, i / NX), lv, z * .999); } wp.needsUpdate = true; wg.computeVertexNormals(); const [a, b] = span(lv, F); for (let i = 0; i <= 40; i++) { const x = lerp(a, b, i / 40); fp.set([x, lv, F + .006, x, Math.min(lv, h(x, F)), F + .006], i * 6); } fg.attributes.position.needsUpdate = true; fg.computeVertexNormals(); };
    [[-2.95, 1.1, .3], [-2.95, -.4, .1], [3, -1.7, -.2]].forEach(([x, z, r]) => { const b = house(); b.scale.setScalar(.62); b.position.set(x, 1.63, z); b.rotation.y = r + Math.PI / 2; sec.add(b); }); sec.add(plant('rice', scatter(420, { x0: 2.55, x1: 3.45, z0: -.9, z1: 2.9, h, gap: .1, s: [.7, 1], seed: 3 })), plant('rice', scatter(160, { x0: -3.45, x1: -2.6, z0: 1.8, z1: 2.9, h, gap: .1, s: [.7, 1], seed: 5 })), plant('broad', scatter(9, { x0: -3.4, x1: -2.6, z0: -2.9, z1: -1, h, gap: .42, s: [.45, .6], seed: 7 })), plant('palm', scatter(4, { x0: 2.6, x1: 3.4, z0: -2.9, z1: -2.2, h, gap: .4, s: [.5, .62], seed: 2 })), plant('grass', scatter(150, { x0: -2.4, x1: 2.6, z0: -2.95, z1: 2.95, h, ok: (x, z) => { const d = Math.abs(x - cxz(z)); return d > 1.45 && d < 2.05; }, gap: .13, s: [.4, .7], seed: 9 })));
    const bt = boat(); bt.scale.setScalar(.95); sec.add(bt); const cls = [[-1.1, 5.6, -1, 2.6], [1.5, 5.8, -.4, 2.4]].map(([x, y, z, w], i) => { const c = cloud({ w, h: .6, d: 1.5, n: 20, seed: i + 6, dark: .35 }); c.position.set(x, y, z); sec.add(c); return c; }); const rn = precip(api, { w: 5.5, d: 4.4, h: 3.4, n: 260, floor: 0 }); rn.position.set(0, 2, 0); sec.add(rn);
    const lvlLbl = api.label('', { cls: 'cold', pos: v3(0, 3.7, F), parent: sec }); api.label('Mặt cắt lòng sông', { cls: 'sm', pos: v3(0, -1.15, F + .1), parent: sec }); api.label('Đê', { cls: 'sm', pos: v3(3, 3, F - .3), from: v3(2.35, 2.35, F - .3), parent: sec });
    // vật trôi theo dòng nước
    const flowN = 26, flow = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 10, 8).scale(1, .5, 2.2), new THREE.MeshBasicMaterial({ color: 0xf2faff, transparent: true, opacity: .8 }), flowN); flow.userData.noShadow = true; flow.frustumCulled = false; sec.add(flow); const fd = Array.from({ length: flowN }, (_, i) => ({ x: ((i * .618) % 1) * 2 - 1, z: (i * .37) % 1 })), m4 = new THREE.Matrix4();
    state.month = 1; state.level = 0;
    const setMonth = mo => {
      state.month = mo; const q = Q[mo - 1];
      bars.forEach((b, i) => { b.material.emissive.setHex(i === mo - 1 ? 0xff9a2e : 0x000000); b.material.emissiveIntensity = i === mo - 1 ? .55 : 0; });
      lvlLbl.element.innerHTML = `Tháng ${mo}: <b>${fmt(q)} m³/s</b>`;
      api.readout(`<b>Tháng ${mo}</b><br>Lưu lượng: ${fmt(q)} m³/s<br>Lượng mưa Hà Nội: ${String(R[mo - 1]).replace('.', ',')} mm<br><b>${q > QTB ? 'Mùa lũ' : 'Mùa cạn'}</b>`);
      const wet = R[mo - 1] / 318; rn.userData.rate?.(wet < .12 ? 0 : wet); rn.visible = wet >= .12; cls.forEach(c => { c.userData.setDark(wet * .75); c.userData.setOpacity?.(.35 + .65 * wet); });
      if (mo === 8) api.done('peak'); if (mo === 3) api.done('low');
    };
    let lastLv = -1; const cA = new THREE.Color(0x4a9bd8), cB = new THREE.Color(0xb0704a);
    api.onTick((dt, t) => {
      const q = Q[state.month - 1]; const target = .5 + Math.sqrt(q / 9246) * 2.05; state.level += (target - state.level) * Math.min(1, dt * 3); const lv = state.level;
      if (Math.abs(lv - lastLv) > .004) { lastLv = lv; setWater(lv); const k = smooth(.15, .8, q / 9246); wm.color.lerp(cA.clone().lerp(cB, k), .25); fm.color.copy(wm.color); }
      const sp = .3 + q / 9246 * 1.6; bt.position.set(cxz(.2) + .1, lv - .05, .2); bt.rotation.y = Math.PI / 2; bt.rotation.z = Math.sin(t * 1.6) * .03;
      for (let i = 0; i < flowN; i++) { const d = fd[i]; d.z = (d.z + dt * sp * .22) % 1; const z = lerp(-F + .1, F - .1, d.z), [a, b] = span(lv, z); m4.makeTranslation((a + b) / 2 + d.x * (b - a) * .42, lv + .03, z); flow.setMatrixAt(i, m4); } flow.instanceMatrix.needsUpdate = true;
    });
    // trạng thái điều khiển từ các bước
    state.showRain = v => { state.fromStep = true; api.set('rain', v); state.fromStep = false; };
    const paintSeason = v => { bars.forEach((b, i) => b.material.color.setHex(v ? (Q[i] > QTB ? 0x2f7fe0 : 0xa9c9e6) : 0x5a9fd6)); api.legend(v ? [{ c: '#2f7fe0', t: 'Mùa lũ (Q > TB năm)' }, { c: '#a9c9e6', t: 'Mùa cạn' }, { c: '#ffa63d', t: 'Lưu lượng TB năm' }] : null); };
    state.colorSeason = v => api.set('season', v);
    state.pulse = 0; state.pulseMean = () => { state.pulse = 3; };
    api.onTick(dt => { if (state.pulse > 0) { state.pulse -= dt; meanM.material.opacity = state.pulse > 0 ? .45 + .4 * Math.abs(Math.sin(state.pulse * 3)) : .75; } });
    api.heading('Điều khiển');
    api.slider('month', 'Tháng', { min: 1, max: 12, step: 1, value: 1, format: v => 'Tháng ' + v }, setMonth);
    api.toggle('rain', 'Lượng mưa (Hà Nội)', false, v => { rainG.visible = v; rainLbl.visible = v; if (v && !state.fromStep) api.done('rain'); });
    api.toggle('season', 'Tô màu mùa lũ – mùa cạn', false, paintSeason);
    let play = null;
    api.toggle('play', 'Tự chạy qua 12 tháng', false, v => { clearInterval(play); if (v) play = setInterval(() => api.set('month', state.month % 12 + 1), 1100); });
  },
};
