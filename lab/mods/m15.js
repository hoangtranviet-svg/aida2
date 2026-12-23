// 3D-15 · Bài 15 – Sinh quyển
import { THREE } from '../core.js?v=20261223i';
import { beltMountain, flora } from '../veg.js?v=20261223i';
import { v3, rnd, fbm, noise, lerp, smooth, clamp, mixC, terrain, surf, plant, scatter, sky, sunlight, sunBall, cloud, waterMat, waterBlock, arrow3, bracket, ribbon } from '../gfx.js?v=20261223i';
import { cow, person } from '../kit.js?v=20261223i';

// Hình 15 SGK: các vành đai thực vật theo vĩ độ (từ vùng nhiệt đới lên cực) và theo độ cao (ở vùng nhiệt đới)
const ZONES = [
  { n: 'Rừng nhiệt đới', k: 'tropic', d: .9, c: [.18, .42, .2], h: 'Khí hậu nóng ẩm quanh năm, mưa nhiều; rừng rậm nhiều tầng, đa dạng sinh học cao nhất. Đất đỏ vàng (feralit).' },
  { n: 'Xa van', k: 'acacia', d: .25, g: .6, c: [.62, .62, .3], h: 'Khí hậu nóng, có mùa khô kéo dài; đồng cỏ cao xen cây bụi, cây gỗ thấp (keo, bao báp). Đất đỏ.' },
  { n: 'Hoang mạc, bán hoang mạc', k: 'cactus', d: .12, c: [.86, .74, .5], h: 'Khí hậu rất khô hạn, nhiệt độ ngày đêm chênh lệch lớn; thực vật nghèo nàn, thích nghi với khô hạn (xương rồng, cây bụi gai).' },
  { n: 'Thảo nguyên ôn đới', k: 'grass', d: .9, c: [.62, .66, .32], h: 'Khí hậu ôn đới lục địa nửa khô hạn; chủ yếu là cỏ. Đất đen màu mỡ, thuận lợi trồng lúa mì.' },
  { n: 'Rừng lá rộng ôn đới', k: 'broad', d: .7, c: [.36, .56, .26], h: 'Khí hậu ôn đới hải dương ẩm; cây rụng lá vào mùa đông (sồi, dẻ). Đất nâu, xám.' },
  { n: 'Rừng hỗn hợp', k: 'mix', d: .7, c: [.3, .5, .3], h: 'Chuyển tiếp giữa rừng lá rộng và rừng lá kim: xen kẽ cây lá rộng và cây lá kim.' },
  { n: 'Rừng lá kim', k: 'conifer', d: .8, c: [.2, .38, .27], h: 'Khí hậu ôn đới lạnh, mùa đông dài; rừng thông, tùng, vân sam (rừng tai-ga). Đất pốt-dôn.' },
  { n: 'Đài nguyên', k: 'shrub', d: .6, c: [.55, .58, .45], h: 'Khí hậu cận cực lạnh; rêu, địa y, cây bụi thấp. Mùa hè ngắn, đất bị đóng băng nhiều tháng.' },
  { n: 'Hoang mạc cực', k: 'ice', d: .25, c: [.92, .95, .97], h: 'Băng tuyết phủ gần như quanh năm; thực vật hầu như không phát triển được.' },
];
const BELTS = [
  { to: .3, kind: 'tropic', color: [.2, .45, .22], name: 'Rừng nhiệt đới' },
  { to: .5, kind: 'broad', color: [.36, .56, .28], name: 'Rừng lá rộng ôn đới' },
  { to: .7, kind: 'conifer', color: [.22, .4, .28], name: 'Rừng lá kim' },
  { to: .85, kind: 'shrub', color: [.55, .58, .45], name: 'Đài nguyên' },
  { to: 1.01, kind: null, color: [.95, .97, 1], name: 'Băng tuyết' },
];

export default {
  id: '3D-15', code: 'DL10.B15', title: 'Sinh quyển và các vành đai thực vật',
  objectives: [{ c: 'DL10.06.03', t: 'Khái niệm, giới hạn, đặc điểm sinh quyển; nhân tố ảnh hưởng tới sinh vật' }, { c: 'DL10.06.04', t: 'Phân tích sơ đồ, hình vẽ phân bố sinh vật' }],
  sources: [
    { t: 'NASA Earth Observatory – Mission: Biomes', u: 'https://earthobservatory.nasa.gov/biome' },
    { t: 'National Geographic Education – Biome', u: 'https://education.nationalgeographic.org/resource/biome/' },
    { t: 'SGK Địa lí 10 – KNTT, Bài 15 (Hình 15)', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Mô hình 3D dựng lại theo bố cục Hình 15 SGK: dải ngang thể hiện thay đổi theo vĩ độ, ngọn núi bên trái thể hiện thay đổi theo độ cao ở vùng nhiệt đới. Không theo tỉ lệ.',
  view: { pos: [0, 10, 22], target: [0, 1, 0] },
  steps: [
    { title: 'Sinh quyển là gì?', html: '<p><b>Sinh quyển</b> là một trong những bộ phận cấu tạo nên lớp vỏ Trái Đất, nơi có sự sống tồn tại.</p><p>Giới hạn: phía trên tới nơi <b>tiếp xúc với lớp ô-dôn</b>; phía dưới xuống tận <b>đáy sâu của các hố đại dương</b> và tới <b>đáy lớp vỏ phong hoá</b> trên đất liền. Như vậy sinh quyển gồm: phần thấp của khí quyển, toàn bộ thuỷ quyển và phần trên của thạch quyển.</p>',
      enter: a => { a.state.show('limit'); a.fly([1.6, 3.6, 16.4], [.6, .5, 0]); } },
    { title: 'Đặc điểm của sinh quyển', html: '<ul><li>Khối lượng nhỏ hơn nhiều so với các quyển khác.</li><li>Có khả năng <b>tích luỹ năng lượng</b> nhờ quang hợp của cây xanh.</li><li>Có mối quan hệ mật thiết với các quyển khác: tham gia vòng tuần hoàn nước, hình thành đất, thay đổi thành phần khí quyển.</li></ul>',
      enter: a => { a.state.show('limit'); a.fly([-6.5, 4.2, 14.6], [.4, .4, 0]); } },
    { title: 'Khí hậu: thay đổi theo vĩ độ', html: '<p>Nhiệt độ, ánh sáng, lượng mưa thay đổi từ Xích đạo về cực → thảm thực vật thay đổi thành các vành đai: rừng nhiệt đới → xa van → hoang mạc → thảo nguyên → rừng lá rộng → rừng hỗn hợp → rừng lá kim → đài nguyên → hoang mạc cực.</p><div class="tip">Bấm vào tên từng vành đai. Dùng thanh “Đi dọc vĩ tuyến” để di chuyển camera.</div>',
      enter: a => { a.state.show('strip'); a.fly([-2.4, 13, 28.5], [-2.4, .2, 0]); } },
    { title: 'Địa hình: thay đổi theo độ cao', html: '<p>Lên cao, nhiệt độ giảm, độ ẩm thay đổi → các vành đai thực vật thay đổi theo độ cao <b>tương tự như thay đổi theo vĩ độ</b>. Ở vùng nhiệt đới: rừng nhiệt đới → rừng lá rộng ôn đới → rừng lá kim → đài nguyên → băng tuyết.</p><p>Độ dốc và hướng sườn cũng ảnh hưởng tới nhiệt, ẩm, ánh sáng mà thực vật nhận được.</p>',
      enter: a => { a.state.show('strip'); a.fly([-17, 6.4, 13.4], [-15, 1.9, 0]); } },
    { title: 'Đất, sinh vật và con người', html: '<ul><li><b>Đất</b>: cấu trúc, độ pH, độ phì ảnh hưởng tới sự phân bố thực vật.</li><li><b>Sinh vật</b>: thức ăn quyết định sự phân bố của động vật.</li><li><b>Con người</b>: mở rộng phân bố cây trồng, vật nuôi (tích cực); phá rừng, thu hẹp môi trường sống (tiêu cực).</li></ul><div class="tip">Bật “Tác động phá rừng” để thấy rừng nhiệt đới bị thu hẹp.</div>',
      enter: a => { a.state.show('strip'); a.fly([-7, 6, 10.4], [-7, .2, 0]); } },
  ],
  tasks: [
    { id: 'top', text: 'Bấm vào <b>giới hạn trên</b> của sinh quyển.' },
    { id: 'z3', text: 'Bấm vào <b>3 vành đai thực vật</b> theo vĩ độ.' },
    { id: 'conifer', text: 'Trên ngọn núi, bấm vào vành đai <b>rừng lá kim</b>. Ở dải vĩ độ, vành đai này nằm ở đâu?' },
    { id: 'defor', text: 'Bật <b>tác động phá rừng</b> và quan sát.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    sky(api, { sun: [-8, 9, -9] }); sunlight(api, { pos: [-6, 13, 10], power: 2.6, area: 20 });
    const groups = { limit: new THREE.Group(), strip: new THREE.Group() }; Object.values(groups).forEach(g => scene.add(g));

    // ===== A. giới hạn sinh quyển: khối cắt từ lớp ô-dôn tới đáy hố đại dương =====
    {
      const g = groups.limit; const W = 12, D = 3.6, F = D / 2, SEA = 0;
      const h = (x, z) => { const c = -.5 + .35 * Math.sin(z * 1.1) + .2 * (fbm(z, 3) - .5); if (x > c) { const k = smooth(c, c + .8, x); return .18 * k + 1.5 * smooth(1.6, 5, x) * (.35 + .9 * fbm(x * .55 + 4, z * .55, 4)); } const s = smooth(c, c - 1.1, x); let y = -1.15 * s; y -= .75 * smooth(-2.1, -3.1, x); y -= 1.25 * Math.exp(-((x + 4.15) ** 2) / .16); y += .22 * (fbm(x * 1.2, z) - .5) * s; return y; };
      const land = terrain({ w: W, d: D, nx: 170, nz: 54, h, scale: 1.7, amp: .3, color: (x, z, y, s) => y > .1 ? mixC(mixC([.35, .55, .25], [.28, .46, .2], fbm(x * 2, z * 2)), [.5, .46, .4], smooth(.9, 1.7, s)) : y > -.12 ? [.88, .79, .58] : mixC([.74, .67, .5], [.36, .37, .42], smooth(-.3, -2.2, y)),
        layers: [{ c: 0x5b4028, kind: 'soil', scale: 3, y: (x, z, t) => t - (x > -.3 ? .13 : .02) }, { c: 0xb98a55, kind: 'soil', scale: 1.8, amp: .5, y: (x, z, t) => t - (x > -.3 ? .55 + .1 * fbm(x * 2, 5) : .16) }, { c: 0x7f8088, kind: 'rock', scale: .9, amp: .42, y: () => -4.1 }] }); g.add(land);
      // nước biển
      const wm = waterMat(api, { color: 0x3aa0dc, deep: 0x155a9c, opacity: .82, scale: 1.6 }); const sea = new THREE.Mesh(new THREE.PlaneGeometry(W / 2 + .4, D - .02).rotateX(-Math.PI / 2), wm); sea.position.set(-2.8, SEA, 0); g.add(sea);
      const sh = new THREE.Shape(); sh.moveTo(-6, SEA); for (let i = 0; i <= 110; i++) { const x = lerp(-6, .4, i / 110); sh.lineTo(x, Math.min(SEA, h(x, F))); } sh.lineTo(.4, SEA); const face = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: 0x2f86c4, transparent: true, opacity: .62, roughness: .3, depthWrite: false })); face.position.z = F + .004; face.userData.noCast = true; g.add(face);
      const sl = new THREE.Mesh(new THREE.PlaneGeometry(D, 1.95), face.material); sl.rotation.y = -Math.PI / 2; sl.position.set(-6.004, -.95, 0); sl.userData.noCast = true; g.add(sl);
      g.add(plant('broad', scatter(120, { x0: .3, x1: 4, z0: -F + .1, z1: F - .1, h, ok: (x, z) => h(x, z) > .12 && h(x, z) < .75, gap: .3, s: [.4, .58], seed: 2 })), plant('conifer', scatter(110, { x0: 2.6, x1: 5.9, z0: -F + .1, z1: F - .1, h, ok: (x, z) => h(x, z) > .6, gap: .28, s: [.42, .62], seed: 5 })), plant('grass', scatter(260, { x0: 0, x1: 5.9, z0: -F + .05, z1: F - .05, h, ok: (x, z) => h(x, z) > .14, gap: .13, s: [.4, .7], seed: 8 })));
      // sinh vật: đàn chim, đàn cá, cá ở đáy sâu
      const mk = (c, n, fn, geo) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: .6, side: THREE.DoubleSide }), n); m.userData.noCast = true; m.frustumCulled = false; g.add(m); const o = new THREE.Object3D(); api.onTick((dt, t) => { if (state.cur !== 'limit') return; for (let i = 0; i < n; i++) { fn(o, i, t); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }); return m; };
      const bird = new THREE.BufferGeometry(); bird.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .07, 0, 0, -.05, .24, .07, -.05, 0, 0, .07, -.24, .07, -.05, 0, 0, -.05], 3)); bird.computeVertexNormals(); mk(0x33424f, 14, (o, i, t) => { const a = t * .25 + i * .45, r = 1.3 + (i % 4) * .35; o.position.set(2.2 + Math.cos(a) * r * 1.6, 2.35 + Math.sin(i * 2.1) * .3, Math.sin(a) * r * .8); o.rotation.set(0, -a, 0); o.scale.set(1, .5 + Math.sin(t * 9 + i) * 1.3, 1); }, bird);
      const fish = new THREE.SphereGeometry(.07, 12, 8); fish.scale(1.7, .7, .45); { const p = fish.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) < -.075) { p.setY(i, p.getY(i) * 3.4); p.setX(i, p.getX(i) - .035); } fish.computeVertexNormals(); } mk(0xffb54a, 22, (o, i, t) => { const a = t * .4 + i * .29, r = .55 + (i % 5) * .16; o.position.set(-2.6 + Math.cos(a) * r * 1.5, -.5 + Math.sin(i * 1.7) * .22, F - .35 + Math.sin(a) * .25); o.rotation.set(0, -a - Math.PI / 2 - .5, 0); o.scale.setScalar(.8 + (i % 3) * .2); }, fish); mk(0xd9e6ee, 4, (o, i, t) => { o.position.set(-4.15 + Math.sin(t * .4 + i * 2) * .16, -2.1 - i * .2, F - .06); o.rotation.set(0, Math.cos(t * .4 + i * 2) > 0 ? 0 : Math.PI, 0); o.scale.setScalar(.62); }, fish);
      // khí quyển, mây, lớp ô-dôn
      const TOP = 4.3; const oz = new THREE.Mesh(new THREE.BoxGeometry(W, .3, D), new THREE.MeshStandardMaterial({ color: 0xb18cf0, transparent: true, opacity: .5, roughness: .4, depthWrite: false })); oz.position.y = TOP + .15; oz.userData.noShadow = true; g.add(oz); [[-3.4, 2.7, -.3, 2], [.9, 3.1, -.6, 1.7], [4.6, 2.9, .2, 2.1]].forEach(([x, y, z, w], i) => { const c = cloud({ w, h: .5, d: 1, n: 16, seed: i + 5 }); c.position.set(x, y, z); g.add(c); });
      const u = sunBall(api, .42); u.position.set(4.9, 5.7, -.8); g.add(u); ribbon(api, new THREE.CatmullRomCurve3([v3(4.3, 5.35, -.2), v3(3.3, 3.6, .3), v3(2.5, 1.5, .8)]), { color: 0xffc832, width: .26, speed: .6, up: v3(0, 0, 1), parent: g });
      // khung bao sinh quyển
      const y0 = -3.15, em = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W + .2, TOP - y0, D + .2)), new THREE.LineBasicMaterial({ color: 0x1f9d57 })); em.position.y = (TOP + y0) / 2; g.add(em); const br = bracket(W / 2 + .45, F, y0, TOP, 0x1f8a4c, .05, .22); g.add(br);
      api.label('Giới hạn trên: tiếp xúc lớp ô-dôn', { cls: 'warm', pos: v3(-1.4, TOP + .75, F), from: v3(-1.4, TOP + .1, F), parent: g, onClick: { title: 'Giới hạn trên của sinh quyển', html: 'Tới nơi tiếp xúc với lớp ô-dôn của khí quyển. Phần lớn sinh vật tập trung ở tầng đối lưu gần mặt đất, nhưng bào tử, vi khuẩn có thể bị gió đưa lên rất cao.', id: 'top', onPick: () => api.done('top') } });
      api.label('Đáy các hố đại dương sâu nhất', { cls: 'cold', pos: v3(-4.1, -3.7, F + .1), from: v3(-4.15, -3.05, F + .02), parent: g }); api.label('Đáy lớp vỏ phong hoá', { cls: 'sm', pos: v3(2.1, -.95, F + .1), from: v3(1.3, h(1.3, F) - .56, F + .02), parent: g });
      api.label('Khí quyển (tầng đối lưu)', { cls: 'sm', pos: v3(-4, 1.7, F), parent: g }); api.label('Thuỷ quyển', { cls: 'sm cold', pos: v3(-1.75, -.42, F + .1), parent: g }); api.label('Thạch quyển', { cls: 'sm', pos: v3(3.4, -2.6, F + .1), parent: g }); api.label('SINH QUYỂN', { cls: 'big', pos: v3(W / 2 + 1.35, .7, F), parent: g });
    }

    // ===== B. dải vành đai thực vật (theo sơ đồ Hình 15) =====
    {
      const g = groups.strip; const X0 = -9, w = 2.6, D = 6, L = w * 9, cx = X0 + L / 2, F = D / 2;
      const warp = (x, z) => x + .5 * (fbm(x * .5 + 9, z * .6) - .5) * 2, idx = x => clamp((x - X0) / w, 0, 8.999);
      const h = (X, z) => { const x = X + cx, i = Math.floor(idx(x)); return .1 * fbm(x * .7, z * .7) + (i === 2 ? .22 * Math.abs(Math.sin(x * 2.1 + z * .8 + fbm(x, z) * 2)) * smooth(0, .4, (x - X0) / w - 2) * smooth(3, 2.6, (x - X0) / w) : 0) + (i === 8 ? .5 * fbm(x * .9, z * .9, 3) * smooth(8, 8.5, (x - X0) / w) : 0); };
      let bare = 0; const inBare = (x, z) => (x - X0 - 1.25) ** 2 / 1.15 + (z - .5) ** 2 / 4.2 < 1;
      const strip = terrain({ w: L, d: D, nx: 320, nz: 80, h, scale: 1.7, amp: .32, layers: [{ c: 0x8a6a45, kind: 'soil', scale: 2, y: (x, z, t) => t - .22 }, { c: 0x84807a, kind: 'rock', scale: 1.1, y: () => -.75 }], color: (X, z) => { const x = X + cx, u = idx(warp(x, z)), i = Math.floor(u), f = u - i; let c = mixC(ZONES[i].c, ZONES[Math.min(8, i + 1)].c, smooth(.86, 1, f)); c = c.map(v => v * (.88 + .24 * fbm(x * 2.5, z * 2.5))); if (bare && inBare(x, z)) c = [.62, .43, .27]; return c; } }); strip.position.x = cx; g.add(strip);
      const trop = [], stumps = [];
      ZONES.forEach((Z, i) => { const area = { x0: X0 + i * w + .1, x1: X0 + (i + 1) * w - .1, z0: -F + .15, z1: F - .15, h: (x, z) => h(x - cx, z) }; const mk = o => { const q = flora(Z.k, { ...area, ...o }, { seed: i + 2, size: .92 }); g.add(q); return q; };
        if (Z.k === 'tropic') { mk({ ok: (x, z) => !inBare(x, z) }); trop.push(mk({ ok: inBare })); const st = plant('stump', scatter(46, { ...area, ok: inBare, gap: .34, s: [.55, .85], seed: 4 })); g.add(st); stumps.push(st); } else mk({}); });
      const seenZ = new Set(); ZONES.forEach((Z, i) => api.label(Z.n, { cls: 'sm', pos: v3(X0 + (i + .5) * w, 1.75 + (i % 2) * .75, F * .3), from: v3(X0 + (i + .5) * w, .5, F * .5), parent: g, onClick: { title: Z.n, html: Z.h, id: Z.n, onPick: () => { seenZ.add(Z.n); if (seenZ.size >= 3) api.done('z3'); } } }));
      for (let i = 0; i < 4; i++) { const c = cow(); c.scale.setScalar(.7); c.position.set(X0 + 3.6 * w + [-.6, .1, .6, -.1][i], .08, [1.8, 1.2, 2, -.6][i]); c.rotation.y = i * 1.4; g.add(c); }
      const bl = api.label('Đất trống do phá rừng', { cls: 'sm warm', pos: v3(X0 + 1.2, 1.5, .9), from: v3(X0 + 1.2, .1, .9), parent: g }); state.setBare = v => { bare = v; strip.userData.build(); trop.forEach(q => (q.visible = !v)); stumps.forEach(q => (q.visible = v)); bl.visible = v; }; state.setBare(false);
      // núi nhiệt đới (theo độ cao)
      const H = 5, mw = 10, MX = X0 - mw / 2 - .25; const mtn = beltMountain({ w: mw, d: D, H, belts: BELTS }); mtn.position.x = MX; g.add(mtn);
      BELTS.forEach((b, i) => { const f = ((i ? BELTS[i - 1].to : 0) + Math.min(1, b.to)) / 2, p = mtn.userData.at(i ? f : .1, 2.1); api.label(b.name, { cls: 'sm', pos: v3(MX - mw / 2 - .6, .4 + i * 1.15, F * .6), from: p.clone().add(v3(MX, .2, 0)), parent: g, prio: 2, onClick: { title: b.name + ' (theo độ cao)', html: `Ở vùng nhiệt đới, lên cao nhiệt độ giảm (trung bình 0,6 °C/100 m) nên xuất hiện vành đai <b>${b.name.toLowerCase()}</b>, giống vành đai tương ứng khi đi về phía cực.`, id: 'belt-' + b.name, onPick: () => { if (b.kind === 'conifer') api.done('conifer'); } } }); });
      g.add(arrow3(v3(X0 + .3, -.35, F + .75), v3(X0 + L - .3, -.35, F + .75), 0x1f8a5a, { r: .06 })); api.label('Theo vĩ tuyến: từ vùng nhiệt đới lên cực ➜', { pos: v3(cx, -.95, F + .75), parent: g });
      g.add(arrow3(v3(MX + mw / 2 - .4, .3, -F + .2), v3(MX + mw / 2 - .4, H + .6, -F + .2), 0x2f7fd8, { r: .06 })); api.label('Theo độ cao', { pos: v3(MX + mw / 2 - .4, H + 1.05, -F + .2), parent: g });
    }

    state.show = n => { state.cur = n; for (const [k, g] of Object.entries(groups)) g.visible = k === n; cs.style.display = n === 'strip' ? '' : 'none'; };
    const base = api.controlsBox; const cs = document.createElement('div'); base.append(cs); api.controlsBox = cs; api.heading('Tuỳ chọn');
    api.toggle('defor', 'Tác động phá rừng', false, v => { state.setBare(v); if (v) api.done('defor'); });
    api.slider('walk', 'Đi dọc vĩ tuyến', { min: -14, max: 12, step: .5, value: 0, format: v => v < -8 ? 'núi nhiệt đới' : v < -4 ? 'nhiệt đới' : v < 3 ? 'cận nhiệt – ôn đới' : 'ôn đới lạnh – cực' }, v => {
      if (!state.ready) return; const dx = v - api.controls.target.x; api.controls.target.x += dx; api.camera.position.x += dx; });
    api.controlsBox = base; state.ready = true;
  },
};
