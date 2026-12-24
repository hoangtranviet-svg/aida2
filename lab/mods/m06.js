// 3D-06 · Bài 6 – Thạch quyển, thuyết kiến tạo mảng
import { THREE, makeGlobe, geoCurve, latLonToVec3, starfield } from '../core.js?v=20261224a';
import { earthTexture } from '../earth.js?v=20261224a';
import { BOUNDARIES, PLATES } from '../geo.js?v=20261224a';
import { v3, fbm, ridge, noise, smooth, clamp, lerp, mixC, terrain, waterBlock, surf, plant, scatter, sunlight, ribbon, arrow3, vapor, puffTex } from '../gfx.js?v=20261224a';

const TYPE = { tach: { c: 0x3fc1ff, t: 'Tách giãn' }, tu: { c: 0xff5a4a, t: 'Hội tụ (xô vào nhau)' }, truot: { c: 0xffd23f, t: 'Trượt ngang (chuyển dạng)' } };

export default {
  id: '3D-06', code: 'DL10.B06', title: 'Thạch quyển, thuyết kiến tạo mảng',
  objectives: [
    { c: 'DL10.03.01', t: 'Khái niệm thạch quyển; phân biệt thạch quyển với vỏ Trái Đất' },
    { c: 'DL10.03.02', t: 'Thuyết kiến tạo mảng; giải thích núi trẻ, vành đai động đất, núi lửa' },
  ],
  sources: [
    { t: 'USGS – This Dynamic Earth: Understanding plate motions', u: 'https://pubs.usgs.gov/gip/dynamic/understanding.html' },
    { t: 'Bird, P. (2003) – An updated digital model of plate boundaries (PB2002)', u: 'https://doi.org/10.1029/2001GC000252', n: 'ranh giới mảng, đã giản lược' },
    { t: 'SGK Địa lí 10 – KNTT, Bài 6 (Hình 6.1 – 6.4)', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Ranh giới mảng trên quả địa cầu đã được giản lược để dễ quan sát. Các mặt cắt không theo tỉ lệ.',
  view: { pos: [0, 2, 6.5], target: [0, 0, 0] },
  steps: [
    { title: 'Thạch quyển là gì?', html: '<p><b>Thạch quyển</b> là lớp vỏ cứng ngoài cùng của Trái Đất, dày khoảng <b>100 km</b>, gồm <b>vỏ Trái Đất và phần trên cùng của lớp man-ti</b>. Thạch quyển nằm trên lớp man-ti quánh dẻo.</p><div class="tip">Phân biệt: vỏ Trái Đất chỉ dày 5 – 70 km, còn thạch quyển dày hơn vì có thêm phần trên của man-ti.</div>',
      enter: a => { a.state.show('section', 'tach'); a.state.showLitho(true); a.fly([-1.5, 3.6, 16], [0, -1.5, 0]); } },
    { title: 'Các mảng kiến tạo', html: '<p>Theo <b>thuyết kiến tạo mảng</b>, thạch quyển bị gãy vỡ thành các <b>mảng kiến tạo</b> (7 mảng lớn và nhiều mảng nhỏ). Các mảng nhẹ, nổi trên lớp man-ti quánh dẻo và <b>dịch chuyển</b> chậm (vài cm/năm) nhờ các <b>dòng đối lưu</b> vật chất trong man-ti.</p><div class="tip">Bấm vào tên các mảng và các đường ranh giới.</div>',
      enter: a => { a.state.show('globe'); a.fly([0, 2, 6.5], [0, 0, 0]); } },
    { title: 'Hai mảng tách xa nhau', html: '<p>Ở nơi hai mảng <b>tách giãn</b>, mác-ma từ man-ti trào lên tạo thành <b>sống núi giữa đại dương</b> và lớp vỏ mới; kèm theo động đất, núi lửa. Ví dụ: sống núi giữa Đại Tây Dương, thung lũng tách giãn Đông Phi.</p>',
      enter: a => { a.state.show('section', 'tach'); a.state.showLitho(false); a.fly([1.8, 4.2, 14], [0, -1.4, 0]); } },
    { title: 'Mảng đại dương xô vào mảng lục địa', html: '<p>Mảng đại dương nặng hơn bị <b>hút chìm</b> xuống dưới mảng lục địa, tạo <b>vực biển sâu</b>; mảng lục địa bị nén ép, uốn lên thành <b>dãy núi trẻ</b> có nhiều <b>núi lửa</b>, động đất. Ví dụ: dãy An-đét ở Nam Mỹ.</p>',
      enter: a => { a.state.show('section', 'hutchim'); a.fly([-1.2, 4, 14.4], [.3, -1.4, 0]); } },
    { title: 'Hai mảng lục địa va chạm', html: '<p>Hai mảng lục địa xô vào nhau, vỏ bị <b>dồn ép, nhô cao</b> thành các dãy núi đồ sộ, kèm theo động đất. Ví dụ: dãy Hi-ma-lay-a hình thành do mảng Ấn Độ – Ô-xtrây-li-a xô vào mảng Âu – Á.</p>',
      enter: a => { a.state.show('section', 'vacham'); a.fly([-1.2, 4.6, 14.4], [0, -1, 0]); } },
    { title: 'Hai mảng trượt ngang', html: '<p>Hai mảng <b>trượt ngang</b> qua nhau theo đứt gãy chuyển dạng, không tạo vỏ mới cũng không mất vỏ nhưng gây <b>động đất mạnh</b>. Ví dụ: đứt gãy San An-đrê-át (Hoa Kỳ).</p>',
      enter: a => { a.state.show('section', 'truot'); a.fly([-2.4, 7.4, 9.6], [0, -.3, 0]); } },
  ],
  tasks: [
    { id: 'litho', text: 'Bấm vào <b>thạch quyển</b> trên mặt cắt và so sánh độ dày với vỏ Trái Đất.', hint: 'Bước 1' },
    { id: 'plates', text: 'Bấm vào tên <b>3 mảng kiến tạo</b> bất kì.', hint: 'Bước 2' },
    { id: 'ridge', text: 'Bấm vào một đường ranh giới <b>tách giãn</b> (màu xanh) trên quả địa cầu.' },
    { id: 'andes', text: 'Chạy mô phỏng hút chìm đến khi <b>núi lửa phun</b>.', hint: 'Bước 4, kéo “Tiến trình”' },
    { id: 'himalaya', text: 'Cho hai mảng lục địa va chạm đến khi <b>dãy núi cao nhất</b>.', hint: 'Bước 5' },
  ],

  async setup(api) {
    const { scene, state } = api;
    starfield(scene); sunlight(api, { pos: [-5, 9, 9], power: 2.4, fill: .75 });
    const tex = await earthTexture({ mode: 'natural' });
    const groups = { globe: new THREE.Group(), section: new THREE.Group() };
    Object.values(groups).forEach(g => scene.add(g));

    // ===== quả địa cầu + ranh giới mảng =====
    const GR = 2;
    const globe = makeGlobe(api, { radius: GR, texture: tex, grid: true }); groups.globe.add(globe);
    const gc = { center: new THREE.Vector3(), radius: GR };
    BOUNDARIES.forEach(b => {
      const c = geoCurve(b.pts, GR * 1.006); const tube = api.tube(c.getPoints(b.pts.length * 10), .012, TYPE[b.type].c); globe.add(tube);
      const halo = api.tube(c.getPoints(b.pts.length * 10), .034, TYPE[b.type].c, { opacity: .28 }); globe.add(halo);
      const info = { title: b.name, html: `Kiểu ranh giới: <b>${TYPE[b.type].t}</b>.`, id: b.name, onPick: () => { if (b.type === 'tach') api.done('ridge'); } };
      api.hotspot(tube, info); api.hotspot(halo, info);
    });
    const seenP = new Set();
    PLATES.forEach(([n, la, lo]) => api.label(n, { pos: latLonToVec3(la, lo, GR * 1.03), parent: globe, globe: gc,
      onClick: { title: n, html: 'Một mảng kiến tạo của thạch quyển. Mảng gồm phần lục địa và/hoặc phần đáy đại dương, di chuyển như một khối thống nhất.', id: n, onPick: () => { seenP.add(n); if (seenP.size >= 3) api.done('plates'); } } }));
    api.onTick(dt => { if (state.cur === 'globe' && api.get('gspin')) globe.rotation.y += dt * .08; });

    // ===== mặt cắt khối =====
    const S = groups.section, W = 14, D = 4, B = -4.7, F = D / 2; const NX = api.small ? 100 : 170, NZ = api.small ? 24 : 40;
    const sub = { tach: new THREE.Group(), hutchim: new THREE.Group(), vacham: new THREE.Group(), truot: new THREE.Group() };
    Object.values(sub).forEach(g => S.add(g));
    const ROCK = { crust: { c: 0x59636f, kind: 'soil', scale: 1.7, amp: .35 }, litho: { c: 0x8a6248, kind: 'soil', scale: 1.4, amp: .3 }, asth: { c: 0xa04a22, kind: 'plain', scale: 1.3, amp: 1.1 }, cont: { c: 0xb08d68, kind: 'soil', scale: 1.8, amp: .3 }, sed: { c: 0xd8bd8a, kind: 'rock', scale: 1.6, amp: .25 } };
    const hot = m => { m.material.emissive.set(0x7a2205); m.material.emissiveIntensity = .5; m.material.opacity = 1; };
    const conv = (g, cx, dir, w = 2.4, y = -3.75) => { const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283 * dir; pts.push(v3(cx + Math.cos(a) * w, y + Math.sin(a) * .52, F + .03)); } ribbon(api, new THREE.CatmullRomCurve3(pts, true), { color: 0xffc98a, width: .17, up: v3(0, 0, 1), speed: .55, opacity: .85, taper: false, parent: g }); };
    const push = (g, x, y, dir, col, len = 1.5) => { const a = arrow3(v3(x - dir * len / 2, y, F + .12), v3(x + dir * len / 2, y, F + .12), col, { r: .075, head: .4, hr: 2.4 }); g.add(a); return a; };
    const lava = new THREE.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff4d08, emissiveIntensity: 1.5, roughness: .6 });
    state.p = 0; const P = () => state.p;

    // --- tách giãn: đáy đại dương lan rộng từ sống núi ---
    const T = sub.tach;
    const tH = (x, z) => -1.12 + .92 * Math.exp(-((x / 1.5) ** 2)) - .34 * Math.exp(-((x / .2) ** 2)) + (.16 * ridge(x * 1.5 + 3, z * .5) + .07 * fbm(x * 4, z * 4)) * (1 - .4 * Math.exp(-x * x));
    const tCr = (x, z, t) => t - .34, tLi = x => -1.35 - 1.25 * Math.sqrt(clamp(Math.abs(x) / 7));
    const tt = terrain({ w: W, d: D, nx: NX, nz: NZ, h: tH, kind: 'soil', amp: .25, scale: 1.6, color: x => { const s = Math.floor((Math.abs(x) - P() * 3.2 + 40) / .55); const a = Math.abs(x); const base = s % 2 ? [.37, .45, .55] : [.55, .62, .70]; return a < .16 ? [.98, .42, .12] : mixC([.78, .42, .26], base, smooth(.16, .6, a)); },
      layers: [{ ...ROCK.crust, y: tCr }, { ...ROCK.litho, y: (x, z, t) => Math.min(tCr(x, z, t), tLi(x)) }, { ...ROCK.asth, y: () => B }] }); T.add(tt); hot(tt.userData.strips[2]);
    const seaT = waterBlock(api, W, D, 1.35, { color: 0x3d9ad6, deep: 0x1c6aa6, opacity: .42, sideOpacity: .3 }); seaT.position.y = .12; T.add(seaT);
    { const sh = new THREE.Shape(); sh.moveTo(-.1, -.62); sh.lineTo(.1, -.62); sh.bezierCurveTo(.16, -1.5, .5, -1.9, 1.15, -2.7); sh.lineTo(-1.15, -2.7); sh.bezierCurveTo(-.5, -1.9, -.16, -1.5, -.1, -.62); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), surf(0xffa23a, { kind: 'plain', scale: 2, amp: .5, emissive: 0xff5a10, emI: 1.1 })); m.position.z = F + .014; T.add(m); [-.55, .55].forEach(x => T.add(arrow3(v3(x * 1.3, -3, F + .05), v3(x * .22, -1.55, F + .05), 0xffe0a0, { r: .045, head: .28 }))); }
    conv(T, -4, -1); conv(T, 4, 1);
    push(T, -3.6, -.62, -1, 0x4db4ff); push(T, 3.6, -.62, 1, 0x4db4ff);
    api.label('Sống núi giữa đại dương', { pos: v3(0, .95, 0), from: v3(0, -.35, 0), parent: T });
    api.label('⟵ Mảng tách xa', { cls: 'cold', pos: v3(-5.4, -.55, F + .1), parent: T });
    api.label('Mảng tách xa ⟶', { cls: 'cold', pos: v3(5.4, -.55, F + .1), parent: T });
    api.label('Mác-ma trào lên', { cls: 'sm warm', pos: v3(0, -2.35, F + .1), parent: T });
    api.label('Man-ti quánh dẻo', { cls: 'sm warm', pos: v3(-4, -3.75, F + .1), parent: T });
    const lithoInfo = { title: 'Thạch quyển (≈ 100 km)', id: 'litho', html: 'Gồm <b>vỏ Trái Đất</b> (phần màu xám phía trên) và <b>phần trên cùng của man-ti</b> (phần nâu bên dưới). Thạch quyển cứng, bị chia thành các mảng.', onPick: () => api.done('litho') };
    const br = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: 0xffd166, toneMapped: false }); const b = (w, h, x, y) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, .03), m); q.position.set(x, y, F + .05); br.add(q); }; b(.05, 1.5, -6.75, -1.72); b(.22, .05, -6.65, -.97); b(.22, .05, -6.65, -2.47); T.add(br); }
    const lithoLbl = [api.label('Thạch quyển', { cls: 'big', pos: v3(-6.1, -1.75, F + .1), parent: T, onClick: lithoInfo, prio: 3 }), api.label('Vỏ Trái Đất', { cls: 'sm', pos: v3(-2.3, -1.2, F + .1), parent: T }), api.label('Phần trên cùng của man-ti', { cls: 'sm', pos: v3(-3.4, -1.75, F + .1), parent: T }), br];
    api.hotspot(tt.userData.strips[0], lithoInfo); api.hotspot(tt.userData.strips[1], lithoInfo);
    state.showLitho = v => lithoLbl.forEach(l => (l.visible = v));

    // --- hút chìm: mảng đại dương chúi xuống dưới mảng lục địa ---
    const H = sub.hutchim, TR = -.9, VX = 2.7, VZ = .5;
    const hMt = (x, z) => { const k = .35 + .95 * smooth(0, 1, P()); const m = smooth(1, 2.6, x) * (1 - smooth(3.6, 6.4, x) * .85); const v = Math.max(0, 1 - Math.hypot(x - VX, z - VZ) / 1.05); return m * k * (.25 + 1.15 * ridge(x * .7 + 6, z * .6 + 1, 5)) + k * (1.25 * Math.pow(v, 1.35) - (v > .86 ? (v - .86) * 3.4 : 0)); };
    const hH = (x, z) => { if (x < TR) return -1.12 + .08 * fbm(x * 2, z * 2) - .75 * smooth(TR - 1.6, TR, x); const c = smooth(TR, .75, x); return lerp(-1.87, .16 + .12 * fbm(x, z), c) + hMt(x, z); };
    const cont = x => smooth(TR, .9, x);
    const hCr = (x, z, t) => x < TR ? t - .32 : Math.min(t - .02, lerp(-2.1, -2.35 - .3 * smooth(1.2, 3, x), cont(x))), hLi = (x, z, t) => Math.min(hCr(x, z, t), x < TR ? t - 1.05 : lerp(-2.5, -3, cont(x)));
    const ht = terrain({ w: W, d: D, nx: NX, nz: NZ, h: hH, amp: .32, scale: 1.7, color: (x, z, y, s) => { if (y < 0) { const q = Math.floor((x - P() * 2.6 + 40) / .5) % 2; return x < TR ? (q ? [.40, .47, .56] : [.52, .59, .67]) : mixC([.45, .42, .37], [.85, .78, .6], smooth(-.8, 0, y)); } const v = Math.hypot(x - VX, z - VZ); if (v < 1) return v < .17 ? [.95, .3, .08] : mixC([.34, .27, .25], [.42, .4, .33], smooth(.3, 1, v)); if (y > 1.35 + .2 * noise(x * 4, z * 4)) return [.95, .97, 1]; return y < .1 ? [.86, .79, .61] : mixC(mixC([.38, .55, .28], [.28, .45, .24], fbm(x * 2, z * 2)), [.5, .45, .4], Math.max(smooth(.5, 1, y), smooth(1, 1.8, s))); },
      layers: [{ ...ROCK.cont, y: hCr }, { ...ROCK.litho, y: hLi }, { ...ROCK.asth, y: () => B }] }); H.add(ht); hot(ht.userData.strips[2]);
    const seaH = waterBlock(api, 7.7, D - .03, 1.9, { color: 0x3d9ad6, deep: 0x1c6aa6, opacity: .5, sideOpacity: .34, sides: 'sw' }); seaH.position.set(-3.15, 0, 0); H.add(seaH);
    // phiến đại dương: cong xuống tại vực biển rồi chìm nghiêng vào man-ti
    const slabC = new THREE.CatmullRomCurve3([v3(-7, -1.12, 0), v3(-4, -1.12, 0), v3(-2.4, -1.18, 0), v3(TR, -1.85, 0), v3(.4, -2.55, 0), v3(1.7, -3.45, 0), v3(3.1, -4.68, 0)]); const SN = 140;
    const band = (o0, o1, mat, z) => { const p = [], I = [], U = []; for (let i = 0; i <= SN; i++) { const t = i / SN, q = slabC.getPointAt(t), a = slabC.getTangentAt(t); const nx = -a.y, ny = a.x; p.push(q.x - nx * o0, Math.max(B, q.y - ny * o0), z, q.x - nx * o1, Math.max(B, q.y - ny * o1), z); U.push(t, 0, t, 1); if (i < SN) { const k = i * 2; I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.userData.noCast = true; H.add(m); return m; };
    const stripe = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#5b6b7d'; x.fillRect(0, 0, 64, 4); x.fillStyle = '#7f90a2'; x.fillRect(64, 0, 64, 4); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 13; t.colorSpace = THREE.SRGBColorSpace; return t; })();
    band(0, .34, new THREE.MeshStandardMaterial({ map: stripe, side: THREE.DoubleSide, roughness: .9 }), F + .016); band(.34, 1.06, surf(0x8a6248, { kind: 'soil', scale: 1.4, amp: .3, side: THREE.DoubleSide }), F + .014);
    // mác-ma sinh ra phía trên phiến chìm, dâng lên núi lửa
    const blobs = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 14), lava); m.userData.t = i / 9; H.add(m); return m; });
    const pipe = api.tube([v3(2.35, -2.75, F + .02), v3(2.6, -1.8, F + .02), v3(2.72, -.6, F + .02), v3(VX, .35, F + .02)], .05, 0xff7a24); H.add(pipe);
    const plume = vapor(api, { w: .15, d: .15, h: 2, n: 34, size: .55, color: 0x5b5552, opacity: .75, speed: .4, spread: 5, drift: [.5, 0], parent: H });
    const EN = 90, ejP = new Float32Array(EN * 3), ej = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(ejP, 3)), new THREE.PointsMaterial({ color: 0xffa040, map: puffTex(), size: .17, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); ej.frustumCulled = false; H.add(ej);
    push(H, -4.2, -.42, 1, 0x4db4ff); push(H, 5.6, -1.2, -1, 0xff6a4d);
    api.label('Mảng đại dương ⟶', { cls: 'cold', pos: v3(-5, -1.65, F + .1), parent: H });
    api.label('⟵ Mảng lục địa', { cls: 'warm', pos: v3(5.6, -.75, F + .1), parent: H });
    api.label('Vực biển sâu', { cls: 'sm', pos: v3(-1.4, .75, F), from: v3(TR, -1.75, F), parent: H });
    api.label('Mảng đại dương bị hút chìm', { cls: 'sm cold', pos: v3(-1.2, -3.4, F + .1), from: v3(1.1, -3.05, F + .03), parent: H });
    api.label('Mác-ma dâng lên', { cls: 'sm warm', pos: v3(4.3, -2.5, F + .1), from: v3(2.6, -2, F + .03), parent: H });
    const andesL = api.label('Dãy núi trẻ, núi lửa (VD: An-đét)', { pos: v3(3.4, 3.1, 0), parent: H });

    // --- va chạm lục địa: vỏ bị dồn ép, uốn nếp, dày lên ---
    const V = sub.vacham; const near = x => Math.exp(-((x / 2.5) ** 2));
    const vH = (x, z) => { const p = P(); return .12 + .1 * fbm(x + 3, z) + near(x) * (.12 + p * (.55 + 2.9 * Math.pow(ridge(x * .62 + 9, z * .5 + 4, 6), 1.25))); };
    const fold = (x, z) => P() * near(x) * .3 * Math.sin(x * 4.6 + z * .8); const base = (x, z, t) => .1 + near(x) * P() * .75;
    const vS = (x, z, t) => Math.min(t, base(x, z, t) - .42 + fold(x, z)), vS2 = (x, z, t) => Math.min(vS(x, z, t), base(x) - .95 + fold(x, z) * 1.1), vC = (x, z, t) => Math.min(vS2(x, z, t), -1.65 - near(x) * P() * .85), vL = (x, z, t) => vC(x, z, t) - .85;
    const vt = terrain({ w: W, d: D, nx: NX, nz: NZ, h: vH, amp: .32, scale: 1.7, color: (x, z, y, s) => { if (y > 1.55 + .35 * noise(x * 3, z * 3) && s < 3.2) return [.96, .98, 1]; const g = mixC(x < 0 ? [.52, .58, .3] : [.42, .55, .31], x < 0 ? [.4, .5, .26] : [.55, .55, .36], fbm(x * 2, z * 2)); return mixC(g, [.52, .48, .45], Math.max(smooth(.55, 1.1, y), smooth(1.1, 1.9, s))); },
      layers: [{ ...ROCK.sed, y: vS }, { c: 0xa8674a, kind: 'rock', scale: 1.5, amp: .25, y: vS2 }, { ...ROCK.cont, y: vC }, { ...ROCK.litho, y: vL }, { ...ROCK.asth, y: () => B }] }); V.add(vt); hot(vt.userData.strips[4]);
    const suture = new THREE.Mesh(new THREE.BoxGeometry(.05, 1, .01), new THREE.MeshBasicMaterial({ color: 0x2b1d14 })); V.add(suture);
    conv(V, -4, -1, 2.2, -3.95); conv(V, 4, 1, 2.2, -3.95);
    push(V, -4.6, -.75, 1, 0xff6a4d); push(V, 4.6, -.75, -1, 0xff6a4d);
    api.label('Mảng Ấn Độ – Ô-xtrây-li-a ⟶', { cls: 'warm', pos: v3(-4.8, -1.2, F + .1), parent: V });
    api.label('⟵ Mảng Âu – Á', { cls: 'warm', pos: v3(4.8, -1.2, F + .1), parent: V });
    const himL = api.label('Hi-ma-lay-a', { cls: 'big', pos: v3(0, 4.1, 0), parent: V });

    // --- trượt ngang: đường, sông, hàng cây bị cắt lệch qua đứt gãy ---
    const R = sub.truot; const RW = 10, RD = 2.9;
    const mk = (sgn) => { const g = new THREE.Group(); R.add(g); const off = sgn * RD / 2; const riv = z => 2.4 + .35 * Math.sin((z + off) * 1.1);
      const h = (x, z) => { const Z = z + off; const f = Math.exp(-((Math.abs(Z) / .45) ** 2)); return .05 + .12 * fbm(x * .9 + 2, Z * .9) + f * .16 * ridge(x * .8, Z + 3) - .16 * Math.exp(-(((x - riv(z)) / .26) ** 2)) + .55 * smooth(1.1, 2.9, Math.abs(Z)) * smooth(-.5, -4.5, x) * ridge(x * .7, Z * .7, 4); };
      const t = terrain({ w: RW, d: RD, nx: 150, nz: 44, h, amp: .3, scale: 2, color: (x, z, y, s) => { const Z = z + off; if (Math.abs(Z) < .09) return [.3, .23, .17]; const fld = x > -2.8 && x < -1.05 && Math.abs(Z) > .5 && Math.abs(Z) < 2.4; if (fld) return Math.floor((Z + 20) * 9) % 2 ? [.72, .66, .32] : [.6, .56, .27]; return mixC(mixC([.56, .58, .32], [.45, .5, .27], fbm(x * 2, Z * 2)), [.55, .47, .36], smooth(.35, .9, y)); }, layers: [{ ...ROCK.sed, y: (x, z, q) => q - .35 }, { ...ROCK.cont, y: () => -1.05 }, { ...ROCK.litho, y: () => -1.7 }] }); g.add(t);
      const road = new THREE.Mesh(new THREE.PlaneGeometry(.42, RD, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x43474d, roughness: .95 })); const line = new THREE.Mesh(new THREE.PlaneGeometry(.035, RD, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf6e7a8 }));
      [[road, .02], [line, .026]].forEach(([m, e]) => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h(0, p.getZ(i)) + e); m.geometry.computeVertexNormals(); g.add(m); });
      const w = new THREE.Mesh(new THREE.PlaneGeometry(.36, RD, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3b8fcb, roughness: .2 })); { const p = w.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) + riv(z), h(riv(z), z) + .06, z); } w.geometry.computeVertexNormals(); } g.add(w);
      const row = []; for (let z = -RD / 2 + .12; z < RD / 2; z += .24) row.push({ x: .95, z, y: h(.95, z) - .01, s: .42 }); const wild = scatter(46, { x0: 3.1, x1: 4.8, z0: -RD / 2 + .1, z1: RD / 2 - .1, h, gap: .24, s: [.3, .5], seed: 5 + sgn }); g.add(plant('broad', row), plant('conifer', wild)); return g; };
    const bA = mk(-1), bB = mk(1); bA.position.z = -RD / 2 - .02; bB.position.z = RD / 2 + .02;
    const aA = arrow3(v3(-.8, .75, 0), v3(.9, .75, 0), 0xffc53a, { r: .07, head: .38 }), aB = arrow3(v3(.8, .75, 0), v3(-.9, .75, 0), 0xffc53a, { r: .07, head: .38 }); aA.position.set(-1.9, .75, 0); aB.position.set(-.2, .75, 0); bA.add(aA); bB.add(aB);
    api.label('Đứt gãy (VD: San An-đrê-át)', { pos: v3(1.6, 1.5, 0), from: v3(1.6, .15, 0), parent: R });
    const rings = [0, .33, .66].map(o => { const m = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, side: THREE.DoubleSide, depthWrite: false, depthTest: false, toneMapped: false })); m.position.y = .32; m.userData.o = o; m.userData.noShadow = true; R.add(m); return m; });

    // ===== tiến trình =====
    let last = -1, lastT = null, acc = 0; const TERR = { tach: tt, hutchim: ht, vacham: vt };
    const apply = (force) => {
      const p = state.p, s = state.secType; if (state.cur === 'section' && TERR[s] && (force || lastT !== s || Math.abs(p - last) > .012)) { TERR[s].userData.build(); last = p; lastT = s; }
      stripe.offset.x = -p * 1.6; const erupt = p > .7; plume.visible = ej.visible = erupt; plume.position.set(VX, hH(VX, VZ) + .1, VZ); andesL.visible = p > .3; if (erupt && s === 'hutchim') api.done('andes');
      suture.scale.y = 1.5 + p * .7; suture.position.set(0, vH(0, F) - suture.scale.y / 2 - .05, F + .012); suture.rotation.z = .35; himL.visible = p > .4; if (p > .97 && s === 'vacham') api.done('himalaya');
      bA.position.x = p * 1.3; bB.position.x = -p * 1.3;
    };
    state.apply = apply; const bp = new THREE.CatmullRomCurve3([v3(1.9, -3.4, F + .05), v3(2.35, -2.75, F + .05), v3(2.6, -1.8, F + .05), v3(2.72, -.6, F + .05), v3(VX, .4, F + .05)]);
    api.onTick((dt, t) => {
      if (state.cur !== 'section') return;
      if (api.get('auto') && dt) { state.p += dt * .07; if (state.p > 1.15) state.p = 0; const q = state.p; state.p = Math.min(1, q); acc += dt; if (acc > (api.small ? .16 : .09)) { acc = 0; apply(); } state.p = q; }
      if (state.secType === 'hutchim') { blobs.forEach(m => { m.userData.t = (m.userData.t + dt * .09) % 1; const k = m.userData.t; m.position.copy(bp.getPointAt(k)); const s = .5 + Math.sin(k * 3.14) * .8; m.scale.set(s, s * 1.35, s * .5); }); if (ej.visible) { const y0 = plume.position.y; for (let i = 0; i < EN; i++) { const k = (t * .7 + i / EN) % 1, a = i * 2.4, r = .25 + .5 * hsh(i); ejP.set([VX + Math.cos(a) * r * k, y0 + k * 2.2 * (.6 + hsh(i + 9)) - k * k * 2.4, VZ + Math.sin(a) * r * k], i * 3); } ej.geometry.attributes.position.needsUpdate = true; } }
      if (state.secType === 'truot') rings.forEach(m => { const k = (t * .45 + m.userData.o) % 1; m.scale.setScalar(.1 + k * 2.3); m.material.opacity = (1 - k) * .9; });
    });
    const hsh = i => noise(i * 3.7, i * 1.3 + 5);

    state.show = (name, s) => {
      state.cur = name; for (const [k, g] of Object.entries(groups)) g.visible = k === name;
      if (s) { state.secType = s; for (const [k, g] of Object.entries(sub)) g.visible = k === s; if (state.ready && api.get('auto')) state.p = s === 'tach' ? .1 : .35; }
      ctlS.style.display = name === 'section' ? '' : 'none'; ctlG.style.display = name === 'globe' ? '' : 'none';
      api.legend(name === 'globe' ? Object.values(TYPE).map(x => ({ c: '#' + x.c.toString(16).padStart(6, '0'), t: x.t })) : null);
      state.p = Math.min(1, state.p); apply(true);
    };
    const base0 = api.controlsBox;
    const ctlS = document.createElement('div'); base0.append(ctlS); api.controlsBox = ctlS; api.heading('Mô phỏng');
    api.toggle('auto', 'Tự chạy', true, () => {});
    api.slider('prog', 'Tiến trình (hàng triệu năm)', { min: 0, max: 1, step: .01, value: 0, format: v => `${Math.round(v * 100)}%` }, v => { if (state.ready) api.set('auto', false); state.p = v; apply(); });
    const ctlG = document.createElement('div'); base0.append(ctlG); api.controlsBox = ctlG; api.heading('Tuỳ chọn');
    api.toggle('gspin', 'Xoay quả địa cầu', true, () => {});
    api.controlsBox = base0; state.ready = true;
  },
};
