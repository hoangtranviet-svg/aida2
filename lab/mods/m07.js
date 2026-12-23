// 3D-07 · Bài 7 – Nội lực và ngoại lực
import { THREE } from '../core.js?v=20261223f';
import { v3, fbm, ridge, noise, smooth, clamp, lerp, mixC, terrain, waterBlock, surf, plant, plantGeo, plantMat, scatter, river, arrow3, sky, sunlight, rnd, cloud, precip } from '../gfx.js?v=20261223f';

const LAYER_COLS = [0xd9c08a, 0xb98a5a, 0xe2d2a8, 0x9c6b45, 0xcbb07a, 0x8a5a3a];

export default {
  id: '3D-07', code: 'DL10.B07', title: 'Nội lực và ngoại lực',
  objectives: [{ c: 'DL10.03.03', t: 'Khái niệm, nguyên nhân, tác động của nội lực, ngoại lực' }, { c: 'DL10.03.04', t: 'Phân tích sơ đồ, tranh ảnh về tác động của nội lực, ngoại lực' }],
  sources: [
    { t: 'USGS – Folds and faults (Geology in the Parks)', u: 'https://www.nps.gov/subjects/geology/geologic-structures.htm' },
    { t: 'British Geological Survey – Weathering and erosion', u: 'https://www.bgs.ac.uk/discovering-geology/' },
    { t: 'SGK Địa lí 10 – KNTT, Bài 7 (Hình 7.1 – 7.3)', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Thời gian trên mô hình được rút ngắn: các quá trình thực tế diễn ra trong hàng nghìn đến hàng triệu năm.',
  view: { pos: [0, 5, 13], target: [0, 0, 0] },
  steps: [
    { title: 'Nội lực là gì?', html: '<p><b>Nội lực</b> là lực phát sinh từ bên trong Trái Đất. Nguyên nhân chủ yếu do nguồn năng lượng trong lòng Trái Đất: sự phân huỷ các chất phóng xạ, sự dịch chuyển vật chất theo trọng lực, năng lượng của các phản ứng hoá học…</p><p>Nội lực tác động qua <b>vận động kiến tạo</b>: theo phương thẳng đứng (nâng lên, hạ xuống) và theo phương nằm ngang (uốn nếp, đứt gãy).</p>',
      enter: a => { a.state.show('fold'); a.set('p', 0); a.fly([-2, 4.6, 12.6], [0, -.5, 0]); } },
    { title: 'Hiện tượng uốn nếp', html: '<p>Các lớp đá có độ dẻo cao bị <b>nén ép theo phương nằm ngang</b> → uốn cong thành nếp uốn, không bị phá vỡ tính liên tục. Cường độ nén ép mạnh tạo nên các <b>dãy núi uốn nếp</b>.</p><div class="tip">Kéo thanh “Lực nén ép”.</div>',
      enter: a => { a.state.show('fold'); a.set('p', .75); a.fly([3, 4.4, 12], [0, -.2, 0]); } },
    { title: 'Hiện tượng đứt gãy', html: '<p>Ở vùng đá cứng, vận động theo phương nằm ngang làm đá bị <b>gãy vỡ và dịch chuyển</b>:</p><ul><li>Bộ phận trồi lên: <b>địa luỹ</b> (VD: khối núi Con Voi).</li><li>Bộ phận sụt xuống: <b>địa hào</b> (VD: thung lũng sông Hồng, hồ Bai-can).</li></ul>',
      enter: a => { a.state.show('fault'); a.set('p', .7); a.fly([-3, 4.8, 12.4], [0, -.4, 0]); } },
    { title: 'Ngoại lực là gì?', html: '<p><b>Ngoại lực</b> là lực phát sinh ở bên ngoài, trên bề mặt Trái Đất. Nguyên nhân chủ yếu là <b>năng lượng bức xạ Mặt Trời</b>. Ngoại lực tác động thông qua các quá trình: <b>phong hoá → bóc mòn → vận chuyển → bồi tụ</b>.</p>',
      enter: a => { a.state.show('ero'); a.set('p', 0); a.fly([-3.6, 5.8, 13.8], [.2, .9, 0]); } },
    { title: 'Ngoại lực san bằng địa hình', html: '<ul><li><b>Phong hoá</b>: đá bị phá huỷ, biến đổi tại chỗ (lí học, hoá học, sinh học).</li><li><b>Bóc mòn</b>: dòng nước, gió, sóng, băng hà… làm sản phẩm phong hoá dời khỏi vị trí ban đầu (xâm thực tạo khe rãnh, thung lũng).</li><li><b>Vận chuyển</b> và <b>bồi tụ</b>: vật liệu được mang đi rồi tích tụ ở nơi thấp (bãi bồi, đồng bằng châu thổ).</li></ul><p>Xu hướng chung: nội lực làm bề mặt <b>gồ ghề</b>, ngoại lực có xu hướng <b>san bằng</b>.</p><div class="tip">Kéo thanh “Thời gian”.</div>',
      enter: a => { a.state.show('ero'); a.set('p', .8); a.fly([-4.6, 6.4, 13], [.2, .6, 0]); } },
  ],
  tasks: [
    { id: 'fold', text: 'Tăng lực nén ép để tạo <b>nếp uốn</b> rõ nhất.' },
    { id: 'horst', text: 'Chuyển sang <b>địa luỹ</b> và bấm vào khối trồi lên.' },
    { id: 'graben', text: 'Chuyển sang <b>địa hào</b> và bấm vào khối sụt xuống.' },
    { id: 'delta', text: 'Kéo thời gian đến cuối để thấy <b>bồi tụ</b> tạo đồng bằng ở chân núi.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    sky(api, { sun: [-6, 7, -9] }); sunlight(api, { pos: [-6, 10, 8], power: 2.7 });
    const groups = { fold: new THREE.Group(), fault: new THREE.Group(), ero: new THREE.Group() };
    Object.values(groups).forEach(g => scene.add(g));
    const L = 10, D = 4.4, TH = .46; const KIND = i => ({ kind: i % 2 ? 'soil' : 'rock', scale: 1.7, amp: .28 });
    state.p = 0;

    // ===== uốn nếp: các lớp đá cong liên tục, không đứt =====
    const sq = () => 1 - state.p * .22, A = () => state.p * 1.25; const wave = (x, z) => A() * Math.sin(x * 1.12 + .9 + z * .06) * (1 - .25 * smooth(3, 5, Math.abs(x)));
    const foldH = (x, z) => .05 + wave(x, z) + .1 * fbm(x * 1.4, z * 1.4) + state.p * .35 * ridge(x * 1.1, z * .9 + 3) * smooth(.1, 1, wave(x, z));
    const mkTree = scatter(70, { x0: -4.8, x1: 4.8, z0: -D / 2 + .2, z1: D / 2 - .2, gap: .35, s: [.32, .5], seed: 4 }); const treeM = plant('conifer', mkTree); groups.fold.add(treeM);
    const fold = terrain({ w: L, d: D, nx: 130, nz: 44, h: foldH, amp: .32, scale: 1.8, color: (x, z, y, s) => mixC(mixC([.43, .58, .3], [.33, .5, .26], fbm(x * 2, z * 2)), [.58, .52, .44], Math.max(smooth(.9, 1.5, y), smooth(1.1, 1.7, s))),
      layers: LAYER_COLS.map((c, i) => ({ c, ...KIND(i), y: (x, z) => -TH * (i + 1) - .02 + wave(x, z) * (1 - i * .035) })) }); groups.fold.add(fold);
    const o3 = new THREE.Object3D();
    const foldBuild = () => { fold.userData.build(); fold.scale.x = treeM.scale.x = sq(); mkTree.forEach((p, i) => { o3.position.set(p.x, foldH(p.x, p.z) - .02, p.z); o3.rotation.set(0, p.r, 0); o3.scale.set(p.s / sq(), p.s, p.s); o3.updateMatrix(); treeM.setMatrixAt(i, o3.matrix); }); treeM.instanceMatrix.needsUpdate = true; };
    const pushL = arrow3(v3(-2.2, 0, 0), v3(0, 0, 0), 0xe0452f, { r: .17, head: .75, hr: 2.3 }), pushR = arrow3(v3(2.2, 0, 0), v3(0, 0, 0), 0xe0452f, { r: .17, head: .75, hr: 2.3 }); groups.fold.add(pushL, pushR);
    const lpL = api.label('Lực nén ép', { cls: 'warm', pos: v3(), parent: groups.fold }), lpR = api.label('Lực nén ép', { cls: 'warm', pos: v3(), parent: groups.fold });
    const lFold = api.label('Nếp uốn → dãy núi uốn nếp', { pos: v3(.6, 2.9, 0), parent: groups.fold });
    const lUp = api.label('Nếp lồi', { cls: 'sm', pos: v3(), parent: groups.fold }), lDn = api.label('Nếp lõm', { cls: 'sm', pos: v3(), parent: groups.fold });

    // ===== đứt gãy: khối giữa trượt dọc hai mặt đứt gãy nghiêng =====
    const TAN = .32; const mats = LAYER_COLS.slice(0, 5).map((c, i) => surf(c, { ...KIND(i), side: THREE.DoubleSide })), gm = surf(0x6f9a4c, { kind: 'grass', scale: 1.8, amp: .32 });
    // khối hình thang nhiều lớp; xl(y), xr(y) là hai mặt bên
    const wedge = (xl, xr) => { const g = new THREE.Group(), z = D / 2; mats.forEach((m, i) => { const y1 = -i * TH, y0 = y1 - TH, p = []; const q = (a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d); const a = [xl(y0), y0], b = [xr(y0), y0], c = [xr(y1), y1], d = [xl(y1), y1]; q([...a, z], [...b, z], [...c, z], [...d, z]); q([...b, -z], [...a, -z], [...d, -z], [...c, -z]); q([...a, -z], [...a, z], [...d, z], [...d, -z]); q([...b, z], [...b, -z], [...c, -z], [...c, z]); if (i === mats.length - 1) q([...a, -z], [...b, -z], [...b, z], [...a, z]); const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); e.computeVertexNormals(); g.add(new THREE.Mesh(e, m)); });
      const x0 = xl(0), x1 = xr(0), w = x1 - x0; const e = new THREE.PlaneGeometry(w, D, Math.max(8, Math.round(w * 9)), 36).rotateX(-Math.PI / 2); const P = e.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) + (x0 + x1) / 2, zz = P.getZ(i); const ed = smooth(0, .3, Math.min(x - x0, x1 - x, D / 2 - Math.abs(zz))); P.setXYZ(i, x, .012 + ed * .2 * fbm(x * 1.5 + 5, zz * 1.5), zz); } e.computeVertexNormals(); g.add(new THREE.Mesh(e, gm));
      g.add(plant('conifer', scatter(Math.round(w * 7), { x0: x0 + .2, x1: x1 - .2, z0: -D / 2 + .25, z1: D / 2 - .25, h: (x, zz) => .04 + .13 * fbm(x * 1.5 + 5, zz * 1.5), gap: .34, s: [.34, .52], seed: Math.round(x0 * 7) + 40 }))); return g; };
    const X = L / 6; const faults = {}; // địa luỹ: mặt đứt gãy choãi ra phía dưới; địa hào: thu vào phía dưới
    [['horst', 1], ['graben', -1]].forEach(([k, s]) => { const g = new THREE.Group(); groups.fault.add(g); const fl = y => -X + s * y * TAN, fr = y => X - s * y * TAN; const bl = wedge(() => -L / 2, fl), bm = wedge(fl, fr), br = wedge(fr, () => L / 2); g.add(bl, bm, br); faults[k] = { g, bl, bm, br, s };
      [fl, fr].forEach(f => { const a = v3(f(.75), .75, D / 2 + .03), b = v3(f(-2.75), -2.75, D / 2 + .03); for (let q = 0; q < 12; q++) g.add(api.tube([a.clone().lerp(b, q / 12), a.clone().lerp(b, (q + .3) / 12), a.clone().lerp(b, (q + .6) / 12)], .022, 0xb3231a, { seg: 4 })); }); });
    const midInfo = () => state.ftype === 'horst'
      ? { title: 'Địa luỹ', html: 'Bộ phận <b>trồi lên</b> giữa các đường đứt gãy. Ví dụ ở Việt Nam: dãy núi Con Voi (Lào Cai – Yên Bái).', id: 'horst', onPick: () => api.done('horst') }
      : { title: 'Địa hào', html: 'Bộ phận <b>sụt xuống</b> giữa các đường đứt gãy. Ví dụ: thung lũng sông Hồng, hồ Bai-can (Nga), thung lũng tách giãn Đông Phi.', id: 'graben', onPick: () => api.done('graben') };
    Object.values(faults).forEach(f => f.bm.children.forEach(m => api.hotspot(m, midInfo)));
    const lMid = api.label('', { cls: 'big', pos: v3(0, 2.6, 0), parent: groups.fault, onClick: midInfo, prio: 3 });
    api.label('Đường đứt gãy', { cls: 'sm warm', pos: v3(3.6, -3.1, D / 2), from: v3(X + .55, -2.2, D / 2 + .03), parent: groups.fault });
    const aUp = arrow3(v3(0, -.5, 0), v3(0, .5, 0), 0xffc53a, { r: .09, head: .42 }), aW = new THREE.Group(); aW.add(aUp); groups.fault.add(aW);
    state.ftype = 'horst';

    // ===== phong hoá – bóc mòn – vận chuyển – bồi tụ =====
    const ero = groups.ero, EW = 12, ED = 7; const rz = x => .55 * Math.sin(x * .75) + .15 * Math.sin(x * 2.1);
    const mt = (x, z) => 3.7 * Math.exp(-(((x - 3.3) ** 2) / 5 + (z * z) / 7)) + 1.5 * Math.exp(-(((x - 4.6) ** 2) / 3 + ((z - 2.4) ** 2) / 2)) + 1.3 * Math.exp(-(((x - 4.2) ** 2) / 3 + ((z + 2.6) ** 2) / 2));
    const land = x => smooth(-4.6, -3.1, x);
    const eH = (x, z) => { const t = state.p, M = mt(x, z); const rug = M * (.45 + .85 * ridge(x * .62 + 2, z * .62 + 8, 6)), soft = M * .52 * (.75 + .35 * fbm(x * .8, z * .8)); const d = Math.abs(z - rz(x)); const up = smooth(-2.4, 2.4, x) * (1 - smooth(4.2, 5.4, x)); const val = (.35 + 1.15 * t) * Math.exp(-(d * d) / (.10 + .42 * t)) * up * Math.min(1, M * .8); const chan = .1 * Math.exp(-(d * d) / .05) * smooth(-4.5, -3, x);
      const fan = t * .95 * Math.exp(-(((x + 3.7) ** 2) / 2.1 + ((z - rz(-3.7)) ** 2) / 3.4)); const plain = t * .22 * smooth(-3.6, -1, x) * (1 - smooth(1, 3, x)); const b = lerp(-.95, .16, land(x)) + .1 * fbm(x, z) + plain; return Math.max(lerp(rug, soft, t) - val, -.05) + b - chan + Math.min(fan, Math.max(0, .24 - b)); };
    const terr = terrain({ w: EW, d: ED, nx: api.small ? 110 : 170, nz: api.small ? 64 : 100, h: eH, amp: .34, scale: 1.5, color: (x, z, y, s) => { const t = state.p, fan = t * Math.exp(-(((x + 3.5) ** 2) / 2.6 + ((z - rz(-3.7)) ** 2) / 4)); if (y < .03) return mixC([.5, .46, .37], [.87, .8, .62], smooth(-.7, .03, y)); if (y > 2.75 + .4 * noise(x * 3, z * 3) - s * .12) return [.95, .97, 1]; let c = mixC([.45, .62, .31], [.31, .49, .25], fbm(x * 1.6, z * 1.6)); c = mixC(c, [.55, .51, .47], Math.max(smooth(1.3, 2.3, y), smooth(1.15, 1.9, s))); return mixC(c, [.72, .70, .38], clamp(fan * 1.4) * .85); },
      layers: [{ c: 0x9a7448, kind: 'soil', scale: 1.6, amp: .3, y: (x, z, t) => t - .26 }, { c: 0xb79a78, kind: 'rock', scale: 1, amp: .3, y: (x, z, t) => Math.min(t - .3, -.95 + .12 * Math.sin(x * .8)) }, { c: 0x7c766e, kind: 'soil', scale: 1.2, amp: .32, y: () => -1.9 }] }); ero.add(terr);
    const sea = waterBlock(api, 3.4, ED - .02, .95, { color: 0x2f86c6, deep: 0x175a92, sides: 'sw', opacity: .84 }); sea.position.set(-4.29, 0, 0); ero.add(sea);
    const trees = scatter(260, { x0: -2.9, x1: 5.8, z0: -ED / 2 + .15, z1: ED / 2 - .15, h: eH, ok: (x, z) => eH(x, z) < 1.35 && Math.abs(z - rz(x)) > .5 && fbm(x * .9 + 9, z * .9) > .42, gap: .24, s: [.3, .5], seed: 8 }); const isB = (p, i) => p.y < .55 && i % 2 === 1; const tb = trees.filter(isB), tc = trees.filter((p, i) => !isB(p, i)); const T1 = plant('broad', tb), T2 = plant('conifer', tc); ero.add(T1, T2);
    const cl = cloud({ w: 3.4, h: .9, d: 1.6, n: 30, dark: .35, seed: 4 }); cl.position.set(3.6, 5.1, -.4); ero.add(cl); const rain = precip(api, { w: 2.8, d: 1.8, h: 2.4, n: 130 }); rain.position.set(3.5, 2.6, -.3); ero.add(rain);
    const NB = 90, rocks = new THREE.InstancedMesh(plantGeo('rock'), plantMat(), NB); rocks.frustumCulled = false; ero.add(rocks); const r = rnd(6), rd = Array.from({ length: NB }, () => ({ k: r(), dz: (r() - .5) * .16, s: .25 + r() * .5 }));
    const scree = scatter(60, { x0: 2, x1: 4.6, z0: -1.6, z1: 1.8, h: eH, gap: .16, s: [.2, .5], seed: 3 }); const screeM = plant('rock', scree); ero.add(screeM);
    let riv = null, rc = null; const lbls = {
      ph: api.label('Phong hoá (đá vỡ vụn)', { cls: 'sm', pos: v3(5.2, 4.1, 1), from: v3(3.6, 3, .3), parent: ero }), bm: api.label('Bóc mòn, xâm thực tạo thung lũng', { cls: 'sm', pos: v3(1.4, 3.4, 1.8), from: v3(2, 1, rz(2)), parent: ero }),
      vc: api.label('Vận chuyển', { cls: 'sm', pos: v3(-1.1, 1.5, 1.6), from: v3(-1, .2, rz(-1)), parent: ero }), bt: api.label('Bồi tụ → đồng bằng', { cls: 'sm warm', pos: v3(-3.6, 1.5, -.6), from: v3(-3.6, .25, -.4), parent: ero }) };
    const reseat = (m, L0) => { L0.forEach((p, i) => { o3.position.set(p.x, eH(p.x, p.z) - .03, p.z); o3.rotation.set(0, p.r, 0); o3.scale.setScalar(p.s); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); }); m.instanceMatrix.needsUpdate = true; };
    const updEro = () => { const t = state.p; terr.userData.build(); if (riv) { ero.remove(riv); riv.geometry.dispose(); } const pts = []; for (let x = 3.6; x >= -4.6; x -= .35) pts.push([x, rz(x), lerp(.34, .1, smooth(-4, 3.6, x)) * (1 + t * .5)]); riv = river(api, pts, .2, (x, z) => Math.max(.015, eH(x, z)), { lift: .035, mat: state.rm, opts: { color: 0x3f97cf, flow: [-1, 0] } }); state.rm = riv.material; ero.add(riv); rc = riv.userData.curve; reseat(T1, tb); reseat(T2, tc); reseat(screeM, scree); lbls.bt.visible = t > .45; lbls.bm.visible = t > .15; if (t > .97) api.done('delta'); };
    api.onTick(dt => { if (state.cur !== 'ero' || !rc) return; rd.forEach((d, i) => { d.k = (d.k + dt * .05) % 1; const p = rc.getPoint(d.k), s = d.s * lerp(1, .3, d.k); o3.position.set(p.x, Math.max(.01, eH(p.x, p.z)) + .03, p.z + d.dz); o3.rotation.set(d.k * 60, i, d.k * 40); o3.scale.setScalar(s * .8); o3.updateMatrix(); rocks.setMatrixAt(i, o3.matrix); }); rocks.instanceMatrix.needsUpdate = true; });

    const apply = p => {
      state.p = p;
      if (state.cur === 'fold') { foldBuild(); const e = L / 2 * sq(); pushL.position.set(-e - 2.4, -1.25, 0); pushR.position.set(e + 2.4, -1.25, 0); lpL.position.set(-e - 1.5, -.45, 0); lpR.position.set(e + 1.5, -.45, 0); lFold.visible = lUp.visible = lDn.visible = p > .4; const xu = (Math.PI / 2 - .9) / 1.12, xd = (Math.PI * 1.5 - .9) / 1.12; lUp.position.set(xu * sq(), wave(xu, 0) - .9, D / 2 + .1); lDn.position.set(xd * sq() - .1, wave(xd, 0) - .9, D / 2 + .1); if (p > .95) api.done('fold'); }
      else if (state.cur === 'fault') { const f = faults[state.ftype], dy = p * 1.05, s = f.s; for (const [k, q] of Object.entries(faults)) q.g.visible = k === state.ftype; f.bm.position.y = s * dy; const o = dy * TAN; f.bl.position.set(-o, -s * dy * .25, 0); f.br.position.set(o, -s * dy * .25, 0);
        lMid.element.innerHTML = state.ftype === 'horst' ? 'Địa luỹ (trồi lên)' : 'Địa hào (sụt xuống)'; lMid.visible = p > .3; lMid.position.y = (s > 0 ? 1.5 : 2) + s * dy * .9; aW.rotation.z = s > 0 ? 0 : Math.PI; aW.position.set(0, -1.1 + s * dy, D / 2 + .16); aW.visible = p > .05; }
      else if (state.cur === 'ero') updEro();
    };
    state.show = n => { state.cur = n; for (const [k, g] of Object.entries(groups)) g.visible = k === n; cf.style.display = n === 'fault' ? '' : 'none'; apply(api.get('p')); sp.labelText(n === 'fold' ? 'Lực nén ép' : n === 'fault' ? 'Mức độ dịch chuyển' : 'Thời gian (triệu năm)'); };
    api.heading('Mô phỏng');
    const sp = api.slider('p', 'Mức độ', { min: 0, max: 1, step: .01, value: .6, format: v => `${Math.round(v * 100)}%` }, apply);
    sp.labelText = t => { sp.input.parentElement.querySelector('label span').textContent = t; };
    const base0 = api.controlsBox; const cf = document.createElement('div'); base0.append(cf); api.controlsBox = cf;
    api.choice('ftype', 'Kiểu đứt gãy', [{ v: 'horst', t: 'Địa luỹ' }, { v: 'graben', t: 'Địa hào' }], 'horst', v => { state.ftype = v; apply(api.get('p')); });
    api.controlsBox = base0;
  },
};
