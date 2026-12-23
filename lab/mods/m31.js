// 3D-31 · Bài 31 – Tác động của công nghiệp đối với môi trường, phát triển năng lượng tái tạo, định hướng phát triển công nghiệp
import { plantGeo } from '../gfx.js?v=20261223g';
import { THREE, vec, mat, boxM, cylM, mesh, factory, turbine, solar, building, house, forest, water, stage, emitter, rng, fmtN, island, greenery, civic, rbox, plaza } from '../kit.js?v=20261223g';

// IPCC AR5 WGIII, Annex III: phát thải vòng đời trung vị (g CO2 tương đương / kWh)
const EF = { coal: 820, gas: 490, solar: 48, wind: 11, hydro: 24 };

export default {
  id: '3D-31', code: 'DL10.B31', title: 'Công nghiệp và môi trường, năng lượng tái tạo',
  objectives: [
    { c: 'DL10.11.05', t: 'Tác động của công nghiệp đối với môi trường; sự cần thiết phát triển năng lượng tái tạo' },
    { c: 'DL10.11.03', t: 'Định hướng phát triển công nghiệp trong tương lai' },
  ],
  sources: [
    { t: 'IPCC AR5 WGIII (2014), Annex III – Technology-specific cost and performance parameters', u: 'https://www.ipcc.ch/report/ar5/wg3/', n: 'hệ số phát thải vòng đời' },
    { t: 'IEA – Renewables', u: 'https://www.iea.org/energy-system/renewables' },
    { t: 'SGK Địa lí 10 – Kết nối tri thức, Bài 31', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Mô phỏng giả định nguồn điện hoá thạch gồm 60% than, 40% khí; nguồn tái tạo gồm mặt trời, gió, thuỷ điện chia đều. Số liệu chỉ để so sánh mức phát thải tương đối.',
  view: { pos: [0, 9, 17], target: [0, 1, 0] },
  steps: [
    { title: 'Công nghiệp tác động đến môi trường', html: '<ul><li><b>Không khí</b>: khói bụi, SO₂, NOₓ, CO₂ từ nhà máy nhiệt điện, luyện kim, xi măng → ô nhiễm không khí, <b>mưa axit</b>, tăng hiệu ứng nhà kính.</li><li><b>Nước</b>: nước thải chưa xử lí làm ô nhiễm sông, hồ, biển.</li><li><b>Đất</b>: chất thải rắn, chất thải nguy hại.</li><li>Khai thác làm <b>cạn kiệt tài nguyên</b>, thay đổi cảnh quan.</li></ul><div class="tip">Bấm vào khói nhà máy nhiệt điện và dòng nước thải.</div>',
      enter: a => { a.fly([-7, 9, 16], [-4, 1.5, 0]); } },
    { title: 'Giải pháp giảm tác động', html: '<ul><li>Lắp hệ thống <b>lọc bụi, xử lí khí thải</b>, <b>xử lí nước thải</b> tập trung.</li><li>Đổi mới công nghệ sạch, tiết kiệm năng lượng; tái chế, kinh tế tuần hoàn.</li><li>Quy hoạch khu công nghiệp xa khu dân cư, có vành đai cây xanh.</li></ul><div class="tip">Bật các giải pháp ở mục điều khiển và quan sát dòng sông.</div>',
      enter: a => { a.fly([-2, 8, 13], [-2, 0, 1]); } },
    { title: 'Vì sao phải phát triển năng lượng tái tạo?', html: '<ul><li>Nhiên liệu hoá thạch (than, dầu, khí) <b>có hạn</b>, đang cạn dần.</li><li>Đốt nhiên liệu hoá thạch là nguồn phát thải khí nhà kính lớn nhất → <b>biến đổi khí hậu</b>.</li><li>Năng lượng tái tạo (mặt trời, gió, thuỷ năng, sinh khối, địa nhiệt, thuỷ triều) <b>sạch, vô tận</b>, phân bố rộng, góp phần bảo đảm an ninh năng lượng.</li></ul><div class="tip">Kéo thanh <b>Tỉ trọng điện tái tạo</b> và đọc lượng phát thải.</div>',
      enter: a => { a.fly([5, 8, 14], [4, 1, 0]); } },
    { title: 'Định hướng phát triển công nghiệp', html: '<ul><li>Phát triển <b>công nghiệp xanh</b>, các-bon thấp; tăng tỉ trọng năng lượng tái tạo.</li><li>Ứng dụng công nghệ cao, tự động hoá, trí tuệ nhân tạo.</li><li>Sử dụng tiết kiệm, hiệu quả tài nguyên; tái chế chất thải.</li></ul>',
      enter: a => { a.fly([0, 11, 18], [0, 1, 0]); } },
  ],
  tasks: [
    { id: 'acid', text: 'Bấm vào <b>khói</b> của nhà máy nhiệt điện than.' },
    { id: 'water', text: 'Bật <b>xử lí nước thải</b> để làm sạch dòng sông.' },
    { id: 'renew', text: 'Tăng điện tái tạo tới khi phát thải giảm <b>hơn một nửa</b>.' },
    { id: 'wind', text: 'Bấm vào một <b>tua-bin gió</b>.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    stage(api, { bg: 0xa8d4ef });
    const SK = [[0x3f8fd8, 0x7f7a6c], [0x9ccdf0, 0xb2a88f], [0xdceef8, 0xd2c6a8]].map(q => q.map(c => new THREE.Color(c)));
    scene.add(water(150, 110, { color: 0x2b78b8, y: -.34 })); scene.add(island(28, 16, { color: 0x7fb25c, h: .8 }));
    scene.add(greenery(28, 16, { n: 90, y: .02, s: [.5, .85], avoid: [[-11.6, -1, -5.6, -.6], [-2.6, -.4, -8, 8], [-6, -2.4, 1.2, 6.4], [.6, 5.6, 3.8, 7.4], [.8, 5.4, -7, -4.4], [5.6, 13.4, -6.4, 5.4], [-12.6, -6.6, 2.4, 6]] }));
    // nhà máy nhiệt điện than
    const plant = new THREE.Group(); plant.position.set(-7, 0, -3); scene.add(plant);
    plant.add(plaza(8.4, 3.6).translateX(1.6)); { const q = civic('plant'); q.scale.setScalar(1.12); plant.add(q); }
    const towers = []; for (let i = 0; i < 2; i++) { const t = new THREE.Mesh(new THREE.LatheGeometry(Array.from({ length: 21 }, (_, k) => { const y = k / 20; return new THREE.Vector2(.62 + .43 * Math.pow(Math.abs(1 - y * 1.28), 1.7), y * 2.5); }), 56), mat(0xdfe2e4, { side: THREE.DoubleSide, rough: .9 })); t.position.set(2.7 + i * 1.95, 0, .1); plant.add(t); towers.push(t); }
    plant.add(cylM(.15, .25, 4.2, 0xd9d4ca, [-1, 2.1, -.5])); for (const y of [2.7, 3.3, 3.9]) plant.add(cylM(.178 - (y - 2.7) * .017, .186 - (y - 2.7) * .017, .26, 0xd2473a, [-1, y, -.5]));
    const smk = [emitter(api, plant, vec(-1, 4.3, -.5), { color: 0x555555, n: 22, rise: 1.6, spread: .9, size: .35 }), emitter(api, plant, vec(2.7, 2.55, .1), { color: 0xf2f2f2, n: 12, rise: 1, spread: .4, size: .4 }), emitter(api, plant, vec(4.65, 2.55, .1), { color: 0xf2f2f2, n: 12, rise: 1, spread: .4, size: .4 })];
    for (const [x, z, k] of [[-2.7, 1.1, 1], [-2.1, 1.5, .7], [-3.2, .6, .75]]) { const q = new THREE.Mesh(plantGeo('rock'), mat(0x33373d, { rough: .8 })); q.scale.set(5.6 * k, 6.5 * k, 5.4 * k); q.position.set(x, -.04, z); plant.add(q); }
    const smokeInfo = { title: 'Khói thải nhà máy nhiệt điện than', html: 'Chứa bụi, SO₂, NOₓ và CO₂. SO₂, NOₓ kết hợp hơi nước tạo <b>mưa axit</b> làm hại cây trồng, ăn mòn công trình; CO₂ làm tăng <b>hiệu ứng nhà kính</b>.', id: 'acid', onPick: () => api.done('acid') };
    const smokeHit = mesh(new THREE.SphereGeometry(1.4, 10, 8), 0x000000, [-1, 5.6, -.5], { opacity: .001 }); smokeHit.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); smokeHit.userData.noShadow = true; plant.add(smokeHit);
    api.hotspot(smokeHit, smokeInfo); api.hotspot(plant, smokeInfo);
    api.label('Nhiệt điện than', { cls: 'sm warm', pos: vec(-7, 4.3, -1.4), onClick: smokeInfo });
    // nhà máy xả nước thải + sông
    const riv = water(1.4, 15.9, { color: 0x3a8fd8, flow: [0, .6] }); riv.position.set(-1.5, .01, 0); scene.add(riv);
    const pcv = document.createElement('canvas'); pcv.width = 64; pcv.height = 256; { const x = pcv.getContext('2d'); const g1 = x.createLinearGradient(0, 0, 0, 256); g1.addColorStop(0, 'rgba(62,46,30,0)'); g1.addColorStop(.06, 'rgba(62,46,30,.96)'); g1.addColorStop(.6, 'rgba(84,64,42,.8)'); g1.addColorStop(1, 'rgba(110,90,60,.45)'); x.fillStyle = g1; x.fillRect(0, 0, 64, 256); } const plume = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 5.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pcv), transparent: true, depthWrite: false })); plume.position.set(-1.5, .092, 5.05); plume.userData.noShadow = true; plume.renderOrder = 2; scene.add(plume);
    const fac = factory(api, { roof: 0x8e44ad, chimneys: 1 }); fac.position.set(-4, 0, 2.6); scene.add(fac);
    const pipe = cylM(.08, .08, 1.6, 0x555555, [-2.6, .15, 2.6]); pipe.rotation.z = Math.PI / 2; scene.add(pipe);
    const wInfo = () => ({ title: 'Nước thải công nghiệp', html: state.wt ? 'Nước thải đã qua <b>trạm xử lí</b> trước khi xả ra sông → sông sạch hơn, cá tôm sinh sống được.' : 'Nước thải <b>chưa xử lí</b> chứa hoá chất, kim loại nặng → ô nhiễm sông, ảnh hưởng sức khoẻ người dân vùng hạ lưu.' });
    api.hotspot(plume, wInfo); api.hotspot(fac, wInfo); api.label('Nước thải', { cls: 'sm', pos: vec(-1.5, .9, 3.6), onClick: wInfo });
    const wtp = new THREE.Group(); wtp.position.set(-3.2, 0, 5); scene.add(wtp); for (let i = 0; i < 2; i++) { wtp.add(cylM(.5, .52, .3, 0xb9c1c6, [i * 1.1, .15, 0], { seg: 48 }), cylM(.43, .43, .02, 0x3fbf9a, [i * 1.1, .305, 0], { rough: .15, seg: 48 }), boxM(.94, .03, .05, 0xf0c040, [i * 1.1, .34, 0])); }
    // dân cư
    [[1.5, 5], [2.6, 5.6], [3.6, 4.8], [1.8, 6.4]].forEach(([x, z]) => { const h = house(); h.position.set(x, 0, z); scene.add(h); });
    [[1.8, -5.5, 2.8], [3, -5.8, 3.6], [4.2, -5.4, 2.4]].forEach(([x, z, h]) => { const b = building({ h }); b.position.set(x, 0, z); scene.add(b); });
    const trees = forest(16, 5, 3, { seed: 3 }); trees.position.set(-9.5, 0, 4.2); scene.add(trees);
    // năng lượng tái tạo
    const RE = new THREE.Group(); scene.add(RE); const turbs = []; const panels = [];
    for (let i = 0; i < 6; i++) { const t = turbine(api, { h: 2.6 }); t.position.set(7 + (i % 3) * 2, 0, -5 + Math.floor(i / 3) * 2.4); RE.add(t); turbs.push(t); api.hotspot(t, { title: 'Điện gió', html: 'Tua-bin biến động năng của gió thành điện. Phát thải vòng đời rất thấp (khoảng 11 g CO₂/kWh). Việt Nam có tiềm năng điện gió lớn ở ven biển Nam Trung Bộ, Nam Bộ.', id: 'wind', onPick: () => api.done('wind') }); }
    for (let i = 0; i < 4; i++) { const p = solar({ rows: 2, cols: 3 }); p.position.set(7.4 + (i % 2) * 2.8, 0, 1.4 + Math.floor(i / 2) * 2); RE.add(p); panels.push(p); api.hotspot(p, { title: 'Điện mặt trời', html: 'Tấm pin quang điện biến ánh sáng mặt trời thành điện. Việt Nam có số giờ nắng cao, nhất là Nam Trung Bộ và Nam Bộ.' }); }
    api.label('Năng lượng tái tạo', { cls: 'sm cold', pos: vec(9, 4, -3) });
    // tính phát thải
    state.r = 0; state.wt = false; state.filter = false;
    const update = () => {
      const r = state.r / 100; const fossil = (.6 * EF.coal + .4 * EF.gas); const ren = (EF.solar + EF.wind + EF.hydro) / 3; const I = (1 - r) * fossil + r * ren; const base = fossil;
      smk[0].rate((1 - r) * (state.filter ? .5 : 1)); smk[1].rate(1 - r); smk[2].rate(1 - r);
      turbs.forEach((t, i) => { t.visible = i < Math.ceil(r * 6) || r > .02 && i === 0; t.userData.setSpeed(1.2 + r * 2); }); panels.forEach((p, i) => (p.visible = i < Math.ceil(r * 4)));
      { const q = 1 - Math.min(1, r * 1.2 + (state.filter ? .3 : 0)); api.dome?.userData.set(...SK.map(([a, b]) => a.clone().lerp(b, q))); }
      riv.material.color.setHex(state.wt ? 0x3a8fd8 : 0x4f86a0); plume.visible = !state.wt; wtp.visible = state.wt;
      api.readout(`<b>Cơ cấu nguồn điện</b>: hoá thạch ${Math.round((1 - r) * 100)}% · tái tạo ${Math.round(r * 100)}%<br>Phát thải: <b>${fmtN(I, 0)} g CO₂/kWh</b> (giảm ${fmtN((1 - I / base) * 100, 0)}% so với 100% hoá thạch)`);
      if (state.ready && I < base / 2) api.done('renew');
    };
    api.heading('Năng lượng');
    api.slider('r', 'Tỉ trọng điện tái tạo', { min: 0, max: 100, step: 5, value: 0, format: v => v + '%' }, v => { state.r = v; update(); });
    api.heading('Giải pháp môi trường');
    api.toggle('wt', 'Xử lí nước thải tập trung', false, v => { state.wt = v; update(); if (v && state.ready) api.done('water'); });
    api.toggle('filter', 'Lọc bụi, xử lí khí thải', false, v => { state.filter = v; update(); });
    api.legend([{ c: '#555555', t: 'Khói bụi, khí thải' }, { c: '#4a3b2a', t: 'Nước thải chưa xử lí' }, { c: '#5dade2', t: 'Năng lượng tái tạo' }]);
    state.ready = true; update();
  },
};
