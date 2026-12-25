// 3D-18 · Bài 18 – Quy luật địa đới và quy luật phi địa đới
import { THREE, makeGlobe, latLonToVec3, starfield } from '../core.js?v=20261225k';
import { earthTexture, NATURAL_ZONES } from '../earth.js?v=20261225k';
import { beltMountain, flora } from '../veg.js?v=20261225k';
import { v3, fbm, lerp, smooth, clamp, mixC, terrain, ridge, plant, scatter, sky, sunlight, sunBall, cloud, precip, waterMat, arrow3, ribbon } from '../gfx.js?v=20261225k';
import { cow } from '../kit.js?v=20261225k';

export default {
  id: '3D-18', code: 'DL10.B18', title: 'Quy luật địa đới và phi địa đới',
  objectives: [{ c: 'DL10.07.03', t: 'Khái niệm, biểu hiện, ý nghĩa của quy luật địa đới và phi địa đới' }, { c: 'DL10.07.04', t: 'Giải thích hiện tượng tự nhiên bằng các quy luật địa lí' }],
  sources: [
    { t: 'NASA Earth Observatory – Mission: Biomes', u: 'https://earthobservatory.nasa.gov/biome' },
    { t: 'National Geographic Education – Latitude and climate', u: 'https://education.nationalgeographic.org/resource/climate-zones/' },
    { t: 'SGK Địa lí 10 – KNTT, Bài 18', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Ranh giới các đới tự nhiên trên quả địa cầu vẽ theo vĩ độ (giản lược). Mặt cắt địa ô dựng theo vĩ tuyến khoảng 40°B ở Bắc Mỹ, không theo tỉ lệ.',
  view: { pos: [0, 1.2, 6.4], target: [0, 0, 0] },
  steps: [
    { title: 'Nguyên nhân của quy luật địa đới', html: '<p><b>Quy luật địa đới</b> là sự thay đổi có quy luật của các thành phần địa lí và cảnh quan theo <b>vĩ độ</b> (từ Xích đạo về hai cực).</p><p>Nguyên nhân: Trái Đất hình cầu → góc chiếu của tia sáng Mặt Trời giảm dần từ Xích đạo về cực → lượng bức xạ mặt trời giảm dần.</p><div class="tip">Quan sát chùm tia sáng song song chiếu vào quả địa cầu.</div>',
      enter: a => { a.state.show('globe'); a.state.rays(true); a.fly([4.6, 1.6, 7.4], [1.7, 0, 0]); } },
    { title: 'Biểu hiện: các đới tự nhiên', html: '<p>Biểu hiện của quy luật địa đới: các vòng đai nhiệt, các đai khí áp và đới gió, các đới khí hậu, <b>các nhóm đất và kiểu thảm thực vật</b> – đều phân bố thành dải theo vĩ độ.</p><div class="tip">Bấm vào tên các đới tự nhiên.</div>',
      enter: a => { a.state.show('globe'); a.state.rays(false); a.fly([0, 1.5, 6], [0, 0, 0]); } },
    { title: 'Quy luật phi địa đới: đai cao', html: '<p><b>Quy luật phi địa đới</b> là quy luật phân bố không phụ thuộc vào tính chất phân bố theo địa đới. Nguyên nhân: nguồn năng lượng bên trong Trái Đất tạo nên sự phân chia bề mặt thành lục địa, đại dương và địa hình núi cao.</p><p><b>Quy luật đai cao</b>: sự thay đổi có quy luật của các thành phần tự nhiên theo <b>độ cao địa hình</b> (do nhiệt độ giảm, độ ẩm thay đổi khi lên cao).</p>',
      enter: a => { a.state.show('mtn'); a.fly([-1.6, 5.4, 16.4], [-1, 2.4, 0]); } },
    { title: 'Quy luật phi địa đới: địa ô', html: '<p><b>Quy luật địa ô</b>: sự thay đổi có quy luật của các thành phần tự nhiên và cảnh quan theo <b>kinh độ</b>, do sự phân bố đất liền – biển, đại dương làm khí hậu lục địa thay đổi từ đông sang tây; ngoài ra còn do các dãy núi chạy theo hướng kinh tuyến.</p><p>Ví dụ ở Bắc Mỹ, khoảng vĩ tuyến 40°B: rừng ven Thái Bình Dương → núi, hoang mạc, bán hoang mạc → thảo nguyên → rừng lá rộng ven Đại Tây Dương.</p>',
      enter: a => { a.state.show('dia'); a.fly([-1.2, 7.4, 18.6], [0, .2, 0]); } },
  ],
  tasks: [
    { id: 'rays', text: 'Bấm vào chùm tia sáng ở <b>vùng cực</b> để so sánh với Xích đạo.' },
    { id: 'z3', text: 'Bấm vào <b>3 đới tự nhiên</b> trên quả địa cầu.' },
    { id: 'snow', text: 'Trên ngọn núi, bấm vào vành đai <b>băng tuyết</b>.' },
    { id: 'steppe', text: 'Trên mặt cắt địa ô, bấm vào vùng <b>thảo nguyên</b> và giải thích vì sao nó ở sâu trong lục địa.' },
  ],

  async setup(api) {
    const { scene, state } = api; const stars = starfield(scene), dome = sky(api, { sun: [-8, 9, -9] }); const L = sunlight(api, { pos: [-6, 12, 10], power: 2.6, area: 18 });
    const groups = { globe: new THREE.Group(), mtn: new THREE.Group(), dia: new THREE.Group() }; Object.values(groups).forEach(g => scene.add(g));
    // ===== quả địa cầu đới tự nhiên =====
    const tex = await earthTexture({ mode: 'zones' }); const GR = 2; const globe = makeGlobe(api, { radius: GR, texture: tex, lines: [0, 23.45, -23.45, 66.55, -66.55] }); groups.globe.add(globe); groups.globe.userData.noShadow = true;
    const gl = new THREE.DirectionalLight(0xffffff, 2.2); gl.position.set(7, .6, 5); groups.globe.add(gl); const gc = { center: new THREE.Vector3(), radius: GR };
    const zl = new THREE.Group(); groups.globe.add(zl); const seenZ = new Set();
    NATURAL_ZONES.forEach(z => { const lat = (z.min + z.max) / 2; api.label(z.name, { cls: 'sm', pos: latLonToVec3(Math.min(lat, 80), -52, GR * 1.03), parent: zl, globe: gc, onClick: { title: z.name, html: `Phân bố khoảng ${z.min}° – ${z.max}° (gần đúng) ở mỗi bán cầu; thay đổi theo vĩ độ là biểu hiện của <b>quy luật địa đới</b>.`, id: z.name, onPick: () => { seenZ.add(z.name); if (seenZ.size >= 3) api.done('z3'); } } }); });
    // chùm tia song song, cùng bề rộng; vệt sáng trên mặt cầu trải rộng dần về cực
    const rays = new THREE.Group(); groups.globe.add(rays); const B = .17, su = sunBall(api, .55); su.position.set(7.2, 0, 0); rays.add(su);
    [0, 30, 50, 75].forEach(lat => {
      const y = GR * Math.sin(lat * Math.PI / 180), y1 = Math.min(y + B / 2, GR * .9995), y0 = y1 - B, X = v => Math.sqrt(Math.max(GR * GR - v * v, 0));
      const sh = new THREE.Shape(); sh.moveTo(5.9, y0); for (let i = 0; i <= 20; i++) { const v = lerp(y0, y1, i / 20); sh.lineTo(X(v) + .01, v); } sh.lineTo(5.9, y1); const beam = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: B, bevelEnabled: false }).translate(0, 0, -B / 2), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: .42, depthWrite: false })); rays.add(beam);
      ribbon(api, new THREE.CatmullRomCurve3([v3(5.8, y1 - B / 2, B / 2 + .01), v3((5.8 + X(y)) / 2, y1 - B / 2, B / 2 + .01), v3(X(y) + .12, y1 - B / 2, B / 2 + .01)]), { color: 0xffb300, width: .12, speed: .7, up: v3(0, 0, 1), taper: false, parent: rays });
      const P = [], I = []; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 6; j++) { const v = lerp(y0, y1, i / 24), z = lerp(-B / 2, B / 2, j / 6); P.push(Math.sqrt(Math.max(0, (GR * 1.012) ** 2 - v * v - z * z)), v, z); if (i < 24 && j < 6) { const a = i * 7 + j; I.push(a, a + 1, a + 7, a + 1, a + 8, a + 7); } } const sg = new THREE.BufferGeometry(); sg.setIndex(I); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); rays.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: [0xff5a1f, 0xff8f2e, 0xffbf4a, 0xffe59a][[0, 30, 50, 75].indexOf(lat)], side: THREE.DoubleSide, toneMapped: false })));
      const info = { title: `Tia sáng ở vĩ độ ${lat}°`, html: lat === 0 ? 'Tia sáng chiếu gần như <b>vuông góc</b> → năng lượng tập trung trên diện tích nhỏ → nóng.' : `Tia sáng chiếu <b>xiên</b> (góc nhỏ) → cùng chùm tia phải trải trên diện tích lớn hơn khoảng ${(1 / Math.cos(lat * Math.PI / 180)).toFixed(1).replace('.', ',')} lần so với ở Xích đạo → lạnh hơn.`, id: 'ray' + lat, onPick: () => { if (lat >= 60) api.done('rays'); } };
      api.hotspot(beam, info); api.label(lat ? `${lat}°B` : 'Xích đạo 0°', { cls: 'sm warm', pos: v3(4.2 - lat * .012, y + .2, 0), parent: rays, onClick: info });
    });
    api.label('Tia sáng Mặt Trời (song song)', { cls: 'sm', pos: v3(5, 2.75, 0), parent: rays }); state.rays = v => { rays.visible = v; zl.visible = !v; };
    api.onTick(dt => { if (state.cur === 'globe') globe.rotation.y += dt * .06; });

    // ===== núi: đai cao =====
    {
      const g = groups.mtn, H = 6.4, w = 12, d = 8;
      const belts = [
        { to: .25, kind: 'tropic', color: [.2, .45, .22], name: 'Rừng nhiệt đới' },
        { to: .45, kind: 'broad', color: [.36, .56, .28], name: 'Rừng lá rộng' },
        { to: .65, kind: 'conifer', color: [.22, .4, .28], name: 'Rừng lá kim' },
        { to: .8, kind: 'shrub', color: [.55, .58, .45], name: 'Đồng cỏ núi cao, đài nguyên' },
        { to: 1.01, kind: null, color: [.95, .97, 1], name: 'Băng tuyết' },
      ];
      const m = beltMountain({ w, d, H, belts, size: .86, seed: 7 }); g.add(m);
      belts.forEach((b, i) => { const lo = i ? belts[i - 1].to : 0, f = i ? (lo + Math.min(1, b.to)) / 2 : .1, p = m.userData.at(f, .75);
        api.label(b.name, { pos: v3(w / 2 + .9, .3 + i * 1.5, 1.4), from: p.clone().add(v3(0, .2, 0)), parent: g, prio: 2, onClick: { title: b.name, html: `Vành đai ${b.name.toLowerCase()} – độ cao khoảng ${Math.round(lo * 5000).toLocaleString('vi')} – ${Math.round(Math.min(b.to, 1) * 5000).toLocaleString('vi')} m (minh hoạ cho một núi cao ở vùng nhiệt đới).`, id: 'belt' + i, onPick: () => { if (!b.kind) api.done('snow'); } } }); });
      g.add(arrow3(v3(-w / 2 - .7, 0, 1), v3(-w / 2 - .7, H + .4, 1), 0x2f7fd8, { r: .07 })); api.label('Độ cao tăng → nhiệt độ giảm', { pos: v3(-w / 2 + .2, H + 1, 1), parent: g }); [[0, 26], [1500, 17], [3000, 8], [4500, -1]].forEach(([y, T]) => api.label(`${y.toLocaleString('vi')} m · ${T} °C`, { cls: 'sm plain', pos: v3(-w / 2 - 1.7, y / 5000 * H + .1, 1), parent: g }));
      [[-3.6, 4.1, 1.6, 2.2], [4, 4.7, -1.6, 2.4]].forEach(([x, y, z, W], i) => { const c = cloud({ w: W, h: .6, d: 1.2, n: 18, seed: i + 8 }); c.position.set(x, y, z); g.add(c); });
    }

    // ===== mặt cắt địa ô (theo kinh độ) =====
    {
      const g = groups.dia; const D = 5, F = D / 2;
      const segs = [
        { n: 'Thái Bình Dương', w: 3, c: 0x2a72b8, sea: true },
        { n: 'Rừng lá kim ven biển', w: 3, c: [.2, .37, .25], k: 'conifer', h: 'Ven Thái Bình Dương, nhận nhiều hơi ẩm từ biển và gió Tây ôn đới → rừng lá kim rậm rạp.' },
        { n: 'Núi (dãy Coóc-đi-e)', w: 3, c: [.5, .48, .42], mtn: true, h: 'Dãy núi chạy theo hướng kinh tuyến chắn gió ẩm từ biển → sườn đông khô hạn.' },
        { n: 'Hoang mạc, bán hoang mạc', w: 3, c: [.86, .74, .5], k: 'cactus', h: 'Nằm khuất sau núi, xa biển → khô hạn, thực vật nghèo nàn.' },
        { n: 'Thảo nguyên', w: 3.5, c: [.66, .67, .33], k: 'grass', h: 'Sâu trong nội địa, lượng mưa vừa phải, không đủ cho rừng phát triển → đồng cỏ rộng lớn (thảo nguyên Bắc Mỹ, vựa lúa mì).', id: 'steppe' },
        { n: 'Rừng lá rộng, rừng hỗn hợp', w: 3.5, c: [.34, .54, .25], k: 'mix', h: 'Gần Đại Tây Dương, khí hậu ẩm hơn → rừng lá rộng và rừng hỗn hợp.' },
        { n: 'Đại Tây Dương', w: 3, c: 0x2a72b8, sea: true },
      ];
      const total = segs.reduce((s, x) => s + x.w, 0); let X = -total / 2; segs.forEach(S => { S.x0 = X; S.cx = X + S.w / 2; X += S.w; }); const T0 = segs[1].x0, T1 = segs[6].x0, M = segs[2];
      const h = (x, z) => { const c0 = T0 + .25 * Math.sin(z * 1.4), c1 = T1 + .3 * Math.sin(z * 1.1 + 1); const k = smooth(c0 - .9, c0 + .3, x) * smooth(c1 + .9, c1 - .3, x); const q = 1 - Math.min(1, Math.abs(x - M.cx + .2 * Math.sin(z)) / 2.1); return -.85 + k * (1.05 + .12 * fbm(x, z)) + 3.5 * Math.pow(q, 1.35) * (.5 + .7 * ridge(x * .7 + 3, z * .6, 5)); };
      const segAt = x => segs.find(S => x < S.x0 + S.w) || segs[6];
      const land = terrain({ w: total, d: D, nx: 330, nz: 76, h, scale: 1.7, amp: .33, layers: [{ c: 0x8a6a45, kind: 'soil', scale: 2, y: (x, z, t) => t - (t > 0 ? .24 : .05) }, { c: 0x84807a, kind: 'rock', scale: 1.1, y: () => -1.5 }],
        color: (x, z, y, s) => { if (y < .06) return [.86, .78, .57]; const xx = x + .6 * (fbm(x * .6, z * .7) - .5) * 2; if (y > 2.15 + .4 * fbm(x * 2, z * 2)) return [.95, .97, 1]; let c = segAt(xx).c; if (typeof c === 'number') c = [.4, .52, .28]; if (y > .7) c = x < M.cx ? mixC([.24, .4, .26], [.5, .48, .43], smooth(1.1, 2, y) + smooth(1.6, 2.6, s) * .4) : mixC([.66, .57, .42], [.5, .48, .43], smooth(1, 2, y)); return c.map(v => v * (.88 + .24 * fbm(x * 2.5, z * 2.5))); } }); g.add(land);
      const wm = waterMat(api, { color: 0x3aa0dc, deep: 0x155a9c, opacity: .86, scale: 1.6 }), fm = new THREE.MeshStandardMaterial({ color: 0x2f86c4, transparent: true, opacity: .62, roughness: .3, depthWrite: false });
      [[-total / 2, T0 + .5, 1], [T1 - .5, total / 2, -1]].forEach(([a, b, dir]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(b - a, D - .02).rotateX(-Math.PI / 2), wm); s.position.set((a + b) / 2, .02, 0); g.add(s); const sh = new THREE.Shape(); sh.moveTo(a, .02); for (let i = 0; i <= 50; i++) { const x = lerp(a, b, i / 50); sh.lineTo(x, Math.min(.02, h(x, F))); } sh.lineTo(b, .02); const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), fm); f.position.z = F + .004; f.userData.noCast = true; g.add(f); const e = new THREE.Mesh(new THREE.PlaneGeometry(D, .87), fm); e.rotation.y = -Math.PI / 2 * dir; e.position.set(dir > 0 ? a - .004 : b + .004, -.415, 0); e.userData.noCast = true; g.add(e); });
      segs.forEach((S, i) => { const area = { x0: S.x0 + (S.mtn ? -.3 : .1), x1: S.x0 + S.w * (S.mtn ? .42 : 1) - .1, z0: -F + .12, z1: F - .12, h }; if (S.k || S.mtn) g.add(flora(S.mtn ? 'conifer' : S.k, { ...area, ok: (x, z) => { const y = h(x, z); return y > .12 && y < 1.5 && (S.mtn || Math.abs(x - M.cx) > 1.2); } }, { seed: i + 3, size: .95 }));
        const info = S.h ? { title: S.n, html: S.h, id: S.n, onPick: () => { if (S.id === 'steppe') api.done('steppe'); } } : undefined; api.label(S.n, { cls: 'sm' + (S.sea ? ' cold' : ''), pos: v3(S.cx, S.mtn ? 3.6 : 1.45 + (i % 2) * .7, F * .4), from: v3(S.cx, S.sea ? .05 : Math.max(.3, h(S.cx, 1)), 1), parent: g, onClick: info }); });
      for (let i = 0; i < 5; i++) { const c = cow({ color: 0x6b4a2e }); c.scale.setScalar(.75); const x = segs[4].cx + [-1, -.3, .5, 1.1, .1][i], z = [1.7, .9, 1.9, .6, -.5][i]; c.position.set(x, h(x, z), z); c.rotation.y = i * 1.3; g.add(c); }
      const cs = [[M.x0 - .2, 2.75, -.5, 2.3], [M.x0 - 1.2, 2.6, .8, 1.9]].map(([x, y, z, w], i) => { const c = cloud({ w, h: .6, d: 1.4, n: 20, seed: i + 5, dark: .3 }); c.position.set(x, y, z); g.add(c); return c; }); const rn = precip(api, { w: 2.4, d: 3, h: 2, n: 170, floor: 0 }); rn.position.set(M.x0 - .7, .5, .1); g.add(rn);
      ribbon(api, new THREE.CatmullRomCurve3([v3(-total / 2 + .3, 1.7, .9), v3(-total / 2 + 2.6, 1.9, .9), v3(T0 + 1.4, 2.4, .9)]), { color: 0x2f8ce8, width: .42, speed: .7, up: v3(0, 0, 1), parent: g }); ribbon(api, new THREE.CatmullRomCurve3([v3(M.cx + .4, 3.5, .6), v3(M.cx + 1.5, 2.6, .6), v3(segs[3].cx + .4, 1.2, .6)]), { color: 0xf08a3c, width: .34, speed: .6, up: v3(0, 0, 1), parent: g });
      api.label('Gió ẩm từ biển', { cls: 'sm cold', pos: v3(-total / 2 + 1.8, 2.5, .9), parent: g }); api.label('Gió khô', { cls: 'sm warm', pos: v3(segs[3].cx + .2, 2.7, .6), parent: g }); api.label('Tây ⟵ ⟶ Đông (dọc vĩ tuyến ≈ 40°B, Bắc Mỹ)', { pos: v3(0, -2, F + .3), parent: g });
    }

    state.show = n => { state.cur = n; for (const [k, g] of Object.entries(groups)) g.visible = k === n; stars.visible = n === 'globe'; dome.visible = n !== 'globe'; L.sun.visible = n !== 'globe'; L.hemi.intensity = n === 'globe' ? .75 : .9; scene.background = null;
      api.legend(n === 'globe' ? NATURAL_ZONES.map(z => ({ c: `rgb(${z.c.join(',')})`, t: z.name })) : null); };
  },
};
