// 3D-14 · Bài 14 – Đất trên Trái Đất
import { THREE } from '../core.js?v=20261225e';
import { v3, rnd, fbm, noise, lerp, smooth, mixC, terrain, surf, plant, plantGeo, plantMat, scatter, sky, sunlight, sunBall, cloud, bracket } from '../gfx.js?v=20261225e';
import { person, mountain, cylM, rbox } from '../kit.js?v=20261225e';

// Hình 14.1 SGK: Tầng chứa mùn – Tầng tích tụ – Tầng đá mẹ – Tầng đá gốc
const HOR = [
  { id: 'mun', name: 'Tầng chứa mùn', c: 0x4a3524, t: 0.9, h: 'Tầng trên cùng, màu sẫm, chứa nhiều <b>chất hữu cơ (mùn)</b> do xác sinh vật phân huỷ; nhiều rễ cây, giun đất, vi sinh vật. Quyết định <b>độ phì</b> của đất.' },
  { id: 'tichtu', name: 'Tầng tích tụ', c: 0x9a5b32, t: 1.0, h: 'Nơi tích tụ các chất (sét, sắt, nhôm…) bị nước mưa rửa trôi từ tầng trên xuống.' },
  { id: 'meme', name: 'Tầng đá mẹ', c: 0xc9a25a, t: 1.0, h: 'Gồm các mảnh vụn đá bị phong hoá từ đá gốc, là nguồn cung cấp <b>chất khoáng</b> cho đất. Đá mẹ quyết định thành phần khoáng, màu sắc, độ dày của đất.' },
  { id: 'goc', name: 'Tầng đá gốc', c: 0xd8c08a, t: 1.1, h: 'Đá chưa bị phong hoá hoặc phong hoá rất ít, nằm dưới cùng.' },
];
const FACTORS = [
  ['Đá mẹ', 'Cung cấp chất khoáng; quyết định thành phần khoáng vật, thành phần cơ giới, màu sắc của đất (VD: đất trên đá badan thường màu đỏ, giàu dinh dưỡng).'],
  ['Khí hậu', 'Nhiệt và ẩm làm đá gốc bị phá huỷ thành sản phẩm phong hoá; ảnh hưởng tới tốc độ phân giải chất hữu cơ, rửa trôi. Vùng nóng ẩm đất hình thành nhanh và dày.'],
  ['Sinh vật', 'Đóng vai trò <b>chủ đạo</b>: thực vật cung cấp xác hữu cơ, vi sinh vật phân giải tạo mùn, động vật (giun…) làm tơi xốp đất.'],
  ['Địa hình', 'Ở vùng núi, nhiệt ẩm thay đổi theo độ cao tạo các vành đai đất; sườn dốc đất mỏng, dễ xói mòn; vùng trũng đất dày, ẩm.'],
  ['Thời gian', 'Thời gian hình thành đất là tuổi của đất. Đất ở vùng nhiệt đới, cận nhiệt thường có tuổi già nhất.'],
  ['Con người', 'Hoạt động sản xuất làm đất tốt lên (bón phân, cải tạo) hoặc thoái hoá (phá rừng, canh tác không hợp lí gây xói mòn, bạc màu).'],
];

export default {
  id: '3D-14', code: 'DL10.B14', title: 'Đất và phẫu diện đất',
  objectives: [{ c: 'DL10.06.01', t: 'Khái niệm đất; phân biệt lớp vỏ phong hoá và đất' }, { c: 'DL10.06.02', t: 'Các nhân tố hình thành đất' }],
  sources: [
    { t: 'USDA NRCS – A Soil Profile (soil horizons)', u: 'https://www.nrcs.usda.gov/sites/default/files/2023-12/How_to_Make_a_Mini_Soil_Profile.pdf' },
    { t: 'FAO – Soils portal: soil formation', u: 'https://www.fao.org/soils-portal/en/' },
    { t: 'SGK Địa lí 10 – KNTT, Bài 14 (Hình 14.1, 14.2)', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Tên các tầng theo Hình 14.1 SGK. Tốc độ hình thành đất trên mô hình được rút ngắn (thực tế cần hàng trăm đến hàng nghìn năm để hình thành vài cm đất).',
  view: { pos: [6, 3.5, 9], target: [0, -1.4, 0] },
  steps: [
    { title: 'Đất là gì?', html: '<p><b>Đất</b> là lớp vật chất mỏng bao phủ bề mặt các lục địa và đảo, được tạo thành do quá trình phong hoá các loại đá. Thành phần: chất khoáng, chất hữu cơ, không khí và nước.</p><p>Đặc trưng cơ bản của đất là <b>độ phì</b>: khả năng cung cấp nước, chất dinh dưỡng, nhiệt, khí… giúp thực vật sinh trưởng.</p>',
      enter: a => { a.state.age(1); a.state.icons(false); a.fly([3.4, 2.6, 9.4], [.7, -1.5, 0]); } },
    { title: 'Phẫu diện đất', html: '<p><b>Phẫu diện đất</b> là mặt cắt thẳng đứng của đất, gồm các tầng khác nhau về màu sắc, vật liệu, độ phì.</p><p><b>Vỏ phong hoá</b> là sản phẩm phong hoá của đá gốc – phần trên cùng của vỏ Trái Đất. <b>Đất</b> chỉ là phần trên cùng của vỏ phong hoá, nơi có chất hữu cơ và độ phì.</p><div class="tip">Bấm vào từng tầng đất và hai dấu ngoặc “Đất”, “Vỏ phong hoá”.</div>',
      enter: a => { a.state.age(1); a.state.icons(false); a.fly([1.5, .5, 8.8], [.7, -1.75, 0]); } },
    { title: 'Đất hình thành theo thời gian', html: '<p>Đá gốc bị phong hoá (do nhiệt, nước, sinh vật) → vụn ra thành <b>đá mẹ</b> → sinh vật đến sống, để lại xác hữu cơ → vi sinh vật phân giải thành <b>mùn</b> → nước mưa rửa trôi vật chất xuống tạo <b>tầng tích tụ</b>.</p><div class="tip">Kéo thanh “Thời gian hình thành đất” từ 0 lên.</div>',
      enter: a => { a.state.age(0); a.state.icons(false); a.fly([3.4, 2.6, 9.4], [.7, -1.5, 0]); } },
    { title: 'Các nhân tố hình thành đất', html: '<p>Năm nhân tố tự nhiên tác động đồng thời: <b>đá mẹ, khí hậu, địa hình, sinh vật, thời gian</b>; sinh vật đóng vai trò chủ đạo. <b>Con người</b> làm biến đổi đất theo hướng tốt lên hoặc xấu đi.</p><div class="tip">Bấm vào các biểu tượng xung quanh khối đất.</div>',
      enter: a => { a.state.age(1); a.state.icons(true); a.fly([0, 4.6, 12.4], [0, -.7, 0]); } },
  ],
  tasks: [
    { id: 'mun', text: 'Bấm vào tầng quyết định <b>độ phì</b> của đất.' },
    { id: 'diff', text: 'Bấm vào dấu ngoặc <b>“Vỏ phong hoá”</b> để phân biệt với đất.' },
    { id: 'grow', text: 'Cho đất hình thành từ đầu (kéo thời gian từ 0 đến 100%).' },
    { id: 'f6', text: 'Bấm vào đủ <b>6 nhân tố</b> hình thành đất.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    sky(api, { sun: [-7, 8, -8] }); sunlight(api, { pos: [5, 10, 9], power: 2.6, down: 0xa89474 });
    const W = 4.4, D = 3, g = new THREE.Group(); scene.add(g); const F = D / 2; let th = [.9, 1, 1, 1.4];
    const wob = (x, z, k) => .16 * (fbm(x * 1.1 + k * 7, z * 1.1 + k * 3) - .5) * 2, cum = i => th.slice(0, i + 1).reduce((a, b) => a + b, 0);
    const topH = (x, z) => .1 * fbm(x * 1.5, z * 1.5) * smooth(.3, 1, state.v ?? 1); const bot = i => (x, z, t) => Math.min(t, -cum(i) + wob(x, z, i) * Math.min(1, th[i] * 2) * (i < 3 ? 1 : 0));
    // khối phẫu diện: 4 tầng, ranh giới lượn tự nhiên
    const soil = terrain({ w: W, d: D, nx: 90, nz: 60, h: topH, amp: .35, scale: 3, color: (x, z) => { const v = state.v ?? 1; const gr = mixC([.38, .56, .25], [.27, .45, .19], fbm(x * 3, z * 3)); const bare = th[2] > .5 ? [.66, .53, .34] : [.74, .69, .6]; return mixC(bare, gr, smooth(.35, .62, v - .12 * fbm(x * 2, z * 2))); },
      layers: [{ c: 0x4a3524, kind: 'soil', scale: 3.4, amp: .5, y: bot(0) }, { c: 0xa2592f, kind: 'soil', scale: 2.8, amp: .34, y: bot(1) }, { c: 0xcaa05a, kind: 'soil', scale: 1.8, amp: .5, y: bot(2) }, { c: 0xc9b795, kind: 'rock', scale: 1.1, amp: .42, y: () => -cum(3) }] }); g.add(soil);
    const onHor = i => ({ title: HOR[i].name, html: HOR[i].h, id: HOR[i].id, onPick: () => { if (HOR[i].id === 'mun') api.done('mun'); } }); soil.userData.strips.forEach((m, i) => api.hotspot(m, () => onHor(i)));
    // mảnh đá phong hoá ở tầng đá mẹ, khe nứt ở đá gốc
    const r = rnd(8), rk = Array.from({ length: 46 }, () => { const side = r() < .72; return { x: side ? lerp(-W / 2 + .15, W / 2 - .15, r()) : W / 2, z: side ? F : lerp(-F + .15, F - .15, r()), f: r(), s: .35 + r() * r() * 1.35, a: r() * 6 }; }); const rocks = new THREE.InstancedMesh(plantGeo('rock').clone().translate(0, -.06, 0), plantMat(), rk.length); g.add(rocks);
    const cracks = new THREE.Group(); g.add(cracks); for (let i = 0; i < 9; i++) { const x = -1.9 + i * .47 + r() * .2, pts = []; let y = 0; for (let k = 0; k < 5; k++) { pts.push(v3(x + (r() - .5) * .22, y, F + .012)); y -= .16 + r() * .14; } cracks.add(api.tube(pts, .012, 0x6d604a, { seg: 20 })); }
    // cây có rễ ăn xuống tầng mùn, tầng tích tụ
    const roots = new THREE.Group(); g.add(roots); const RM = new THREE.MeshStandardMaterial({ color: 0xe3cfa3, roughness: .9 });
    const root = (x, y, len, ang, rad, dep) => { const p = [v3(x, y, F + .01)]; let X = x, Y = y, A = ang; const n = 7; for (let i = 0; i < n; i++) { A += (r() - .5) * .7; A = lerp(A, 0, .15); X += Math.sin(A) * len / n; Y -= Math.cos(A) * len / n; p.push(v3(X, Y, F + .01 + r() * .015)); if (dep && i > 0 && r() < .75) root(X, Y, len * .42, A + (r() < .5 ? -1 : 1) * (.6 + r() * .5), rad * .5, dep - 1); } const c = new THREE.CatmullRomCurve3(p), q = new THREE.TubeGeometry(c, 26, rad, 7), a = q.attributes.position; for (let i = 0; i <= 26; i++) { const o = c.getPointAt(i / 26), k = 1 - i / 26 * .85; for (let j = 0; j <= 7; j++) { const id = i * 8 + j; a.setXYZ(id, o.x + (a.getX(id) - o.x) * k, o.y + (a.getY(id) - o.y) * k, o.z + (a.getZ(id) - o.z) * k); } } q.computeVertexNormals(); roots.add(new THREE.Mesh(q, RM)); };
    [[-1.5, 1.35, .04], [.15, 1.6, .05], [1.55, 1.2, .036]].forEach(([x, l, w]) => { root(x, .04, l, 0, w, 2); root(x - .03, .02, l * .7, -.85, w * .7, 1); root(x + .03, .02, l * .7, .85, w * .7, 1); });
    const worms = [[-.75, -.42], [.95, -.55]].map(([x, y], i) => { const m = api.tube(Array.from({ length: 7 }, (_, k) => v3(x + k * .075, y + Math.sin(k * 1.3 + i) * .05, F + .035)), .03, 0xe0948c, { lit: true }); g.add(m); return m; });
    const front = [[-1.5, .75], [.15, .92], [1.55, .7]].map(([x, s]) => ({ x, z: F - .16, y: .02, s, r: x })); const back = scatter(10, { x0: -1.9, x1: 1.9, z0: -F + .25, z1: .6, gap: .6, s: [.55, .85], seed: 6, h: () => .03 }); const trees = plant('broad', [...front, ...back]), grass = plant('grass', scatter(130, { x0: -2.1, x1: 2.1, z0: -F + .08, z1: F - .06, gap: .13, s: [.6, 1.1], seed: 3, h: (x, z) => .06 * fbm(x * 1.5, z * 1.5) + .02 })), shrubs = plant('shrub', scatter(9, { x0: -2, x1: 2, z0: -F + .2, z1: F - .2, gap: .5, s: [.6, 1], seed: 11 })); const vegG = new THREE.Group(); vegG.add(trees, grass, shrubs); g.add(vegG);
    // nhãn tầng + ngoặc “Đất”, “Vỏ phong hoá”
    const lbl = HOR.map((H, i) => api.label(H.name, { pos: v3(-W / 2 - .75, 0, F), from: v3(-W / 2 + .12, 0, F + .02), parent: g, onClick: () => onHor(i), prio: 2 }));
    const bG = new THREE.Group(); g.add(bG);
    const lDat = api.label('Đất', { cls: 'big', pos: v3(), parent: g, onClick: { title: 'Đất', html: 'Gồm tầng chứa mùn và tầng tích tụ – phần trên cùng của vỏ phong hoá, có <b>chất hữu cơ</b> và <b>độ phì</b>.', id: 'dat' } });
    const lVo = api.label('Vỏ phong hoá', { cls: 'big', pos: v3(), parent: g, onClick: { title: 'Vỏ phong hoá', html: 'Toàn bộ sản phẩm phong hoá của đá gốc: gồm <b>đất</b> và <b>tầng đá mẹ</b>. Vỏ phong hoá dày hơn đất; tầng đá mẹ chưa có độ phì.', id: 'vo', onPick: () => api.done('diff') } });
    // sáu nhân tố: mô hình nhỏ trên bệ tròn
    const fG = new THREE.Group(); scene.add(fG); const seenF = new Set();
    const icons = [
      () => { const s = new THREE.Group(); [[0, 0, 2.6], [.28, .12, 1.4], [-.27, .14, 1.2]].forEach(([x, z, k], i) => { const m = new THREE.Mesh(plantGeo('rock'), plantMat()); m.scale.setScalar(k); m.rotation.y = i * 2; m.position.set(x, 0, z); s.add(m); }); return s; },
      () => { const s = new THREE.Group(), u = sunBall(api, .24, { glow: .5 }), c = cloud({ w: .95, h: .34, d: .4, n: 14, seed: 4 }); u.position.set(-.2, .78, -.1); c.position.set(.14, .5, .15); s.add(u, c); for (let i = 0; i < 6; i++) s.add(api.tube([v3(-.15 + i * .12, .42, .15), v3(-.165 + i * .12, .3, .15), v3(-.18 + i * .12, .2, .15)], .009, 0x3f86d0, { seg: 4 })); return s; },
      () => { const s = new THREE.Group(); s.add(plant('broad', [{ x: 0, y: 0, z: -.05, s: 1 }]), plant('grass', [{ x: .3, y: 0, z: .15, s: 1.1 }, { x: -.3, y: 0, z: .18, s: 1 }, { x: .1, y: 0, z: .3, s: 1 }])); return s; },
      () => { const m = mountain({ r: .55, h: .85, snow: true, seed: 3, n: 46 }); return m; },
      () => { const s = new THREE.Group(); const w = 0xb7793c; s.add(cylM(.26, .26, .05, w, [0, .05, 0]), cylM(.26, .26, .05, w, [0, .95, 0])); for (let i = 0; i < 3; i++) { const a = i * 2.094; s.add(cylM(.018, .018, .9, w, [Math.cos(a) * .22, .5, Math.sin(a) * .22])); } const pts = [[0, .08], [.17, .08], [.18, .2], [.12, .38], [.025, .5], [.12, .62], [.18, .8], [.17, .92], [0, .92]].map(p => new THREE.Vector2(...p)); s.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: 0xd5ecf7, transparent: true, opacity: .4, roughness: .05, side: THREE.DoubleSide })), cylM(.01, .15, .2, 0xe8b64c, [0, .19, 0]), cylM(.1, .015, .16, 0xe8b64c, [0, .62, 0]), cylM(.006, .006, .3, 0xe8b64c, [0, .4, 0])); return s; },
      () => { const s = new THREE.Group(); const p = person({ color: 0x2f7fc0 }); p.scale.setScalar(2.1); s.add(p); const h = cylM(.014, .014, 1, 0x8a5c33, [.32, .45, .1]); h.rotation.z = -.22; s.add(h, rbox(.2, .03, .07, 0x7c868e, [.36, .02, .13], { r: .01 })); s.add(new THREE.Mesh(new THREE.ConeGeometry(.24, .13, 24), new THREE.MeshStandardMaterial({ color: 0xe6cf94, roughness: .9 })).translateY(.93)); return s; },
    ];
    FACTORS.forEach(([n, h], i) => {
      const k = i / 5, a = lerp(Math.PI + .28, -.28, k), o = new THREE.Group(); o.position.set(Math.cos(a) * 5.1, .1 + Math.sin(a) * .9, -Math.sin(a) * 3.4 + 1.3); fG.add(o); o.add(cylM(.62, .66, .1, 0xf3efe4, [0, -.06, 0], { seg: 48 }), cylM(.58, .58, .012, 0x7fae58, [0, -.005, 0], { seg: 48 })); const ic = icons[i](); o.add(ic); o.userData.ic = ic;
      const info = { title: 'Nhân tố: ' + n, html: h, id: 'f-' + n, onPick: () => { seenF.add(n); if (seenF.size >= 6) api.done('f6'); } };
      api.hotspot(o, info); api.label(n, { pos: v3(0, 1.3, 0), parent: o, onClick: info });
    });
    api.onTick((dt, t) => { fG.children.forEach((o, i) => { if (i !== 1 && i !== 5) o.userData.ic.rotation.y += dt * .35; }); worms.forEach((w, i) => (w.position.x = Math.sin(t * .8 + i) * .05)); });

    state.icons = v => (fG.visible = v);
    // ===== tuổi đất: 0 → 1 =====
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), s3 = v3(), p3 = v3();
    state.age = v => { state.prog = true; api.set('age', v); state.prog = false; };
    const apply = v => {
      state.v = v; th = [.9 * smooth(.5, 1, v), 1.0 * smooth(.35, .9, v), 1.0 * smooth(0, .5, v), 1.4]; soil.userData.build();
      const tp = [0, cum(0), cum(1), cum(2)].map(y => -y);
      lbl.forEach((l, i) => { const y = (tp[i] - cum(i)) / 2 + 0; l.position.set(-W / 2 - .8, y, F); l.userData.from.set(-W / 2 + .14, y, F + .02); l.visible = th[i] > .15; });
      rk.forEach((q, i) => { const k = 2, y = lerp(tp[k] - .1, -cum(k) + .08, q.f); const s = th[2] > .25 ? q.s * Math.min(1, th[2]) * lerp(.55, 1.15, q.f) : .001; q4.setFromEuler(e3.set(q.a, q.a * 2, q.a * 3)); m4.compose(p3.set(q.x, y, q.z), q4, s3.set(s, s, s)); rocks.setMatrixAt(i, m4); }); rocks.instanceMatrix.needsUpdate = true;
      cracks.position.y = tp[3] - .08; const gk = smooth(.45, .75, v), tk = smooth(.62, 1, v); grass.userData.keep(gk); shrubs.userData.keep(gk); vegG.visible = v > .42; trees.scale.setScalar(1); trees.visible = tk > .05; trees.scale.y = Math.max(.05, tk); roots.visible = worms[0].visible = worms[1].visible = tk > .15; roots.scale.y = Math.max(.02, tk);
      bG.clear(); const x1 = W / 2 + .35, x2 = W / 2 + 1.75; const on1 = th[1] > .2, on2 = th[2] > .2; if (on1) bG.add(bracket(x1, F, -cum(1), 0, 0x1f3a52, .035, .16)); if (on2) bG.add(bracket(x2, F, -cum(2), 0, 0x1f3a52, .035, .16)); lDat.position.set(x1 + .5, -cum(1) / 2, F); lVo.position.set(x2 + .9, -cum(2) / 2, F); lDat.visible = on1; lVo.visible = on2;
      api.readout(v < .999 ? `<b>Thời gian hình thành</b>: ${Math.round(v * 100)}%<br>${v < .3 ? 'Đá gốc đang bị phong hoá' : v < .6 ? 'Hình thành tầng đá mẹ, sinh vật bắt đầu phát triển' : 'Mùn tích luỹ, hình thành các tầng đất'}` : null);
      if (!state.prog) { if (v >= .999 && state.from0) api.done('grow'); if (v < .05) state.from0 = true; }
    };
    api.heading('Thời gian');
    api.slider('age', 'Thời gian hình thành đất', { min: 0, max: 1, step: .01, value: 1, format: v => `${Math.round(v * 100)}%` }, apply);
  },
};
