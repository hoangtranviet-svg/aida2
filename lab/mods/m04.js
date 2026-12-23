// 3D-04 · Bài 4 – Sự hình thành Trái Đất, vỏ Trái Đất và vật liệu cấu tạo vỏ Trái Đất
import { THREE, starfield, atmosphere } from '../core.js?v=20261223l';
import { earthTexture, cloudTexture } from '../earth.js?v=20261223l';
import { v3, rnd, fbm, ridge, smooth, clamp, lerp, mixC, terrain, waterBlock, surf, puffTex, plant, scatter, sunlight, ribbon } from '../gfx.js?v=20261223l';

const R = 3; const km = d => R * (6371 - d) / 6371; // bán kính ứng với độ sâu d (km)
const LAYERS = [
  { id: 'vo', name: 'Vỏ Trái Đất', r0: km(70), r1: R, col: 0x9b7653, depth: '0 – 70 km', html: 'Lớp ngoài cùng, rắn, mỏng: dày khoảng <b>5 km ở đại dương</b> và tới <b>70 km ở lục địa</b>. Chiếm khoảng 1% thể tích, 0,5% khối lượng Trái Đất. <i>(Trên mô hình đã phóng to độ dày để dễ quan sát.)</i>' },
  { id: 'mantitren', name: 'Man-ti trên', r0: km(700), r1: km(70), col: 0xd9772b, depth: '≈ 70 – 700 km', html: 'Vật chất ở trạng thái quánh dẻo. Phần trên cùng của man-ti cùng với vỏ Trái Đất tạo thành <b>thạch quyển</b>, trôi trên lớp quánh dẻo bên dưới.' },
  { id: 'mantiduoi', name: 'Man-ti dưới', r0: km(2900), r1: km(700), col: 0xc4521f, depth: '≈ 700 – 2 900 km', html: 'Vật chất ở trạng thái rắn. Man-ti chiếm khoảng 80% thể tích và 68,5% khối lượng Trái Đất.' },
  { id: 'nhanngoai', name: 'Nhân ngoài', r0: km(5100), r1: km(2900), col: 0xff9a2e, depth: '2 900 – 5 100 km', html: 'Vật chất ở <b>trạng thái lỏng</b>, nhiệt độ rất cao (khoảng 5 000 °C). Thành phần chủ yếu là sắt, ni-ken. Sự chuyển động của nhân ngoài tạo ra từ trường Trái Đất.' },
  { id: 'nhantrong', name: 'Nhân trong', r0: 0, r1: km(5100), col: 0xffe27a, depth: '5 100 – 6 371 km', html: 'Vật chất ở <b>trạng thái rắn</b> do áp suất cực lớn, thành phần chủ yếu là sắt và ni-ken; nhiệt độ có thể tới khoảng 5 000 – 6 000 °C.' },
];
// tỉ lệ thật làm vỏ quá mỏng: phóng to vỏ thành 0,12 đơn vị
LAYERS[0].r0 = R - 0.12; LAYERS[1].r1 = R - 0.12;

export default {
  id: '3D-04', code: 'DL10.B04', title: 'Sự hình thành Trái Đất, vỏ Trái Đất',
  objectives: [{ c: 'DL10.02.01', t: 'Nguồn gốc hình thành Trái Đất, đặc điểm vỏ Trái Đất, vật liệu cấu tạo' }],
  sources: [
    { t: 'USGS – This Dynamic Earth: Inside the Earth', u: 'https://pubs.usgs.gov/gip/dynamic/inside.html' },
    { t: 'NASA Solar System Exploration – Earth: Facts', u: 'https://science.nasa.gov/earth/facts/' },
    { t: 'SGK Địa lí 10 – KNTT, Bài 4 (Hình 4.1, 4.2)', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Độ dày các lớp theo tỉ lệ thật, riêng vỏ Trái Đất được phóng to để nhìn thấy được.',
  view: { pos: [-6.2, 3.4, 8.6], target: [0, 0, 0] },
  steps: [
    { title: 'Trái Đất hình thành như thế nào?', html: '<p>Theo giả thuyết phổ biến, khoảng <b>4,6 tỉ năm trước</b>, một đám mây bụi và khí khổng lồ (tinh vân Mặt Trời) quay và co lại. Phần lớn vật chất dồn về tâm tạo thành Mặt Trời; phần còn lại tạo thành vành đĩa, các hạt va chạm, kết dính dần thành các hành tinh, trong đó có Trái Đất.</p><div class="tip">Kéo thanh “Thời gian” để xem quá trình kết tụ.</div>',
      enter: a => { a.state.show('form'); a.fly([0, 7.5, 13], [0, 0, 0]); } },
    { title: 'Cấu trúc bên trong Trái Đất', html: '<p>Theo chiều sâu, Trái Đất gồm 3 lớp chính: <b>vỏ Trái Đất</b>, <b>man-ti</b> (trên và dưới) và <b>nhân</b> (ngoài và trong). Càng vào sâu, nhiệt độ và áp suất càng tăng.</p><div class="tip">Mô hình đã bổ đi một phần tư. Bấm vào tên từng lớp để xem đặc điểm.</div>',
      enter: a => { a.state.show('inner'); a.fly([-6.2, 3.4, 8.6], [0, 0, 0]); } },
    { title: 'Vỏ lục địa và vỏ đại dương', html: '<p>Vỏ Trái Đất có hai kiểu:</p><ul><li><b>Vỏ lục địa</b>: dày (trung bình 35 – 40 km, ở miền núi tới 70 km), gồm tầng trầm tích, tầng granit và tầng badan.</li><li><b>Vỏ đại dương</b>: mỏng (5 – 10 km), không có tầng granit.</li></ul><p>Ranh giới giữa vỏ và man-ti gọi là mặt <b>Mô-hô</b>.</p>',
      enter: a => { a.state.show('crust'); a.fly([-1.2, 3.3, 11], [0, -.75, 0]); } },
    { title: 'Vật liệu cấu tạo vỏ Trái Đất', html: '<p>Vỏ Trái Đất được cấu tạo bởi <b>khoáng vật</b> và <b>đá</b>.</p><ul><li><b>Đá mác-ma</b> (granit, badan): do mác-ma nguội đặc lại.</li><li><b>Đá trầm tích</b> (đá vôi, sét…): do vật liệu lắng tụ, nén chặt.</li><li><b>Đá biến chất</b> (đá hoa, gơ-nai…): đá cũ bị biến đổi do nhiệt độ, áp suất cao.</li></ul>',
      enter: a => { a.state.show('crust'); a.fly([5.4, 2.8, 8.6], [.9, -.9, 0]); } },
  ],
  tasks: [
    { id: 'form', text: 'Kéo thời gian đến khi <b>Trái Đất hình thành xong</b>.' },
    { id: 'core', text: 'Bấm vào lớp có vật chất ở <b>trạng thái lỏng</b>.', hint: 'Bước 2' },
    { id: 'litho', text: 'Tìm lớp có phần trên cùng góp phần tạo nên <b>thạch quyển</b>.' },
    { id: 'granit', text: 'Bấm vào tầng <b>granit</b> và cho biết nó chỉ có ở kiểu vỏ nào.', hint: 'Bước 3' },
  ],

  async setup(api) {
    const { scene, state } = api;
    starfield(scene); sunlight(api, { pos: [-5, 8, 9], power: 2.3, fill: .7 });
    const [tex, cl] = await Promise.all([earthTexture({ mode: 'natural' }), cloudTexture()]);
    const groups = { form: new THREE.Group(), inner: new THREE.Group(), crust: new THREE.Group() };
    Object.values(groups).forEach(g => scene.add(g));

    // ========== A. Hình thành: tinh vân → đĩa bụi → các vi hành tinh → Trái Đất ==========
    {
      const g = groups.form; g.userData.noShadow = true; const r = rnd(4);
      const sunM = new THREE.Mesh(new THREE.SphereGeometry(.85, 48, 32), new THREE.MeshBasicMaterial({ color: 0xfff0c0, toneMapped: false })); g.add(sunM, api.glow('#ffb24a', 5.4), api.glow('#ffdf9a', 2.8));
      const pl = new THREE.PointLight(0xffd9a0, 60, 0, 1.6); g.add(pl);
      // mây khí, bụi mềm trong mặt phẳng đĩa
      const puffs = []; const pc = [0x7a4bb8, 0xc25a3a, 0xe0934a, 0x4a67c0];
      for (let i = 0; i < 90; i++) { const rr = 1.8 + r() * 6.4, a = r() * 6.28; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: pc[rr < 3.6 ? 2 : i % 4], transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, rotation: 0 })); m.scale.set(2.6 + r() * 1.8, 1.1 + r() * .7, 1); g.add(m); puffs.push({ m, rr, a, y: (r() - .5) * .3 }); }
      const N = 4200, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), P = []; const c = new THREE.Color();
      for (let i = 0; i < N; i++) { const rr = 1.7 + Math.pow(r(), .8) * 6.8; P.push({ rr, a: r() * 6.28, y: (r() - .5) * .28 * (.4 + rr / 8), f: r(), d: v3().randomDirection().multiplyScalar(.6) }); c.setHSL(.05 + r() * .06, .6, .45 + r() * .4); col.set([c.r, c.g, c.b], i * 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const dust = new THREE.Points(geo, new THREE.PointsMaterial({ map: puffTex(), vertexColors: true, size: .13, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; g.add(dust);
      const NR = 260, rg = new THREE.IcosahedronGeometry(.07, 1); { const p = rg.attributes.position; for (let i = 0; i < p.count; i++) { const k = .7 + .6 * fbm(p.getX(i) * 30, p.getY(i) * 30 + p.getZ(i) * 20, 2); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } rg.computeVertexNormals(); }
      const rocks = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ color: 0xb08a6a, roughness: 1 }), NR); rocks.frustumCulled = false; g.add(rocks); const RK = Array.from({ length: NR }, () => ({ rr: 4.1 + r() * 1.8, a: (r() - .5) * 5.2, y: (r() - .5) * .3, s: .4 + r() * 1.5, t: r() * .85 })); const o3 = new THREE.Object3D();
      const orbit = new THREE.Mesh(new THREE.TorusGeometry(5, .006, 6, 160), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .18 })); orbit.rotation.x = Math.PI / 2; g.add(orbit);
      const proto = new THREE.Group(); g.add(proto);
      const hot = new THREE.Mesh(new THREE.SphereGeometry(.62, 64, 48), surf(0x3a1c12, { kind: 'plain', scale: 5, amp: .9, emissive: 0xff4a12, emI: .9 })); proto.add(hot);
      const blue = new THREE.Mesh(new THREE.SphereGeometry(.625, 64, 48), new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0, roughness: .8 })); proto.add(blue); const hal = api.glow('#ff7a30', 2.4); proto.add(hal);
      const tl = api.label('', { cls: 'big', pos: v3(0, 3.1, 0), parent: g });
      state.formT = 0; state.formAngle = 0; const pp = v3();
      const update = () => {
        const t = state.formT, k = clamp((t - .12) / .8), A = state.formAngle; pp.set(Math.cos(A) * 5, 0, Math.sin(A) * 5);
        for (let i = 0; i < N; i++) { const q = P[i], a = q.a + A * Math.pow(5 / q.rr, 1.5); let x = Math.cos(a) * q.rr, y = q.y * (1 - k * .5), z = Math.sin(a) * q.rr; const own = q.rr > 3.7 && q.rr < 6.4; if (own) { const kk = smooth(q.f * .6, q.f * .6 + .4, k); x = lerp(x, pp.x + q.d.x, kk); y = lerp(y, pp.y + q.d.y, kk); z = lerp(z, pp.z + q.d.z, kk); } pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; }
        geo.attributes.position.needsUpdate = true; dust.material.opacity = .95 - k * .5;
        puffs.forEach(({ m, rr, a, y }) => { const b = a + A * Math.pow(5 / rr, 1.5); m.position.set(Math.cos(b) * rr, y, Math.sin(b) * rr); m.material.opacity = .17 * (1 - k * .85); });
        RK.forEach((q, i) => { const on = smooth(.02, .15, k) * (1 - smooth(q.t, q.t + .1, k)); const a = A + q.a * (1 - k * .8); const rr = lerp(q.rr, 5, k * .8); o3.position.set(Math.cos(a) * rr, q.y * (1 - k), Math.sin(a) * rr); o3.rotation.set(A * 3 + i, A * 2, i); o3.scale.setScalar(Math.max(.001, q.s * on)); o3.updateMatrix(); rocks.setMatrixAt(i, o3.matrix); }); rocks.instanceMatrix.needsUpdate = true;
        proto.position.copy(pp); proto.scale.setScalar(.12 + .98 * smooth(.05, .95, k)); proto.rotation.y = A * 6; const cool = smooth(.9, 1, t); hot.material.emissiveIntensity = lerp(1.1, .5, k); hot.visible = cool < 1; blue.material.opacity = cool; blue.visible = cool > 0; hal.material.opacity = 1 - cool;
        const ty = 4.6 - .1 * t; api.setLabelText(tl, t < .12 ? '≈ 4,6 tỉ năm trước: tinh vân Mặt Trời' : t < .9 ? `≈ ${ty.toFixed(2).replace('.', ',')} tỉ năm trước: các hạt va chạm, kết tụ` : t < .99 ? 'Trái Đất nguyên thuỷ nguội dần' : 'Trái Đất hình thành');
        if (t >= .99) api.done('form');
      };
      state.formUpdate = update; update();
      api.onTick(dt => { if (state.cur !== 'form') return; state.formAngle += dt * .16; update(); });
    }

    // ========== B. Cấu trúc bên trong (bổ một phần tư) ==========
    {
      const g = groups.inner; const PH0 = Math.PI / 2, PHL = Math.PI * 1.5; g.userData.noShadow = true;
      const hr = tex.userData.hr; const uvFix = geo => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, .25 + uv.getX(i) * .75); return geo; };
      g.add(new THREE.Mesh(uvFix(new THREE.SphereGeometry(R, 128, 96, PH0, PHL)), new THREE.MeshStandardMaterial({ map: tex, bumpMap: hr, bumpScale: 3, roughness: .9 })));
      g.add(new THREE.Mesh(uvFix(new THREE.SphereGeometry(R * 1.012, 96, 64, PH0, PHL)), new THREE.MeshStandardMaterial({ color: 0xffffff, alphaMap: cl, transparent: true, opacity: .75, depthWrite: false })));
      g.add(atmosphere(R));
      // mặt cắt: mỗi lớp là một nửa vành khuyên có vân vật chất, càng sâu càng sáng nóng
      const LK = [{ k: 'soil', s: 6, a: .35, e: 0 }, { k: 'plain', s: 2.2, a: .75, e: .16 }, { k: 'plain', s: 1.5, a: .7, e: .22 }, { k: 'plain', s: 1.3, a: .8, e: .55 }, { k: 'plain', s: 2, a: .25, e: .8 }];
      const half = (L, i, rot) => { const q = LK[i]; const m = new THREE.Mesh(new THREE.RingGeometry(Math.max(L.r0, .001), L.r1, 128, 6, -Math.PI / 2, Math.PI), surf(L.col, { kind: q.k, scale: q.s, amp: q.a, emissive: L.col, emI: q.e, side: THREE.DoubleSide })); m.rotation.y = rot; return m; };
      LAYERS.forEach((L, i) => {
        const info = { title: `${L.name} (${L.depth})`, html: L.html, id: L.id, onPick: () => { if (L.id === 'nhanngoai') api.done('core'); if (L.id === 'mantitren') api.done('litho'); } };
        const parts = i === 4 ? [new THREE.Mesh(new THREE.SphereGeometry(L.r1, 64, 48), surf(L.col, { kind: 'plain', scale: 2.4, amp: .22, emissive: 0xffb84a, emI: .75 }))] : [half(L, i, Math.PI), half(L, i, -Math.PI / 2)];
        parts.forEach(p => { g.add(p); api.hotspot(p, info); });
        if (i && i < 4) [Math.PI, -Math.PI / 2].forEach(ry => { const e = new THREE.Mesh(new THREE.TorusGeometry(L.r1, .012, 6, 128, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: .55 })); e.rotation.set(0, ry, -Math.PI / 2, 'YXZ'); g.add(e); });
        // nhãn đặt ngoài quả cầu, có đường dẫn vào đúng lớp
        const rm = i === 4 ? L.r1 : (L.r0 + L.r1) / 2, a = [66, 50, 33, 14, -8][i] * Math.PI / 180; const from = i === 4 ? v3(-L.r1 * .7, 0, L.r1 * .7) : v3(0, Math.sin(a) * rm, Math.cos(a) * rm);
        api.label(`${L.name}<br><small>${L.depth}</small>`, { pos: v3(-.4, [3.05, 2.05, 1.05, .05, -.95][i], 3.75), from, parent: g, onClick: info, prio: 2 });
      });
      // dòng đối lưu trong man-ti
      [[1, -.55], [-1, .55]].forEach(([d, a0]) => { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * 6.28 * d; const rr = lerp(LAYERS[2].r0, LAYERS[1].r1, .5) + Math.cos(t) * .5, an = a0 - .35 + Math.sin(t) * .3; pts.push(v3(-Math.cos(an) * rr, Math.sin(an) * rr, .012)); } ribbon(api, new THREE.CatmullRomCurve3(pts, true), { color: 0xffe0a8, width: .1, up: v3(0, 0, 1), speed: .5, opacity: .8, taper: false, parent: g }); });
      api.onTick(dt => { if (state.cur === 'inner' && api.get('spin')) g.rotation.y += dt * .15; });
    }

    // ========== C. Khối vỏ Trái Đất: rìa đại dương – lục địa ==========
    {
      const g = groups.crust, D = 4; const cont = x => smooth(-1.3, .7, x);
      const mt = (x, z) => smooth(1.3, 3.1, x) * (1 - smooth(4.4, 5.6, x) * .5) * (.35 + 1.25 * ridge(x * .75 + 4, z * .75 + 2, 5));
      const h = (x, z) => lerp(-1.05 + .1 * fbm(x * 1.3, z * 1.3), .13 + .14 * fbm(x, z + 7), cont(x)) + mt(x, z);
      const sed = (x, z, t) => t - lerp(.17, .36, cont(x)) * (1 - .72 * smooth(1.6, 3, x)); const gra = (x, z, t) => Math.min(sed(x, z, t), lerp(sed(x, z, t), -1.55, smooth(-1.25, .3, x)));
      const moho = x => lerp(-1.78, -2.3, smooth(-1.3, .9, x)) - .32 * smooth(1.4, 3.2, x);
      const land = terrain({ w: 10, d: D, nx: 200, nz: 80, h, amp: .32, scale: 1.8,
        color: (x, z, y, s) => { if (y < .02) return mixC([.52, .47, .38], [.86, .79, .6], smooth(-.6, .02, y)); if (y > 1.05 + .25 * fbm(x * 3, z * 3)) return [.95, .97, 1]; const gr = mixC([.36, .55, .25], [.27, .45, .22], fbm(x * 2, z * 2)); return y < .07 ? [.87, .8, .62] : mixC(gr, [.47, .43, .39], Math.max(smooth(.5, .95, y), smooth(.9, 1.7, s))); },
        layers: [{ c: 0xd9bd84, y: sed, kind: 'rock', scale: 1.8, amp: .22 }, { c: 0xd9a097, y: gra, kind: 'soil', scale: 2.6, amp: .34 }, { c: 0x4a5058, y: x => moho(x), kind: 'soil', scale: 2, amp: .4 }, { c: 0x9a4a24, y: () => -3.15, kind: 'plain', scale: 1.2, amp: .6 }] });
      g.add(land); const [sS, sG, sB, sM] = land.userData.strips; sM.material.emissive.set(0x7a2a08); sM.material.emissiveIntensity = .35;
      const sea = waterBlock(api, 5.6, D - .02, 1.15, { color: 0x2f86c6, deep: 0x14588f, sides: 'sw', opacity: .82 }); sea.position.set(-2.21, 0, 0); g.add(sea);
      const f = v => v >= .15 && !0; const tr = scatter(120, { x0: .75, x1: 3.2, z0: -D / 2 + .15, z1: D / 2 - .15, h, ok: (x, z) => { const y = h(x, z); return y > .1 && y < .6; }, gap: .17, s: [.26, .42], seed: 3 }); g.add(plant('conifer', tr.filter((_, i) => i % 3)), plant('broad', tr.filter((_, i) => i % 3 === 0)));
      const I = { manti: ['Man-ti', 'Lớp nằm dưới vỏ Trái Đất, ranh giới là mặt Mô-hô.'], 'badan-dd': ['Tầng badan', 'Đá badan sẫm màu, nặng; có ở cả vỏ đại dương và vỏ lục địa.'], 'tt-dd': ['Trầm tích', 'Tầng trầm tích mỏng phủ trên đáy đại dương.'], 'badan-ld': ['Tầng badan', 'Tầng dưới cùng của vỏ lục địa.'], granit: ['Tầng granit', 'Gồm đá granit và các loại đá nhẹ khác. <b>Chỉ có ở vỏ lục địa</b>, vỏ đại dương không có tầng này.'], 'tt-ld': ['Tầng trầm tích', 'Do vật liệu vụn, sét lắng tụ và nén chặt; không liên tục, dày mỏng khác nhau.'] };
      const inf = id => ({ title: I[id][0], html: I[id][1], id, onPick: () => { if (id === 'granit') api.done('granit'); } });
      api.hotspot(sS, p => inf(p.x < -.3 ? 'tt-dd' : 'tt-ld')); api.hotspot(sG, () => inf('granit')); api.hotspot(sB, p => inf(p.x < -.3 ? 'badan-dd' : 'badan-ld')); api.hotspot(sM, () => inf('manti'));
      const L = (id, x, y) => api.label(I[id][0], { cls: 'sm', pos: v3(x, y, D / 2 + .05), parent: g, onClick: () => inf(id) });
      L('tt-dd', -3.6, -1.1); L('badan-dd', -2.4, -1.5); L('manti', -2.4, -2.7); L('tt-ld', 1.5, .03); L('granit', 2.3, -.75); L('badan-ld', 2.3, -2.05);
      // mặt Mô-hô: đường đứt nét trắng theo đúng ranh giới vỏ – man-ti
      const mp = []; for (let i = 0; i <= 80; i++) { const x = -5 + i / 8; mp.push(v3(x, moho(x), D / 2 + .012)); } for (let i = 0; i < 80; i += 2) g.add(api.tube([mp[i], mp[i].clone().lerp(mp[i + 1], .5), mp[i + 1]], .016, 0xffffff, { seg: 4 }));
      api.label('Mặt Mô-hô', { cls: 'sm warm', pos: v3(-.1, -1.98, D / 2 + .1), parent: g });
      api.label('Đại dương', { cls: 'cold', pos: v3(-3, -.35, D / 2 + .05), parent: g });
      api.label('Vỏ đại dương (5 – 10 km)', { cls: 'big cold', pos: v3(-3, .85, 0), parent: g });
      api.label('Vỏ lục địa (35 – 70 km)', { cls: 'big warm', pos: v3(2.6, 2.15, 0), parent: g });
    }

    state.show = name => { state.cur = name; for (const [k, g] of Object.entries(groups)) g.visible = k === name; ctlForm.style.display = name === 'form' ? '' : 'none'; ctlInner.style.display = name === 'inner' ? '' : 'none'; api.legend(name === 'inner' ? LAYERS.map(L => ({ c: '#' + L.col.toString(16).padStart(6, '0'), t: `${L.name} · ${L.depth}` })) : null); };
    const base = api.controlsBox;
    const ctlForm = document.createElement('div'); base.append(ctlForm); api.controlsBox = ctlForm; api.heading('Thời gian');
    api.slider('formT', 'Quá trình hình thành', { min: 0, max: 1, step: .01, value: 0, format: v => v < .12 ? 'tinh vân' : v < .99 ? 'đang kết tụ' : 'hoàn thành' }, v => { state.formT = v; state.formUpdate?.(); });
    const ctlInner = document.createElement('div'); base.append(ctlInner); api.controlsBox = ctlInner; api.heading('Tuỳ chọn');
    api.toggle('spin', 'Xoay mô hình', false, () => {});
    api.controlsBox = base;
  },
};
