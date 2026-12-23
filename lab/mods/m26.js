// 3D-26 · Bài 26 – Tổ chức lãnh thổ nông nghiệp, một số vấn đề phát triển nông nghiệp hiện đại, định hướng tương lai
import { THREE, vec, mat, boxM, cylM, mesh, house, field, forest, factory, truck, road, cow, crowd, water, solar, stage, rng, collector, civic, island, greenery, rbox, plant, scatter } from '../kit.js?v=20261223i';

const LEVELS = [
  ['farm', 'Trang trại', [6, 5, 7], [0, 0, 0]],
  ['complex', 'Thể tổng hợp nông nghiệp', [10, 14, 17], [1, 0, 0]],
  ['region', 'Vùng nông nghiệp', [0, 56, 50], [0, 0, 2]],
];

export default {
  id: '3D-26', code: 'DL10.B26', title: 'Tổ chức lãnh thổ nông nghiệp và nông nghiệp hiện đại',
  objectives: [
    { c: 'DL10.10.05', t: 'Vai trò, đặc điểm các hình thức tổ chức lãnh thổ nông nghiệp' },
    { c: 'DL10.10.06', t: 'Vấn đề phát triển nông nghiệp hiện đại' },
    { c: 'DL10.10.02', t: 'Định hướng phát triển nông nghiệp trong tương lai' },
  ],
  sources: [
    { t: 'SGK Địa lí 10 – Kết nối tri thức, Bài 26', u: 'https://hanhtrangso.nxbgd.vn/' },
    { t: 'FAO – Climate-smart agriculture', u: 'https://www.fao.org/climate-smart-agriculture/en/' },
  ],
  note: 'Cảnh mô hình là lãnh thổ giả định, phóng to – thu nhỏ để so sánh quy mô ba hình thức tổ chức.',
  view: { pos: [6, 5, 7], target: [0, 0, 0] },
  steps: [
    { title: 'Tổ chức lãnh thổ nông nghiệp', html: '<p>Là sự sắp xếp, phối hợp các đối tượng nông nghiệp trên một lãnh thổ nhằm sử dụng hợp lí các điều kiện tự nhiên, kinh tế – xã hội, đem lại hiệu quả cao về kinh tế, xã hội và môi trường.</p><p><b>Vai trò</b>: thúc đẩy chuyên môn hoá sản xuất; sử dụng hợp lí tài nguyên, bảo vệ môi trường; góp phần hiện đại hoá nông nghiệp.</p>',
      enter: a => { a.set('lvl', 0); } },
    { title: 'Trang trại', html: '<ul><li>Mục đích chủ yếu là <b>sản xuất hàng hoá</b>.</li><li>Quy mô đất đai, vốn tương đối lớn; áp dụng khoa học – kĩ thuật, cơ giới hoá.</li><li>Có thuê mướn lao động; quản lí theo cách tiến bộ.</li></ul><div class="tip">Bấm vào ngôi nhà chủ trang trại và nhà kính.</div>',
      enter: a => { a.set('lvl', 0); } },
    { title: 'Thể tổng hợp nông nghiệp', html: '<ul><li>Hình thức cao hơn: liên kết các <b>hộ gia đình, trang trại, hợp tác xã, doanh nghiệp</b>.</li><li>Gắn vùng nguyên liệu với <b>cơ sở chế biến</b>, dịch vụ nông nghiệp → sản xuất theo chuỗi, giảm chi phí, tăng giá trị.</li></ul><div class="tip">Theo dõi xe chở nông sản về nhà máy chế biến.</div>',
      enter: a => { a.set('lvl', 1); } },
    { title: 'Vùng nông nghiệp', html: '<ul><li>Hình thức cao nhất; là những lãnh thổ có sự tương đồng về điều kiện sinh thái, kinh tế – xã hội.</li><li>Có hướng <b>chuyên môn hoá</b> sản xuất (vùng lúa, vùng cây công nghiệp, vùng chăn nuôi…).</li><li>Là cơ sở để phân bố hợp lí cây trồng, vật nuôi và quy hoạch phát triển nông nghiệp.</li></ul>',
      enter: a => { a.set('lvl', 2); } },
    { title: 'Nông nghiệp hiện đại và định hướng tương lai', html: '<p><b>Vấn đề</b>: dân số tăng, nhu cầu lương thực lớn; đất nông nghiệp thu hẹp; biến đổi khí hậu, thiên tai; ô nhiễm do lạm dụng hoá chất.</p><p><b>Định hướng</b>:</p><ul><li>Nông nghiệp <b>công nghệ cao, thông minh</b> (cảm biến, máy bay không người lái, tự động hoá).</li><li>Nông nghiệp <b>xanh, hữu cơ</b>, tuần hoàn.</li><li>Nông nghiệp <b>thích ứng với biến đổi khí hậu</b>; liên kết theo chuỗi giá trị.</li></ul><div class="tip">Bật <b>Công nghệ cao</b> để xem trang trại thông minh.</div>',
      enter: a => { a.set('lvl', 0); a.fly([7, 6, 8], [0, .5, 0]); } },
  ],
  tasks: [
    { id: 'farm', text: 'Bấm vào <b>nhà kính</b> của trang trại.' },
    { id: 'complex', text: 'Bấm vào <b>nhà máy chế biến</b> trong thể tổng hợp nông nghiệp.' },
    { id: 'region', text: 'Bấm vào <b>2 vùng chuyên môn hoá</b> khác nhau.' },
    { id: 'smart', text: 'Bật <b>Công nghệ cao</b> cho trang trại.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    stage(api, { bg: 0xa8d4ef });
    const gnd = island(76, 54, { color: 0x7fb25c, h: 1.2 }); gnd.position.y = -.03; scene.add(gnd);
    // ---------- cấp 1: trang trại ----------
    const F = new THREE.Group(); scene.add(F);
    F.add(rbox(5.8, .04, 4.6, 0x9ccb6e, [0, .01, 0], { r: .015 })); F.add(plant('broad', [[-2.6, -1.9], [-2.7, -.6], [2.65, .3], [2.7, 1.9], [.1, -2]].map(([x, z], i) => ({ x, y: .02, z, s: .55 + (i % 3) * .08 })))); for (const z of [-2.25, 2.25]) for (const y of [.14, .26]) F.add(boxM(5.7, .018, .02, 0xd9c49a, [0, y, z]));
    for (let i = 0; i < 15; i++) for (const z of [-2.25, 2.25]) F.add(cylM(.018, .02, .32, 0xc9b082, [-2.85 + i * .407, .16, z]));
    const fh = house({ w: .9, h: .6, d: .7, roof: 0x2f6f9f }); fh.position.set(-1.8, 0, -1.3); F.add(fh);
    api.hotspot(fh, { title: 'Chủ trang trại', html: 'Trang trại do một chủ quản lí, sản xuất <b>hàng hoá</b> theo nhu cầu thị trường; có thuê lao động, ghi chép sổ sách, hạch toán kinh tế.' });
    const ghG = new THREE.Group(); ghG.position.set(1.2, 0, -1.1); F.add(ghG);
    { const g = civic('green'); g.scale.setScalar(1.05); g.position.x = .1; ghG.add(g); }
    const ghInfo = { title: 'Nhà kính trồng rau, hoa', html: 'Trang trại áp dụng kĩ thuật cao: nhà kính, tưới nhỏ giọt, giống mới → năng suất cao, sản xuất quanh năm.', id: 'farm', onPick: () => api.done('farm') };
    api.hotspot(ghG, ghInfo); api.label('Nhà kính', { cls: 'sm', pos: vec(1.9, 1, -1.1), parent: F, onClick: ghInfo });
    const fl = field(2.4, 1.6, { color: 0xd8c24a, row: 0xb9a33a }); fl.position.set(-1.1, 0, .9); F.add(fl);
    const tractor = new THREE.Group(); tractor.add(rbox(.3, .12, .17, 0xe0552a, [.1, .2, 0], { r: .02 }), rbox(.16, .2, .2, 0xe0552a, [-.12, .26, 0], { r: .02 }), rbox(.14, .12, .205, 0x9fd0ea, [-.12, .32, 0], { r: .015, rough: .1 }), rbox(.18, .02, .24, 0xe0552a, [-.12, .4, 0], { r: .01 }), cylM(.012, .012, .14, 0x444444, [.16, .32, .05])); for (const z of [-1, 1]) { const a = cylM(.115, .115, .06, 0x23282c, [-.13, .115, z * .13]), b = cylM(.065, .065, .05, 0x23282c, [.18, .065, z * .11]), c = cylM(.055, .055, .065, 0xf0c040, [-.13, .115, z * .13]); [a, b, c].forEach(q => { q.rotation.x = Math.PI / 2; tractor.add(q); }); } F.add(tractor);
    api.hotspot(tractor, { title: 'Cơ giới hoá', html: 'Máy kéo, máy gặt đập liên hợp thay thế sức người, giảm chi phí, tăng năng suất lao động.' });
    api.onTick((dt, t) => { const k = (Math.sin(t * .4) + 1) / 2; tractor.position.set(-2.1 + k * 2, 0, .9 + Math.sin(t * 2) * .02); });
    const workers = crowd(4, 1.4, .6, { seed: 4 }); workers.position.set(1.6, 0, 1); F.add(workers);
    api.hotspot(workers, { title: 'Lao động làm thuê', html: 'Trang trại thường thuê mướn lao động theo mùa vụ hoặc thường xuyên.' });
    const pen = new THREE.Group(); pen.position.set(1.8, 0, 1.2); for (let i = 0; i < 3; i++) { const c = cow(); c.position.set(-.5 + i * .5, 0, -.3); pen.add(c); } F.add(pen);
    api.label('Trang trại', { cls: 'big', pos: vec(0, 1.8, 0), parent: F });
    // công nghệ cao
    const smart = new THREE.Group(); F.add(smart);
    const drone = new THREE.Group(); drone.add(boxM(.25, .06, .25, 0x2c3e50)); for (const [x, z] of [[.18, .18], [-.18, .18], [.18, -.18], [-.18, -.18]]) drone.add(cylM(.1, .1, .01, 0xbdc3c7, [x, .05, z])); smart.add(drone);
    const sp = solar({ rows: 1, cols: 3 }); sp.position.set(-1.6, 0, 1.8); sp.scale.setScalar(.7); smart.add(sp);
    const sensors = []; for (let i = 0; i < 5; i++) { const s = cylM(.03, .03, .35, 0xecf0f1, [-2 + i * .45, .18, .5]); smart.add(s); const led = mesh(new THREE.SphereGeometry(.05, 8, 6), 0x2ecc71, [-2 + i * .45, .38, .5], { basic: true, unique: true }); smart.add(led); sensors.push(led); }
    api.hotspot(drone, { title: 'Máy bay không người lái', html: 'Phun thuốc, bón phân chính xác theo bản đồ đồng ruộng, giảm lượng hoá chất, bảo vệ sức khoẻ người lao động.' });
    api.hotspot(sp, { title: 'Năng lượng mặt trời cho bơm tưới', html: 'Nông nghiệp xanh: dùng năng lượng tái tạo, tiết kiệm nước, giảm phát thải.' });
    api.onTick((dt, t) => { drone.position.set(-1.1 + Math.cos(t * .8) * 1.1, 1.1 + Math.sin(t * 3) * .05, .9 + Math.sin(t * .8) * .6); sensors.forEach((l, i) => l.material.color.setHex(Math.sin(t * 4 + i) > 0 ? 0x2ecc71 : 0x145a32)); });
    // ---------- cấp 2: thể tổng hợp ----------
    const X = new THREE.Group(); scene.add(X); const R = rng(5);
    const farms = [[-8, -5], [-9, 4], [-3, 8], [6, -7], [9, 3], [4, 8]];
    farms.forEach(([x, z], i) => { const f = field(3, 2.2, { color: [0x9cc34a, 0xd8c24a, 0x7fb84a][i % 3] }); f.position.set(x, 0, z); X.add(f); const h = house({ roof: 0xb5523a }); h.position.set(x + 1.9, 0, z - .8); X.add(h); });
    api.label('Hộ gia đình, trang trại (vùng nguyên liệu)', { cls: 'sm', pos: vec(-8, 1.5, 4), parent: X });
    const coop = civic('ware'); coop.position.set(-4, 0, 0); X.add(coop);
    api.hotspot(coop, { title: 'Hợp tác xã', html: 'Cung ứng giống, vật tư, dịch vụ làm đất, tưới tiêu; tổ chức thu mua, liên kết các hộ sản xuất.' }); api.label('Hợp tác xã', { cls: 'sm', pos: vec(-4, 1.4, 0), parent: X });
    const fac = factory(api, { roof: 0x16a085 }); fac.position.set(5, 0, 0); fac.scale.setScalar(1.1); X.add(fac);
    const facInfo = { title: 'Nhà máy chế biến nông sản', html: 'Doanh nghiệp chế biến là <b>hạt nhân</b> của thể tổng hợp nông nghiệp: bao tiêu sản phẩm, đầu tư kĩ thuật cho vùng nguyên liệu, tạo ra sản phẩm có giá trị cao.', id: 'complex', onPick: () => api.done('complex') };
    api.hotspot(fac, facInfo); api.label('Nhà máy chế biến', { cls: 'sm warm', pos: vec(5, 2.6, 0), parent: X, onClick: facInfo });
    X.add(road(20).translateZ(3.2)); const rv = road(16, { rot: Math.PI / 2 }); rv.position.x = 3.4; X.add(rv);
    const trucks = []; for (let i = 0; i < 3; i++) { const t = truck({ color: 0xf39c12 }); t.scale.setScalar(1.2); X.add(t); trucks.push(t); }
    api.onTick((dt, t) => trucks.forEach((tr, i) => { const k = ((t * .08 + i / 3) % 1); tr.position.set(-9 + k * 12.4, 0, 3.2); }));
    // ---------- cấp 3: vùng nông nghiệp ----------
    const V = new THREE.Group(); scene.add(V);
    const zoneSeen = collector(api, 'region', 2);
    const zones = [
      ['Vùng chuyên canh lúa (đồng bằng)', 0xe8d44d, [-22, 0, 14], 18, 14, 'Đồng bằng phù sa, nguồn nước dồi dào, đông lao động → chuyên môn hoá lúa gạo, thuỷ sản nước ngọt.'],
      ['Vùng cây công nghiệp lâu năm (cao nguyên)', 0x8e5a2b, [20, 0, -14], 18, 14, 'Đất badan, khí hậu cận xích đạo có mùa khô → cà phê, cao su, hồ tiêu, điều.'],
      ['Vùng chăn nuôi gia súc (đồng cỏ, trung du)', 0x7ed957, [-22, 0, -14], 18, 14, 'Đồng cỏ rộng, khí hậu mát → chăn nuôi bò sữa, bò thịt, trâu.'],
      ['Vùng rau, hoa, cây ăn quả ven đô thị', 0xff8fab, [20, 0, 14], 18, 14, 'Gần thị trường tiêu thụ lớn, có vốn và công nghệ → rau an toàn, hoa, cây ăn quả chất lượng cao.'],
    ];
    zones.forEach(([n, c, p, w, d, h], zi) => {
      const z = new THREE.Group(); z.position.set(p[0], 0, p[2]); V.add(z); z.add(rbox(w, .08, d, [0xb7a24a, 0xa8512f, 0x8fc95d, 0xbfa98a][zi], [0, .03, 0], { r: .03, rough: .95 }));
      if (zi === 0) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const f = field(2.7, 3, { color: (i + j) % 3 ? 0xd9c84a : 0x9cc34a, row: 0xb9a33a }); f.position.set(-7.4 + i * 2.95, .06, -5 + j * 3.35); z.add(f); }
      if (zi === 1) { const L = []; for (let i = 0; i < 23; i++) for (let j = 0; j < 17; j++) if (i % 8 !== 7 && j % 9 !== 8) L.push({ x: -8.3 + i * .75, y: .06, z: -6.2 + j * .77, s: 1.25 }); z.add(plant('shrub', L), plant('broad', scatter(26, { x0: -8.5, x1: 8.5, z0: -6.5, z1: 6.5, gap: 1.6, s: [1.1, 1.5], seed: 7, h: () => .06 }))); }
      if (zi === 2) { z.add(plant('grass', scatter(900, { x0: -8.7, x1: 8.7, z0: -6.7, z1: 6.7, gap: .36, s: [.8, 1.3], seed: 3, h: () => .05 })), plant('broad', scatter(9, { x0: -8, x1: 8, z0: -6, z1: 6, gap: 3, s: [1.2, 1.6], seed: 8, h: () => .05 }))); const rr = rng(4); for (let i = 0; i < 26; i++) { const q = cow({ color: i % 2 ? 0xffffff : 0x8b5a2b }); q.scale.setScalar(1.7); q.position.set((rr() - .5) * 15, .06, (rr() - .5) * 11); q.rotation.y = rr() * 6; z.add(q); } }
      if (zi === 3) for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { if (j === 1 && i < 5) { if (i % 2 === 0) { const q = civic('green'); q.scale.setScalar(1.35); q.position.set(-6.6 + i * 1.9, .06, -1.7); z.add(q); } continue; } const L = []; for (let a = 0; a < 6; a++) for (let b = 0; b < 9; b++) L.push({ x: -8 + i * 1.98 + a * .29 - .72, y: .06, z: -5.1 + j * 3.4 + (b - 4) * .32, s: .55 }); const q = plant('shrub', L); q.material = mat([0xf07aa2, 0xf3c13a, 0x64b84a, 0xe9573f, 0xffffff][(i + j) % 5], { rough: .9 }); z.add(q); }
      const info = { title: n, html: h, id: n, onPick: () => zoneSeen(n) }; api.hotspot(z, info); api.label(n, { cls: 'big', pos: vec(p[0], 2.6, p[2]), parent: V, onClick: info }); });
    V.add(greenery(74, 52, { n: 170, y: -.01, s: [1.1, 1.9], avoid: [[-32, -12, -22, 22], [10, 30, -22, 22], [-12, 12, -10, 11]] }));
    X.add(greenery(26, 22, { n: 60, y: -.01, s: [.7, 1.1], seed: 12, avoid: [[-3.2, 3.2, -2.7, 2.8], [-14, 14, 2.4, 4], [2.6, 4.2, -11, 11], [-5.6, -2, -1.2, 1.8], [3.4, 7, -1.2, 1.6], ...farms.map(([x, z]) => [x - 2, x + 2.8, z - 1.6, z + 1.6])] }));
    // điều khiển
    const showLvl = i => { const [id, name, pos, tg] = LEVELS[i]; F.visible = true; X.visible = i >= 1; V.visible = i >= 2; api.fly(pos, tg, 1500); api.readout(`<b>Cấp ${i + 1}: ${name}</b><br>${['Quy mô nhỏ nhất: một đơn vị sản xuất hàng hoá.', 'Liên kết nhiều cơ sở sản xuất với nhà máy chế biến.', 'Quy mô lớn nhất: lãnh thổ chuyên môn hoá.'][i]}`); };
    api.heading('Quy mô lãnh thổ');
    api.slider('lvl', 'Hình thức tổ chức', { min: 0, max: 2, step: 1, value: 0, format: v => LEVELS[v][1] }, showLvl);
    api.toggle('smart', 'Công nghệ cao (trang trại thông minh)', false, v => { smart.visible = v; if (v && state.ready) api.done('smart'); });
    api.legend([{ c: '#e8d44d', t: 'Lúa' }, { c: '#8e5a2b', t: 'Cây công nghiệp' }, { c: '#7ed957', t: 'Chăn nuôi' }, { c: '#ff8fab', t: 'Rau, hoa, quả' }]);
    state.ready = true;
  },
};
