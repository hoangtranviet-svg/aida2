// Bộ dựng hình dùng chung cho các module Địa lí kinh tế – xã hội (Bài 1, 21 – 40):
// cảnh mô hình thu nhỏ (diorama), biểu đồ 3D, quả địa cầu có ghim và cung nối.
// Một số nhà phố, ô tô, đèn đường: “KayKit City Builder Bits” – Kay Lousberg, giấy phép CC0 (assets/).
import { THREE, makeGlobe, latLonToVec3, starfield } from './core.js?v=20261225f';
import { earthTexture } from './earth.js?v=20261225f';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { surf, waterMat, plant, plantGeo, plantMat, vapor, puffTex, sky as skyDome, arrow3, ribbon, scatter, fbm, ridge, noise, terrain, cloud, mergeGeometries } from './gfx.js?v=20261225f';

export { THREE, latLonToVec3, surf, plant, scatter, ribbon, cloud };
export const vec = (x, y, z) => new THREE.Vector3(x, y, z);
export const fmtN = (v, d = 1) => Number(v).toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: 0 });
let API = null;

// ---------- vật liệu (dùng lại để nhẹ) ----------
const MATS = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!o.unique && MATS.has(k)) return MATS.get(k);
  const m = o.basic ? new THREE.MeshBasicMaterial({ color, transparent: !!o.opacity, opacity: o.opacity ?? 1, toneMapped: false, side: o.side ?? THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? .72, metalness: o.metal ?? 0, transparent: !!o.opacity, opacity: o.opacity ?? 1, emissive: o.emissive ?? 0x000000, flatShading: !!o.flat, side: o.side ?? THREE.FrontSide });
  if (!o.unique) MATS.set(k, m); return m;
}
export function mesh(geo, color, pos, o = {}) { const m = new THREE.Mesh(geo, o.material || mat(color, o)); if (pos) m.position.set(...pos); return m; }
export const boxM = (w, h, d, color, pos, o) => mesh(new THREE.BoxGeometry(w, h, d), color, pos, o);
export const cylM = (rt, rb, h, color, pos, o = {}) => mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 28), color, pos, o);
export const rbox = (w, h, d, color, pos, o = {}) => mesh(new RoundedBoxGeometry(w, h, d, o.rs || 3, Math.min(o.r ?? .04, w / 2.01, h / 2.01, d / 2.01)), color, pos, o);
const shade = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
const roundRect = (w, d, r) => { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };

// ---------- gói nhà phố, ô tô ----------
const CITY = await (async () => { try { const u = n => new URL('./assets/' + n, import.meta.url).href; const [m, b, t] = await Promise.all([fetch(u('city.json')).then(r => r.json()), fetch(u('city.bin')).then(r => r.arrayBuffer()), new THREE.TextureLoader().loadAsync(u('city.webp'))]); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return { m, b, mat: new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), g: {} }; } catch (e) { return null; } })();
function cityGeo(k) { if (CITY.g[k]) return CITY.g[k]; const q = CITY.m[k], [a, n, u, i] = q.o; const P = new Uint16Array(CITY.b, a, q.n * 3), p = new Float32Array(q.n * 3); for (let j = 0; j < p.length; j++) p[j] = q.lo[j % 3] + P[j] / 65535 * q.s; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(CITY.b, n, q.n * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(CITY.b, u, q.n * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(CITY.b, i, q.i), 1)); return (CITY.g[k] = g); }
// k: 'bA'…'bH' nhà phố, 'c_sedan'… ô tô, 'streetlight', 'bench', 'bush', 'watertower'; h: chiều cao mong muốn
export function prop(k, h = null) { if (!CITY) return new THREE.Group(); const m = new THREE.Mesh(cityGeo(k), CITY.mat); const g = new THREE.Group(); m.scale.setScalar(h ? h / CITY.m[k].h : 1); g.add(m); return g; }
const CARS = ['c_hatchback', 'c_sedan', 'c_stationwagon', 'c_taxi']; let carN = 0;
// ô tô con, mũi xe hướng +x
export function car({ kind = null, h = .19 } = {}) { const g = new THREE.Group(); const c = prop(kind || CARS[carN++ % 4], h); c.rotation.y = Math.PI / 2; g.add(c); return g; }
export function lamp(h = .8) { return prop('streetlight', h); }

// ---------- ánh sáng, nền ----------
export function stage(api, { bg = 0x10202f, sky = false, grid = false, hemi = 1.1, sun = 1.7 } = {}) {
  API = api; const { scene } = api; const c = new THREE.Color(bg), day = c.r * .3 + c.g * .6 + c.b * .1 > .16;
  scene.background = null; if (day) { api.dome = skyDome(api, bg === 0xa8d4f0 || sky || true ? {} : {}); }
  scene.add(new THREE.HemisphereLight(0xe2f0ff, 0x8c7c60, hemi * (day ? .72 : .85)));
  const s = new THREE.DirectionalLight(0xfff1dc, sun * (day ? 1.5 : 1.25)); s.position.set(7, 13, 9); scene.add(s);
  if (grid) { const g = new THREE.GridHelper(grid, grid, 0x6f9cc4, 0x3a5a78); g.material.transparent = true; g.material.opacity = .28; g.position.y = -.01; scene.add(g); }
  return s;
}
// nền đảo/miếng đất: mặt cỏ có vân, mép bo, thành đất nhiều lớp (mặt trên ở y ≈ .02)
export function island(w = 22, d = 14, { color = 0x6fa257, side = 0x8a6a45, h = .6 } = {}) {
  const g = new THREE.Group(); const r = Math.min(.6, w * .06, d * .06); const ex = (dep, c, y, kind, k = 0) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(w - k, d - k, r), { depth: dep, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), surf(c, { kind, scale: 1.3, amp: kind === 'grass' ? .26 : .34 })); m.position.y = y; g.add(m); return m; };
  ex(.1, color, -.08, 'grass'); ex(h * .4, side, -.08 - h * .4, 'soil', .03); ex(h * .6, shade(side, .72), -.08 - h, 'soil', .05); return g;
}

// ---------- vật thể mô hình ----------
const TK = { round: 'broad', cone: 'conifer', palm: 'palm' };
export function tree({ h = .9, color = 0x2f7d3a, kind = 'round' } = {}) { const g = new THREE.Group(); const m = new THREE.Mesh(plantGeo(TK[kind] || kind), plantMat()); m.scale.setScalar(h * .95); m.rotation.y = fbm(h * 91, 3) * 9; g.add(m); return g; }
export function forest(n, w, d, opt = {}) {
  const g = new THREE.Group(); const L = scatter(n, { x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, gap: Math.min(.42, Math.sqrt(w * d / n) * .62), s: [(opt.h || .9) * .72, (opt.h || .9) * 1.15], seed: opt.seed || 7, sink: 0 });
  const k = TK[opt.kind] || opt.kind || 'broad'; if (k === 'broad') { g.add(plant('broad', L.filter((_, i) => i % 4)), plant('conifer', L.filter((_, i) => i % 4 === 0))); } else g.add(plant(k, L)); g.userData.list = L; return g;
}
export function house({ w = .7, h = .5, d = .6, wall = 0xf4ead6, roof = 0xb9553c } = {}) {
  const g = new THREE.Group(), R = h * .62, e = w * .1; g.add(boxM(w, h, d, wall, [0, h / 2, 0]), boxM(w * 1.05, .035, d * 1.05, 0xb9b2a4, [0, .017, 0]));
  const sh = new THREE.Shape([new THREE.Vector2(-d / 2 - e, 0), new THREE.Vector2(d / 2 + e, 0), new THREE.Vector2(0, R)]); const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: w + e * 1.6, bevelEnabled: false }), mat(roof, { rough: .85 })); rf.rotation.y = Math.PI / 2; rf.position.set(-w / 2 - e * .8, h, 0); g.add(rf);
  const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, R * .84)]), { depth: w + .004 + e * .02, bevelEnabled: false }), mat(wall)); gb.rotation.y = Math.PI / 2; gb.position.set(-w / 2 - .002, h - .005, 0); g.add(gb);
  g.add(boxM(w * .18, h * .55, .02, 0x7a4a2c, [0, h * .275, d / 2 + .008]), boxM(w * .08, R * .55, w * .08, 0x9a6a55, [w * .27, h + R * .62, -d * .16]));
  for (const s of [-1, 1]) for (const x of [-.31, .31]) if (!(s > 0 && x === 0)) { g.add(boxM(w * .19, h * .3, .015, 0xffffff, [x * w, h * .55, s * (d / 2 + .004)]), boxM(w * .15, h * .24, .02, 0x4d7c9c, [x * w, h * .55, s * (d / 2 + .006)], { rough: .2 })); } return g;
}
// mặt tiền nhà cao tầng: lưới cửa sổ vẽ sẵn, ban đêm một phần cửa sáng đèn
const FAC = (() => { const mk = lit => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = lit ? '#000' : '#fff'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const X = i * 32 + 5, Y = j * 32 + 6; if (lit) { if (fbm(i * 3.7, j * 5.1, 1) > .45) { x.fillStyle = ['#ffd98a', '#ffe9b8', '#ffc766'][(i + j) % 3]; x.fillRect(X, Y, 22, 19); } } else { x.fillStyle = '#cfd8de'; x.fillRect(X - 1, Y - 1, 24, 21); const g = x.createLinearGradient(X, Y, X + 22, Y + 19); g.addColorStop(0, ['#7fa9c4', '#6c97b4', '#8db6cf'][(i * 3 + j) % 3]); g.addColorStop(1, '#3d6381'); x.fillStyle = g; x.fillRect(X, Y, 22, 19); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(X + 10, Y, 1.6, 19); x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(i * 32, j * 32 + 29, 32, 3); } } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (!lit) t.colorSpace = THREE.SRGBColorSpace; else t.colorSpace = THREE.SRGBColorSpace; return t; }; return [mk(0), mk(1)]; })();
export function building({ w = .9, h = 2, d = .9, color = 0x9fb7c9, win = 0xffe9a6 } = {}) {
  const g = new THREE.Group(); const c = new THREE.Color(color).lerp(new THREE.Color(0xffffff), .35); const mats = [];
  const side = (ww, hh) => { const nx = Math.max(2, Math.round(ww / .2)) / 8, ny = Math.max(2, Math.round(hh / .24)) / 8; const a = FAC[0].clone(), b = FAC[1].clone(); a.repeat.set(nx, ny); b.repeat.set(nx, ny); a.needsUpdate = b.needsUpdate = true; const m = new THREE.MeshStandardMaterial({ color: c, map: a, roughness: .42, metalness: .05, emissive: 0xffffff, emissiveMap: b, emissiveIntensity: 0 }); mats.push(m); return m; };
  const roof = mat(0xa9b3bb), blk = (W, H, D, y) => { const sx = side(D, H), sz = side(W, H); const m = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), [sx, sx, roof, roof, sz, sz]); m.position.y = y + H / 2; g.add(m); g.add(boxM(W * 1.03, .05, D * 1.03, shade(c.getHex(), .82), [0, y + H, 0])); };
  if (h > 1.6 && Math.round(h * 10) % 2) { blk(w, h * .66, d, 0); blk(w * .72, h * .34, d * .72, h * .66); } else blk(w, h, d, 0);
  g.add(boxM(w * 1.06, .1, d * 1.06, 0x8c979f, [0, .05, 0]), boxM(w * .3, .06, .03, 0x4d6272, [0, .13, d / 2 + .012]), rbox(w * .26, .1, d * .2, 0xd6dce0, [w * .12, h + .08, -d * .1]), cylM(.012, .012, .26, 0xc9d1d7, [-w * .18, h + .15, 0], { seg: 8 }));
  g.traverse(o => { if (o.isMesh) o.userData.solid = 1; }); g.userData.night = on => mats.forEach(m => (m.emissiveIntensity = on ? .95 : 0)); return g;
}
export function factory(api, { color = 0x8d99a6, roof = 0x5d6875, chimneys = 2, smoke = true, smokeColor = 0x8e8e8e } = {}) {
  const g = new THREE.Group(); const wall = new THREE.Color(color).lerp(new THREE.Color(0xffffff), .3).getHex(); g.add(boxM(2, .78, 1.2, wall, [0, .39, 0]), boxM(2.04, .08, 1.24, shade(wall, .6), [0, .04, 0]), boxM(2.03, .05, 1.23, shade(wall, .8), [0, .78, 0]));
  const N = 4, sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(0, .34)]); // mái răng cưa lấy sáng
  for (let i = 0; i < N; i++) { const r = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false }), mat(roof, { rough: .6 })); r.position.set(-1 + i * .5, .8, -.6); g.add(r); g.add(boxM(.012, .23, 1.05, 0x9fd0ea, [-1.004 + i * .5, .95, 0], { rough: .15 })); }
  for (const s of [-1, 1]) { g.add(boxM(1.75, .15, .02, 0x4f7f9e, [0, .55, s * .606], { rough: .2 })); for (let i = 1; i < 9; i++) g.add(boxM(.02, .15, .026, 0xffffff, [-.875 + i * .195, .55, s * .607])); }
  g.add(boxM(.34, .36, .03, shade(roof, .75), [-.62, .2, .61]), boxM(.34, .36, .03, shade(roof, .75), [-.12, .2, .61]), boxM(.14, .26, .03, 0xe8ecef, [.55, .15, .61]));
  const em = []; for (let i = 0; i < chimneys; i++) { const x = .52 + i * .33, z = -.36; g.add(cylM(.075, .115, 1.9, 0xc9c4bb, [x, .95, z])); for (const y of [1.45, 1.72]) g.add(cylM(.092 - (y - 1.45) * .03, .096 - (y - 1.45) * .03, .12, 0xd2473a, [x, y, z])); if (smoke) em.push(emitter(api, g, vec(x, 1.92, z), { color: smokeColor })); }
  g.add(cylM(.17, .17, .5, 0xe3e7ea, [-1.24, .25, -.2]), mesh(new THREE.SphereGeometry(.17, 24, 12, 0, 6.29, 0, 1.57), 0xe3e7ea, [-1.24, .5, -.2]), cylM(.17, .17, .5, 0xe3e7ea, [-1.24, .25, .24]), mesh(new THREE.SphereGeometry(.17, 24, 12, 0, 6.29, 0, 1.57), 0xe3e7ea, [-1.24, .5, .24]));
  g.userData.smoke = em; g.userData.setSmoke = k => em.forEach(e => e.rate(k)); return g;
}
// khói/hơi bốc lên: các cụm mờ mềm
export function emitter(api, parent, pos, { color = 0x9a9a9a, n = 18, rise = .9, spread = .25, size = .16 } = {}) {
  const parts = []; let k = 1; for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color, transparent: true, opacity: 0, depthWrite: false, rotation: i * 1.7 })); m.userData.t = i / n; m.renderOrder = 4; parent.add(m); parts.push(m); }
  api.onTick(dt => parts.forEach((m, i) => { m.userData.t = (m.userData.t + dt * .22) % 1; const t = m.userData.t; m.visible = k > .02; m.position.set(pos.x + t * t * .55 + Math.sin(i * 7.1) * spread * t, pos.y + t * rise * 1.9, pos.z + Math.cos(i * 3.3) * spread * t); m.scale.setScalar(size * (1.6 + t * 5) * (.55 + k * .45)); m.material.opacity = Math.min(1, t * 9) * (1 - t) * .8 * Math.min(1, k * 1.2); }));
  return { rate: v => { k = v; }, parts };
}
export function turbine(api, { h = 2.2, speed = 1.6 } = {}) {
  const g = new THREE.Group(); const W = 0xf5f7f9; g.add(cylM(.032, .065, h, W, [0, h / 2, 0], { rough: .4 }), cylM(.13, .15, .06, 0xc9cfd4, [0, .03, 0]), rbox(.09, .09, .26, W, [0, h + .01, .02], { rough: .4 }));
  const hub = new THREE.Group(); hub.position.set(0, h + .01, .17); g.add(hub); hub.add(mesh(new THREE.SphereGeometry(.055, 20, 14), W)); const L = h * .42; const s = new THREE.Shape(); s.moveTo(-.018, 0); s.quadraticCurveTo(-.075, L * .22, -.022, L); s.lineTo(.006, L); s.quadraticCurveTo(.03, L * .3, .02, 0); const bg = new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false });
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(bg, mat(W, { rough: .4, side: THREE.DoubleSide })); const q = new THREE.Group(); q.add(p); p.rotation.y = .25; q.rotation.z = i * Math.PI * 2 / 3; hub.add(q); } let sp = speed; api.onTick(dt => { hub.rotation.z -= dt * sp; }); g.userData.setSpeed = v => { sp = v; }; return g;
}
const SOL = (() => { const c = document.createElement('canvas'); c.width = 192; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#e8edf2'; x.fillRect(0, 0, 192, 128); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const g = x.createLinearGradient(i * 32, j * 32, i * 32 + 32, j * 32 + 32); g.addColorStop(0, '#2c5fae'); g.addColorStop(1, '#14346e'); x.fillStyle = g; x.fillRect(i * 32 + 2, j * 32 + 2, 28, 28); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
export function solar({ rows = 2, cols = 3 } = {}) {
  const g = new THREE.Group(); const pm = new THREE.MeshStandardMaterial({ map: SOL, roughness: .22, metalness: .25 }), fr = mat(0xc6ced5, { rough: .4 });
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * .8 - (cols - 1) * .4, z = r * .7 - (rows - 1) * .35; const p = new THREE.Mesh(new THREE.BoxGeometry(.72, .025, .46), [fr, fr, pm, fr, fr, fr]); p.position.set(x, .3, z); p.rotation.x = .52; g.add(p); for (const s of [-.24, .24]) g.add(cylM(.012, .012, .4, 0x9aa5ae, [x + s, .2, z - .12], { seg: 8 }), cylM(.012, .012, .2, 0x9aa5ae, [x + s, .1, z + .14], { seg: 8 })); } return g;
}
// thân tàu có mũi nhọn, mũi hướng +x
const hullGeo = (L, W, H, bow = .28, flare = .82) => { const s = new THREE.Shape(); s.moveTo(-L / 2, -W / 2 * .86); s.lineTo(L / 2 - L * bow, -W / 2); s.quadraticCurveTo(L / 2 - L * bow * .3, -W * .4, L / 2, 0); s.quadraticCurveTo(L / 2 - L * bow * .3, W * .4, L / 2 - L * bow, W / 2); s.lineTo(-L / 2, W / 2 * .86); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: false, curveSegments: 14, steps: 3 }).rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / H, k = flare + (1 - flare) * t; p.setXYZ(i, p.getX(i) * (.93 + .07 * t), p.getY(i), p.getZ(i) * k); } g.computeVertexNormals(); return g; };
export function ship({ color = 0xc0392b, cargo = true, len = 2.4 } = {}) {
  const g = new THREE.Group(); g.add(mesh(hullGeo(len + .4, .62, .34), color, [.1, 0, 0], { rough: .5 }), mesh(hullGeo(len + .405, .624, .07), 0x7d2b22, [.1, 0, 0])); g.add(mesh(hullGeo(len + .3, .56, .012), 0x9aa3a9, [.1, .335, 0]));
  const x = -len / 2 + .22; g.add(rbox(.3, .5, .46, 0xf7f8f9, [x, .59, 0], { r: .03 }), rbox(.24, .1, .58, 0xf7f8f9, [x, .84, 0], { r: .02 }), boxM(.25, .05, .56, 0x27455d, [x + .005, .85, 0], { rough: .2 }), cylM(.05, .06, .2, 0xd8a13a, [x - .06, .98, 0])); for (let i = 0; i < 3; i++) g.add(boxM(.31, .035, .4, 0x35566f, [x, .45 + i * .13, 0], { rough: .2 }));
  if (cargo) { const cs = [0x2f7fd0, 0xe5762a, 0x2ba363, 0xf0b92c, 0xc9463c, 0x7d8b97]; const n = Math.floor((len - .75) / .3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2 + ((i + j) % 2); k++) g.add(rbox(.27, .125, .155, cs[(i * 2 + j + k * 3) % 6], [x + .36 + i * .3, .41 + k * .13, (j - 1) * .165], { r: .008, rs: 1 })); }
  else { g.add(boxM(len * .5, .03, .06, 0xe8b23a, [.25, .37, 0])); for (let i = 0; i < 4; i++) g.add(cylM(.035, .035, .05, 0x4a5863, [-.35 + i * .35, .37, .14]), cylM(.035, .035, .05, 0x4a5863, [-.35 + i * .35, .37, -.14])); } return g;
}
export function boat({ color = 0x2e86de } = {}) {
  const g = new THREE.Group(); g.add(mesh(hullGeo(.86, .3, .17, .36, .7), color, null, { rough: .5 }), mesh(hullGeo(.865, .304, .03, .36, .7), 0xf4f4f4, [0, .14, 0]), rbox(.2, .19, .2, 0xffffff, [-.14, .27, 0], { r: .02 }), boxM(.205, .06, .17, 0x31536b, [-.138, .3, 0], { rough: .2 }), boxM(.25, .02, .25, 0xd9513f, [-.14, .375, 0]), cylM(.008, .01, .5, 0x7a5a3a, [.09, .4, 0], { seg: 8 })); const b = cylM(.006, .006, .36, 0x7a5a3a, [.2, .5, 0], { seg: 8 }); b.rotation.z = -.95; g.add(b); return g;
}
export function sailboat() { const g = new THREE.Group(); g.add(mesh(hullGeo(.9, .3, .15, .42, .65), 0x8a5a34, null, { rough: .6 }), cylM(.01, .014, 1.05, 0x6b4a2b, [.02, .6, 0], { seg: 8 })); const s = (pts, c) => { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); sh.quadraticCurveTo(...pts[1], ...pts[2]); sh.lineTo(...pts[3]); g.add(mesh(new THREE.ShapeGeometry(sh, 10), c, null, { side: THREE.DoubleSide })); }; s([[0, 1.08], [-.42, .62], [-.38, .22], [0, .22]], 0xfdfaf2); s([[.05, .98], [.36, .55], [.42, .2], [.05, .24]], 0xe9572f); return g; }
const wheel = (g, x, z, r) => { const w = cylM(r, r, .05, 0x23272b, [x, r, z], { seg: 20 }); w.rotation.x = Math.PI / 2; const h = cylM(r * .5, r * .5, .054, 0xc7cdd2, [x, r, z], { seg: 14 }); h.rotation.x = Math.PI / 2; g.add(w, h); };
export function truck({ color = 0xe67e22 } = {}) {
  const g = new THREE.Group(); g.add(boxM(.98, .05, .26, 0x3b444c, [0, .1, 0]), rbox(.66, .34, .33, color, [-.13, .3, 0], { r: .02 }), rbox(.24, .28, .31, 0xf3f5f6, [.36, .25, 0], { r: .045 }), boxM(.02, .1, .26, 0x2a4a62, [.478, .3, 0], { rough: .15 }), boxM(.12, .09, .316, 0x2a4a62, [.38, .3, 0], { rough: .15 }), boxM(.015, .035, .24, 0xffe9a8, [.482, .17, 0])); for (const x of [-.32, -.16, .36]) for (const z of [-.14, .14]) wheel(g, x, z, .068); return g;
}
export function plane({ color = 0xffffff } = {}) {
  const g = new THREE.Group(), W = mat(color, { rough: .3 }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .82, 8, 20).rotateZ(Math.PI / 2), W); g.add(b); const wing = (x, l, sw, r0, r1, y = 0) => [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(r0, 0), new THREE.Vector2(-r0, 0), new THREE.Vector2(-r1 - sw, l), new THREE.Vector2(r1 - sw, l)]), { depth: .014, bevelEnabled: false }), W); m.rotation.x = s * Math.PI / 2; m.position.set(x, y, 0); g.add(m); }); wing(.05, .52, .22, .1, .035, -.02); wing(-.4, .19, .09, .06, .025, .02);
  const f = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(.08, 0), new THREE.Vector2(-.07, 0), new THREE.Vector2(-.14, .2), new THREE.Vector2(-.07, .2)]), { depth: .014, bevelEnabled: false }), mat(0x1f6fb5)); f.position.set(-.38, .04, -.007); g.add(f); for (const z of [-.2, .2]) { const e = cylM(.03, .026, .14, 0xd9dee2, [.06, -.055, z]); e.rotation.z = Math.PI / 2; g.add(e); } g.add(boxM(.6, .012, .122, 0x35566f, [.02, .02, 0], { rough: .2 })); return g;
}
export function person({ color = 0x3498db, skin = 0xe9bd95 } = {}) {
  const g = new THREE.Group(); g.add(mesh(new THREE.CapsuleGeometry(.062, .13, 6, 14), color, [0, .235, 0]), mesh(new THREE.SphereGeometry(.058, 18, 14), skin, [0, .395, 0]), mesh(new THREE.SphereGeometry(.061, 18, 10, 0, 6.29, 0, 1.45), 0x2e221b, [0, .4, -.004])); for (const s of [-1, 1]) g.add(cylM(.024, .022, .15, 0x33414e, [s * .03, .075, 0], { seg: 10 })); for (const s of [-1, 1]) { const a = mesh(new THREE.CapsuleGeometry(.018, .13, 4, 8), color, [s * .082, .245, 0]); a.rotation.z = s * .22; g.add(a); } return g;
}
export function crowd(n, w, d, opt = {}) { const g = new THREE.Group(); const cs = opt.colors || [0x3a8dd0, 0xd95b4a, 0x3dab6b, 0xe6ac35, 0x8d63b5]; scatter(n, { x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, gap: Math.min(.24, Math.sqrt(w * d / n) * .6), seed: opt.seed || 3, sink: 0 }).forEach((q, i) => { const p = person({ color: cs[i % cs.length] }); p.position.set(q.x, 0, q.z); p.rotation.y = q.r; g.add(p); }); return g; }
export function cow({ color = 0xffffff, spot = 0x333333 } = {}) {
  const g = new THREE.Group(); g.add(rbox(.42, .21, .2, color, [0, .27, 0], { r: .08 }), rbox(.13, .13, .12, color, [.27, .35, 0], { r: .045 }), rbox(.06, .08, .1, 0xe9b7a5, [.34, .33, 0], { r: .03 }), rbox(.16, .1, .206, spot, [-.07, .31, 0], { r: .04 }), rbox(.09, .08, .204, spot, [.12, .27, 0], { r: .03 }), mesh(new THREE.SphereGeometry(.045, 12, 8), 0xe9b7a5, [-.09, .165, 0]));
  for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(.013, .06, 8), 0xe8dfca, [.26, .43, s * .04]); h.rotation.x = s * .4; g.add(h, rbox(.03, .02, .06, color, [.25, .39, s * .08], { r: .01 })); } for (const x of [-.15, .14]) for (const z of [-.06, .06]) g.add(cylM(.022, .02, .18, color, [x, .09, z], { seg: 10 })); const t = cylM(.007, .007, .16, spot, [-.215, .25, 0], { seg: 6 }); t.rotation.z = -.2; g.add(t); return g;
}
const TUFT = (() => { const L = []; for (let i = 0; i < 6; i++) { const g = new THREE.ConeGeometry(.02, .17 + .05 * noise(i * 3.1, 2), 3); g.translate(0, .085, 0); g.rotateZ((noise(i * 7.3, 1) - .5) * .95); g.rotateY(i * 1.9); L.push(g); } return mergeGeometries(L); })();
export function field(w, d, { color = 0x9cc34a, row = 0x6f9a2a, n = 6, rot = 0 } = {}) {
  const g = new THREE.Group(); const soil = new THREE.Mesh(new RoundedBoxGeometry(w, .07, d, 2, .02), surf(0x8d6a40, { kind: 'soil', scale: 2.2 })); soil.position.y = .02; g.add(soil);
  const rows = new THREE.Group(); rows.position.y = .055; g.add(rows); const R = Math.max(n, Math.round(d / .17)), C = Math.max(4, Math.round(w * .94 / .1)); const m1 = mat(color, { unique: true, rough: .9 }), m2 = mat(row, { unique: true, rough: .9 }); [m1, m2].forEach(m => (m.side = THREE.DoubleSide)); const o = new THREE.Object3D(); const L = [[], []];
  for (let i = 0; i < R; i++) { L[i % 2].push(...Array.from({ length: C }, (_, c) => [-w * .47 + (c + .5 + (noise(c * 3.3, i * 2.7) - .5) * .5) * w * .94 / C, -d * .47 + (i + .5) * d * .94 / R, c + i * 9])); }
  [m1, m2].forEach((m, q) => { const im = new THREE.InstancedMesh(TUFT, m, Math.max(1, L[q].length)); L[q].forEach(([x, z, s], i) => { o.position.set(x, 0, z); o.rotation.y = s * 2.4; o.scale.setScalar(.8 + .45 * noise(s * 1.7, 4)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.receiveShadow = true; rows.add(im); });
  g.rotation.y = rot; g.userData.rows = [rows]; g.userData.grow = k => { rows.scale.y = Math.max(.05, k); rows.visible = k > .04; }; g.userData.tint = c => { m1.color.set(c); m2.color.set(c).multiplyScalar(.82); }; return g;
}
export function water(w, d, { color = 0x3a86c8, y = .01, flow = [0, 0] } = {}) { const big = w * d > 120; const m = new THREE.Mesh(new THREE.BoxGeometry(w, .04, d), API ? waterMat(API, { color, deep: shade(color, .55), opacity: 1, scale: big ? 1 : 2.4, ripple: big ? .8 : 1, flow }) : mat(color, { rough: .2 })); if (!big) m.geometry.translate(0, .045, 0); m.position.y = y + .012; m.userData.noCast = true; return m; }
export function road(len, { w = .5, color = 0x4a5057, rot = 0 } = {}) { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(len, .03, w), surf(color, { kind: 'plain', scale: 6, amp: .18 })); a.position.y = .032; g.add(a); for (const s of [-1, 1]) g.add(boxM(len, .034, .018, 0xe9ecee, [0, .0335, s * (w / 2 - .035)])); const n = Math.max(1, Math.floor(len / .5)); for (let i = 0; i < n; i++) g.add(boxM(.22, .034, .025, 0xffd25a, [-len / 2 + (i + .5) * len / n, .0338, 0])); g.rotation.y = rot; return g; }
// giàn thép: 4 cột + thanh chéo
const lattice = (h, b, t, k, c) => { const L = []; const rod = (p, q, r) => { const d = q.clone().sub(p), g = new THREE.CylinderGeometry(r, r, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(vec(0, 1, 0), d.normalize())); const m = p.clone().add(q).multiplyScalar(.5); g.translate(m.x, m.y, m.z); L.push(g); }; const cr = (y, i) => { const s = b + (t - b) * y / h; return vec(i === 0 || i === 3 ? -s : s, y, i < 2 ? -s : s); }; for (let i = 0; i < 4; i++) rod(cr(0, i), cr(h, i), .016); for (let j = 0; j < k; j++) for (let i = 0; i < 4; i++) { const y0 = j * h / k, y1 = (j + 1) * h / k, n = (i + 1) % 4; rod(cr(y0, i), cr(y1, n), .008); rod(cr(y0, n), cr(y1, i), .008); rod(cr(y1, i), cr(y1, n), .009); } return new THREE.Mesh(mergeGeometries(L), mat(c, { rough: .5, metal: .2 })); };
export function tower({ h = 2.4 } = {}) { const g = new THREE.Group(); g.add(lattice(h, .24, .05, 8, 0xd94a3d), cylM(.01, .01, .4, 0xf2f4f5, [0, h + .2, 0], { seg: 8 })); for (let i = 0; i < 3; i++) { const a = i * 2.094; g.add(rbox(.07, .28, .04, 0xffffff, [Math.sin(a) * .13, h * .88, Math.cos(a) * .13], { r: .01 })); g.children.at(-1).rotation.y = a; } const d = mesh(new THREE.SphereGeometry(.13, 24, 12, 0, 6.29, 0, .95), 0xffffff, [.13, h * .64, .08], { side: THREE.DoubleSide }); d.rotation.set(0, 0, -1.9); g.add(d); return g; }
export function container({ color = 0x2e86de } = {}) { const g = new THREE.Group(); g.add(rbox(.6, .26, .26, color, [0, .13, 0], { r: .012, rs: 1 })); for (let i = 0; i < 9; i++) g.add(boxM(.018, .21, .268, shade(color, .82), [-.26 + i * .065, .13, 0])); return g; }
export function crane() { // cẩu giàn cảng
  const g = new THREE.Group(), Y = 0xf0a01e; for (const z of [-.28, .28]) for (const x of [-.24, .24]) g.add(rbox(.07, 1.55, .07, Y, [x, .775, z], { r: .01, rs: 1 })); for (const z of [-.28, .28]) g.add(rbox(.55, .07, .07, Y, [0, 1.52, z], { r: .01, rs: 1 }), rbox(.55, .05, .05, Y, [0, .75, z], { r: .01, rs: 1 })); for (const x of [-.24, .24]) g.add(rbox(.07, .07, .6, Y, [x, 1.52, 0], { r: .01, rs: 1 })); g.add(rbox(2.3, .09, .16, Y, [.5, 1.62, 0], { r: .015, rs: 1 }), rbox(.07, .6, .07, Y, [-.1, 1.93, 0], { r: .01, rs: 1 }), rbox(.24, .18, .22, 0xf4f6f7, [-.4, 1.76, 0], { r: .02 }));
  const tie = (a, b) => { const d = b.clone().sub(a), m = cylM(.01, .01, d.length(), 0x5b6670, null, { seg: 6 }); m.position.copy(a.clone().add(b).multiplyScalar(.5)); m.quaternion.setFromUnitVectors(vec(0, 1, 0), d.normalize()); g.add(m); }; tie(vec(-.1, 2.22, 0), vec(1.55, 1.66, 0)); tie(vec(-.1, 2.22, 0), vec(.8, 1.66, 0)); tie(vec(-.1, 2.22, 0), vec(-.6, 1.66, 0)); g.add(rbox(.16, .06, .2, 0x59646d, [1.15, 1.55, 0], { r: .01 }), cylM(.006, .006, .5, 0x333a40, [1.15, 1.28, .06], { seg: 6 }), cylM(.006, .006, .5, 0x333a40, [1.15, 1.28, -.06], { seg: 6 })); const c = container({ color: 0xc9463c }); c.scale.setScalar(.72); c.position.set(1.15, .84, 0); g.add(c); return g;
}
export function mine() { // mỏ lộ thiên: các tầng khai thác bậc thang
  const g = new THREE.Group(); const p = [[1.42, 0], [1.28, .2], [1.16, .22], [1.1, .16], [.92, .15], [.87, .1], [.68, .09], [.63, .055], [.44, .05], [.4, .034], [0, .032]].map(([x, y]) => new THREE.Vector2(x, y)); const m = new THREE.Mesh(new THREE.LatheGeometry(p, 56), surf(0xa87d55, { kind: 'rock', scale: 2.6, amp: .35, side: THREE.DoubleSide })); const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), k = .93 + .14 * fbm(Math.atan2(z, x) * 1.3 + 9, 2, 2); if (Math.hypot(x, z) > .5) P.setXYZ(i, x * k, P.getY(i) * (.85 + .4 * noise(x * 4, z * 4)), z * k); } m.geometry.computeVertexNormals(); g.add(m); return g;
}
export function flag(color = 0xda251d) { const g = new THREE.Group(); g.add(cylM(.012, .014, .86, 0xe3e7ea, [0, .43, 0], { seg: 10 }), mesh(new THREE.SphereGeometry(.024, 12, 8), 0xf0c040, [0, .87, 0])); const p = new THREE.PlaneGeometry(.36, .23, 14, 1), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 17) * .022 * (a.getX(i) + .18) / .3); p.computeVertexNormals(); g.add(mesh(p, color, [.19, .73, 0], { side: THREE.DoubleSide })); if (color === 0xda251d) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .024 : .06, q = Math.PI / 2 + i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); } for (const z of [.026, -.026]) g.add(mesh(new THREE.ShapeGeometry(s), 0xffdf2b, [.18, .73, z], { side: THREE.DoubleSide })); } return g; }
// núi nhỏ trong cảnh mô hình: r bán kính đáy, h cao
export function mountain({ r = 2, h = 2, snow = false, seed = 1, green = true, n = 72 } = {}) { const H = (x, z) => { const d = Math.hypot(x, z) / r; return d >= 1 ? -.03 : h * Math.pow(1 - d, 1.15) * (.62 + .62 * ridge(x / r * 1.5 + seed * 7, z / r * 1.5 + seed * 3, 5)) - .03 * d; }; const t = terrain({ w: r * 2, d: r * 2, nx: n, nz: n, h: H, scale: 1.6, amp: .34, color: (x, z, y, s) => { if (snow && y > h * .62) return [.95, .97, 1]; const a = green ? [.36, .53, .29] : [.55, .49, .41], k = Math.min(1, Math.max(0, (y / h - .28) * 2.4 + (s - 1.6) * .5)); return [a[0] + (.55 - a[0]) * k, a[1] + (.52 - a[1]) * k, a[2] + (.49 - a[2]) * k]; } }); t.userData.H = H; return t; }

// ---------- biểu đồ 3D ----------
// cột: rows = [{t, v:[...]}], series = [{t, c}]; trả về {group, bars, set(rows)}
export function bars(api, { rows, series, scale = 1, gap = 1.3, w = .5, depth = .5, x0 = null, unit = '', fmt = v => fmtN(v), parent = api.scene, info = null, labels = true, axisMax = null, axisStep = null } = {}) {
  const g = new THREE.Group(); parent.add(g); const ns = series.length; const W = rows.length * gap;
  const startX = x0 ?? -W / 2 + gap / 2; const out = [];
  if (axisMax) for (let v = 0; v <= axisMax + 1e-9; v += axisStep) { const y = v * scale; g.add(boxM(W + .4, .01, .01, 0x3d5d77, [startX - gap / 2 + W / 2, y, -depth], { basic: true })); api.label(fmt(v), { cls: 'sm plain', pos: vec(startX - gap / 2 - .45, y, -depth), parent: g }); }
  rows.forEach((r, i) => {
    const cx = startX + i * gap; out[i] = [];
    series.forEach((s, j) => {
      const m = boxM(w, 1, depth, s.c, null, { unique: true, rough: .5 }); m.position.set(cx + (j - (ns - 1) / 2) * w * 1.05, 0, 0); g.add(m); out[i][j] = m;
      m.userData.v = r.v[j];
      api.hotspot(m, () => (info ? info(r, s, i, j) : { title: `${r.t} – ${s.t}`, html: `<b>${fmt(m.userData.v)}</b> ${unit}` }));
    });
    if (labels) api.label(r.t, { cls: 'sm plain', pos: vec(cx, -.3, depth / 2 + .2), parent: g });
  });
  const set = (rs, anim = true) => rs.forEach((r, i) => r.v.forEach((v, j) => { const m = out[i]?.[j]; if (!m) return; m.userData.v = v; m.userData.h = Math.max(v * scale, .002); if (!anim) apply(m, 1); }));
  const apply = (m, k) => { const cur = m.scale.y; const h = cur + (m.userData.h - cur) * k; m.scale.y = h; m.position.y = h / 2; };
  api.onTick(dt => out.flat().forEach(m => apply(m, Math.min(1, dt * 5))));
  set(rows, false);
  return { group: g, bars: out, set };
}
// cột chồng (cơ cấu %): parts = [{t, v, c}] → khối trụ xếp chồng; trả về {group, set(parts)}
export function stack(api, { parts, h = 4, r = .7, parent = api.scene, pos = [0, 0, 0], title = '', info = null, round = true } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g); const segs = [];
  parts.forEach((p, i) => { const m = round ? cylM(r, r, 1, p.c, null, { unique: true, seg: 32 }) : boxM(r * 2, 1, r * 2, p.c, null, { unique: true }); g.add(m); segs.push(m); api.hotspot(m, () => (info ? info(m.userData.p, i) : { title: m.userData.p.t, html: `<b>${fmtN(m.userData.p.v)}%</b>` })); });
  const lbl = title ? api.label(title, { cls: 'sm', pos: vec(0, h + .45, 0), parent: g }) : null;
  const tags = parts.map(() => api.label('', { cls: 'sm plain', pos: vec(r + .15, 0, r), parent: g }));
  const target = []; const set = ps => { const tot = ps.reduce((a, p) => a + p.v, 0) || 1; let y = 0; ps.forEach((p, i) => { const hh = p.v / tot * h; segs[i].userData.p = p; target[i] = { y: y + hh / 2, h: Math.max(hh, .001) }; tags[i].element.textContent = p.v >= 3 ? fmtN(p.v) + '%' : ''; y += hh; }); };
  api.onTick(dt => segs.forEach((m, i) => { const t = target[i]; if (!t) return; const k = Math.min(1, dt * 5); m.scale.y += (t.h - m.scale.y) * k; m.position.y += (t.y - m.position.y) * k; tags[i].position.set(r + .2, m.position.y, r * .7); }));
  set(parts); segs.forEach((m, i) => { m.scale.y = target[i].h; m.position.y = target[i].y; });
  return { group: g, segs, set, label: lbl };
}
// biểu đồ tròn/vành khuyên nổi: parts [{t,v,c}]
export function donut(api, { parts, r = 2, r0 = .9, h = .5, parent = api.scene, pos = [0, 0, 0], info = null, pop = .15 } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g); let segs = [];
  const build = ps => {
    segs.forEach(s => g.remove(s)); segs = [];
    const tot = ps.reduce((a, p) => a + p.v, 0) || 1; let a0 = Math.PI / 2;
    ps.forEach((p, i) => {
      const da = p.v / tot * Math.PI * 2; if (da <= 0) return;
      const sh = new THREE.Shape(); sh.absarc(0, 0, r, a0, a0 - da, true); sh.absarc(0, 0, r0, a0 - da, a0, false);
      const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: h + i * .0, bevelEnabled: false, curveSegments: 48 }), p.c, null, { unique: true, rough: .5 });
      m.rotation.x = -Math.PI / 2; const mid = a0 - da / 2; m.userData.dir = [Math.cos(mid), -Math.sin(mid)]; m.userData.p = p;
      g.add(m); segs.push(m); api.hotspot(m, () => (info ? info(p, i) : { title: p.t, html: `<b>${fmtN(p.v / tot * 100)}%</b>` }));
      a0 -= da;
    });
  };
  build(parts);
  return { group: g, get segs() { return segs; }, set: build, popOut: i => segs.forEach((m, k) => { const d = k === i ? pop : 0; m.position.set(m.userData.dir[0] * d, 0, m.userData.dir[1] * d); }) };
}

// ---------- quả địa cầu ----------
export async function globe(api, { mode = 'plain', radius = 2, spin = true, stars = true, lines = [] } = {}) {
  API = api; const { scene, state } = api;
  if (stars) starfield(scene);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 10); scene.add(key);
  const tex = await earthTexture({ mode });
  const gc = { center: new THREE.Vector3(), radius };
  const G = makeGlobe(api, { radius, texture: tex, lines, gc }); scene.add(G);
  let lock = false, lt = 0, spinOn = spin;
  const faceLon = (L, lat = 0) => { lock = true; G.userData.target = -Math.PI / 2 - L * Math.PI / 180; clearTimeout(lt); lt = setTimeout(() => (lock = false), 8000); };
  api.onTick(dt => {
    if (G.userData.target != null) { let d = G.userData.target - G.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); G.rotation.y += d * Math.min(1, dt * 3); if (Math.abs(d) < .002) G.userData.target = null; }
    else if (!lock && spinOn) G.rotation.y += dt * .05;
  });
  const pin = (lat, lon, { h = .3, color = 0xffc23d, r = .025, label = null, cls = 'sm', info = null, parent = G } = {}) => {
    const p = latLonToVec3(lat, lon, radius); const dir = p.clone().normalize();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 20), new THREE.MeshStandardMaterial({ color, roughness: .4, emissive: new THREE.Color(color).multiplyScalar(.28) }));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); parent.add(m);
    const setH = hh => { m.scale.y = Math.max(hh, .01); m.position.copy(p.clone().add(dir.clone().multiplyScalar(hh / 2))); if (m.userData.lbl) m.userData.lbl.position.copy(p.clone().add(dir.clone().multiplyScalar(hh + .1))); };
    if (label) m.userData.lbl = api.label(label, { cls, pos: p.clone().add(dir.clone().multiplyScalar(h + .1)), parent, globe: gc, onClick: info || undefined });
    setH(h); m.userData.setH = setH;
    if (info) api.hotspot(m, info);
    return m;
  };
  const dot = (lat, lon, { color = 0xff5a5a, size = .045, info = null, parent = G } = {}) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 10), new THREE.MeshStandardMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.35) }));
    m.position.copy(latLonToVec3(lat, lon, radius * 1.005)); parent.add(m); if (info) api.hotspot(m, info); return m;
  };
  // cung nối hai điểm (đường bay, tuyến hàng hải, dòng thương mại)
  const arc = (a, b, { color = 0x8fd3ff, lift = .35, width = .008, flow = 0, parent = G, sea = false } = {}) => {
    const va = latLonToVec3(a[0], a[1], radius), vb = latLonToVec3(b[0], b[1], radius); const pts = [];
    for (let i = 0; i <= 48; i++) { const t = i / 48; const v = va.clone().lerp(vb, t).normalize(); const hgt = sea ? .012 : Math.sin(Math.PI * t) * lift * va.distanceTo(vb) / (2 * radius); pts.push(v.multiplyScalar(radius * (1.004 + hgt))); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, width * .7, 8, false), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .55, toneMapped: false })); parent.add(tube);
    if (flow) tube.userData.flow = ribbon(api, curve, { color, width: width * 7, speed: .9, up: sea ? 'sphere' : 'sphere', parent });
    tube.userData.curve = curve; return tube;
  };
  // đường đi qua nhiều điểm (tuyến hàng hải bám mặt biển)
  const path = (pairs, { color = 0x8fd3ff, width = .008, flow = 0, parent = G, h = .012 } = {}) => {
    const pts = []; for (let i = 0; i < pairs.length - 1; i++) { const a = latLonToVec3(...pairs[i], 1), b = latLonToVec3(...pairs[i + 1], 1); for (let k = 0; k < 10; k++) pts.push(a.clone().lerp(b, k / 10).normalize().multiplyScalar(radius * (1 + h))); }
    pts.push(latLonToVec3(...pairs[pairs.length - 1], radius * (1 + h)));
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 3, width * .6, 8, false), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .6, toneMapped: false })); parent.add(tube);
    if (flow) tube.userData.flow = ribbon(api, curve, { color, width: width * 6, speed: .6, up: 'sphere', parent });
    return tube;
  };
  state.faceLon = faceLon;
  return { G, gc, radius, faceLon, pin, dot, arc, path, setSpin: v => { spinOn = v; } };
}

// ---------- tiện ích ----------
export function rng(seed = 1) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function pulse(api, obj, { color = 0xffd36b } = {}) { // nhấp nháy viền sáng để gợi ý bấm
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.5, .03, 8, 32), new THREE.MeshBasicMaterial({ color, transparent: true })); ring.rotation.x = Math.PI / 2; obj.add(ring);
  api.onTick((dt, t) => { const k = (t * .8) % 1; ring.scale.setScalar(.6 + k * 1.2); ring.material.opacity = 1 - k; });
  return ring;
}
// đặt vật thể + hotspot + nhãn trong một lệnh
export function place(api, parent, obj, pos, { info = null, label = null, cls = 'sm', ly = 1.4, rot = 0, scale = 1 } = {}) {
  obj.position.set(...pos); obj.rotation.y = rot; obj.scale.setScalar(scale); parent.add(obj);
  if (info) api.hotspot(obj, info);
  if (label) obj.userData.lbl = api.label(label, { cls, pos: vec(pos[0], pos[1] + ly, pos[2]), parent, onClick: info || undefined });
  return obj;
}
// tập hợp nhiệm vụ "bấm đủ N mục"
export function collector(api, taskId, need) { const s = new Set(); return id => { s.add(id); if (s.size >= need) api.done(taskId); return s.size; }; }
// vệ tinh: thân bọc lá vàng, hai cánh pin mặt trời, ăng ten chảo
export function satellite({ s = 1 } = {}) {
  const g = new THREE.Group(); const gold = mat(0xe0b34a, { metal: .65, rough: .32 }), grey = mat(0xd9dee3, { rough: .4 });
  const add = (geo, m, p, r) => { const q = new THREE.Mesh(geo, m); if (p) q.position.set(...p); if (r) q.rotation.set(...r); g.add(q); return q; };
  add(new RoundedBoxGeometry(.3, .34, .3, 2, .02), gold); add(new THREE.CylinderGeometry(.11, .11, .1, 20), grey, [0, .22, 0]); add(new THREE.SphereGeometry(.17, 24, 10, 0, 6.3, 0, 1.05), new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: .35, side: THREE.DoubleSide }), [0, -.36, 0]); add(new THREE.CylinderGeometry(.012, .012, .16, 8), grey, [0, -.24, 0]);
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#173a78'; x.fillRect(0, 0, 128, 64); x.strokeStyle = '#7fa6dc'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, 64); x.stroke(); } for (let i = 0; i <= 3; i++) { x.beginPath(); x.moveTo(0, i * 21.3); x.lineTo(128, i * 21.3); x.stroke(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.MeshStandardMaterial({ map: t, metalness: .35, roughness: .3 });
  [-1, 1].forEach(k => { add(new THREE.CylinderGeometry(.015, .015, .16, 8), grey, [k * .22, 0, 0], [0, 0, Math.PI / 2]); add(new THREE.BoxGeometry(.72, .3, .016), pm, [k * .66, 0, 0]); }); g.scale.setScalar(s); return g;
}
// ---------- công trình công cộng, thương mại ----------
// khối nhà có hàng cửa sổ, chân tường, gờ mái
function blockHouse(w, h, d, wall, { rows = 2, cols = 5, win = 0x6fa3c4, roof = null, door = 0x7a4a2c, base = true, skip = [] } = {}) {
  const g = new THREE.Group(); g.add(boxM(w, h, d, wall, [0, h / 2, 0], { rough: .8 }), boxM(w * 1.03, .05, d * 1.04, roof ?? shade(wall, .8), [0, h + .02, 0])); if (base) g.add(boxM(w * 1.02, .06, d * 1.03, 0x9a958c, [0, .03, 0]));
  const A = [], B = []; const cell = h / rows, ww = w / cols; for (const s of [1, -1]) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (s > 0 && r === 0 && skip.includes(c)) continue; const x = -w / 2 + (c + .5) * ww, y = (r + .55) * cell; A.push(new THREE.BoxGeometry(ww * .62, cell * .52, .02).translate(x, y, s * (d / 2 + .004))); B.push(new THREE.BoxGeometry(ww * .5, cell * .42, .026).translate(x, y, s * (d / 2 + .005))); }
  const n = Math.max(1, Math.round(d / ww)); for (const s of [1, -1]) for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) { const z = -d / 2 + (c + .5) * d / n, y = (r + .55) * cell; A.push(new THREE.BoxGeometry(.02, cell * .52, d / n * .55).translate(s * (w / 2 + .004), y, z)); B.push(new THREE.BoxGeometry(.026, cell * .42, d / n * .44).translate(s * (w / 2 + .005), y, z)); }
  g.add(new THREE.Mesh(mergeGeometries(A), mat(0xffffff)), new THREE.Mesh(mergeGeometries(B), mat(win, { rough: .15, metal: .1 }))); skip.forEach(c => g.add(boxM(ww * .8, cell * .72, .03, door, [-w / 2 + (c + .5) * ww, cell * .36, d / 2 + .006]))); return g;
}
const pediment = (w, d, h, c) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), mat(c, { rough: .8 })); return m; };
function portico(w, h, n, c = 0xffffff) { const g = new THREE.Group(); g.add(boxM(w * 1.08, .05, .36, 0xd9d3c6, [0, .025, .02]), boxM(w * 1.02, .05, .3, 0xe6e1d5, [0, .07, 0])); for (let i = 0; i < n; i++) g.add(cylM(.034, .04, h - .1, c, [-w / 2 + (i + .5) * w / n, h / 2 + .04, 0], { seg: 16 })); g.add(boxM(w, .07, .24, shade(c, .95), [0, h + .02, 0])); const p = pediment(w, .24, .24, shade(c, .97)); p.position.y = h + .055; g.add(p); return g; }
const archRoof = (w, d, r, c) => { const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); for (let i = 0; i <= 20; i++) { const t = i / 20; sh.lineTo(-d / 2 + d * t, r * Math.sin(Math.PI * t)); } const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2), mat(c, { rough: .5 })); return m; };
const sign = (w, h, c, txt, tc = '#fff') => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = Math.round(256 * h / w); const x = cv.getContext('2d'); x.fillStyle = '#' + new THREE.Color(c).getHexString(); x.fillRect(0, 0, 256, cv.height); x.fillStyle = tc; x.font = `700 ${Math.round(cv.height * .62)}px Inter,Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, cv.height * .53, 240); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = mat(c); return new THREE.Mesh(new THREE.BoxGeometry(w, h, .03), [m, m, m, m, new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), m]); };
export function civic(k) {
  const g = new THREE.Group(); const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  if (k === 'gov') { g.add(blockHouse(1.7, .8, .9, 0xf3e4c2, { rows: 2, cols: 7, skip: [3], roof: 0xb5533c })); at(portico(.62, .72, 4), 0, 0, .56); g.add(cylM(.26, .28, .14, 0xf3e4c2, [0, .9, 0]), mesh(new THREE.SphereGeometry(.26, 28, 14, 0, 6.3, 0, 1.57), 0xc9973a, [0, .97, 0], { metal: .35, rough: .4 })); const f = flag(); f.scale.setScalar(.55); at(f, 0, 1.2, 0); }
  else if (k === 'bank') { g.add(blockHouse(1.4, .82, .9, 0xe9e3d5, { rows: 1, cols: 5, roof: 0xc9c1b0 })); at(portico(1.36, .8, 6), 0, 0, .58); }
  else if (k === 'lab') { g.add(blockHouse(1.3, 1, .9, 0xdfe8ee, { rows: 3, cols: 6, win: 0x4f97c9, skip: [2] })); g.add(cylM(.27, .27, .1, 0xc9d3da, [-.3, 1.08, 0]), mesh(new THREE.SphereGeometry(.27, 28, 14, 0, 6.3, 0, 1.57), 0xffffff, [-.3, 1.12, 0])); const d = mesh(new THREE.SphereGeometry(.2, 24, 10, 0, 6.3, 0, 1), 0xffffff, [.36, 1.34, 0], { side: THREE.DoubleSide }); d.rotation.x = 2.5; g.add(d, cylM(.015, .02, .2, 0xb8c2ca, [.36, 1.12, 0])); }
  else if (k === 'school') { g.add(blockHouse(2.1, .82, .62, 0xf6d98a, { rows: 2, cols: 9, roof: 0xb9553c, skip: [4] })); const p = pediment(.5, .66, .2, 0xb9553c); p.position.y = .86; g.add(p, boxM(2.1, .03, .7, 0xcfc7b8, [0, .015, .66])); const f = flag(); f.scale.setScalar(.95); at(f, .8, 0, .75); at(plant('broad', [{ x: -.85, y: 0, z: .75, s: .42 }, { x: -.5, y: 0, z: .8, s: .36 }]), 0, 0, 0); }
  else if (k === 'hosp') { g.add(blockHouse(1.7, 1.15, .95, 0xf7f9fa, { rows: 3, cols: 7, win: 0x7ab4d6, skip: [3] })); g.add(boxM(.44, .44, .03, 0xffffff, [0, .92, .49]), boxM(.34, .11, .02, 0xdf2f2f, [0, .92, .51], { basic: true }), boxM(.11, .34, .02, 0xdf2f2f, [0, .92, .511], { basic: true }), boxM(.7, .04, .4, 0xdf4a42, [0, .42, .66]), cylM(.015, .015, .4, 0xbfc7cc, [-.3, .2, .82]), cylM(.015, .015, .4, 0xbfc7cc, [.3, .2, .82]), cylM(.3, .3, .015, 0x5d6a73, [.45, 1.19, 0], { seg: 40 }), boxM(.22, .02, .04, 0xffffff, [.45, 1.2, 0]), boxM(.04, .02, .22, 0xffffff, [.38, 1.2, 0]), boxM(.04, .02, .22, 0xffffff, [.52, 1.2, 0])); const c = truck({ color: 0xffffff }); c.scale.setScalar(.55); at(c, -.75, 0, .85); }
  else if (k === 'fire') { g.add(blockHouse(1.4, .78, .95, 0xc93a2e, { rows: 1, cols: 1, roof: 0x8e2720, win: 0xe9d7a0 })); for (const x of [-.36, .36]) { g.add(boxM(.54, .5, .03, 0xf1efe9, [x, .28, .49])); for (let i = 0; i < 4; i++) g.add(boxM(.5, .015, .035, 0xb9b4aa, [x, .1 + i * .12, .493])); } g.add(rbox(.32, 1.25, .32, 0xb5332a, [-.85, .62, -.2], { r: .02 }), boxM(.36, .06, .36, 0x8e2720, [-.85, 1.27, -.2])); at(sign(.7, .14, 0x7c1d17, 'PCCC'), 0, .66, .485); const t = truck({ color: 0xd9342b }); t.scale.setScalar(.8); at(t, .4, 0, 1); }
  else if (k === 'mall') { g.add(blockHouse(2.2, .92, 1.4, 0xf3ede1, { rows: 2, cols: 9, win: 0x5fb0d8, skip: [4], door: 0x3c5a70 }), boxM(2.26, .16, 1.46, 0xe04a3b, [0, .98, 0])); at(sign(1.1, .24, 0xe04a3b, 'SIÊU THỊ'), 0, 1.16, .66); const n = [0xe04a3b, 0xf0a030, 0x2f8fd0]; for (let i = 0; i < 3; i++) { const c = car(); at(c, -.75 + i * .5, 0, 1.0, Math.PI / 2); } }
  else if (k === 'shop' || k === 'food') { g.add(boxM(1.1, .56, .75, k === 'food' ? 0xf5e3c4 : 0xf0ece2, [0, .28, 0]), boxM(1.14, .05, .8, 0xa86a42, [0, .58, 0]), boxM(.66, .3, .02, 0x6fa9c9, [-.14, .25, .378], { rough: .15 }), boxM(.2, .42, .025, 0x7a4a2c, [.37, .21, .378])); for (let i = 0; i < 8; i++) { const a = boxM(.1375, .02, .34, i % 2 ? 0xffffff : k === 'food' ? 0xf08a2c : 0x2f8fd0, [-.481 + i * .1375, .49, .53]); a.rotation.x = .42; g.add(a); } if (k === 'food') for (const x of [-.4, .1]) g.add(cylM(.1, .1, .015, 0xffffff, [x, .16, .85]), cylM(.012, .012, .16, 0x888888, [x, .08, .85]), cylM(.03, .16, .1, 0xe04a3b, [x, .42, .85]), cylM(.008, .008, .3, 0x888888, [x, .28, .85])); }
  else if (k === 'ware') { g.add(boxM(2, .72, 1.2, 0xb9c4cb, [0, .36, 0])); for (let i = 0; i < 20; i++) g.add(boxM(.02, .72, 1.215, 0xa7b3bb, [-.95 + i * .1, .36, 0])); g.add(archRoof(2.06, 1.28, .26, 0x5e7486).translateY(.72)); for (const x of [-.55, .1]) { g.add(boxM(.46, .46, .03, 0x3f5566, [x, .25, .61])); for (let i = 0; i < 4; i++) g.add(boxM(.44, .012, .036, 0x6d8291, [x, .1 + i * .11, .612])); } const t = truck(); t.scale.setScalar(.95); at(t, .9, 0, 1.05); [0x2e86de, 0xe67e22, 0x27ae60].forEach((c, i) => { const q = container({ color: c }); q.scale.setScalar(.8); at(q, -1.45, i * .21, -.2 + (i % 2) * .05, Math.PI / 2); }); }
  else if (k === 'green') { const L = 2.4, W = .72; for (let q = 0; q < 2; q++) { const z = -.4 + q * .8; const arc = new THREE.Mesh(new THREE.CylinderGeometry(W / 2, W / 2, L, 28, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xdff3fb, transparent: true, opacity: .34, roughness: .08, side: THREE.DoubleSide, depthWrite: false })); arc.position.set(0, .2, z); arc.userData.noCast = true; g.add(arc); for (let i = 0; i <= 6; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(W / 2, .011, 8, 24, Math.PI), mat(0xffffff)); t.rotation.y = Math.PI / 2; t.position.set(-L / 2 + i * L / 6, .2, z); g.add(t); } for (const s of [-1, 1]) g.add(boxM(L, .2, .015, 0xe9f4f8, [0, .1, z + s * W / 2], { opacity: .6 })); g.add(boxM(L * .96, .05, W * .9, 0x7c5a38, [0, .025, z])); const L2 = []; for (let i = 0; i < 22; i++) for (let j = 0; j < 3; j++) L2.push({ x: -L * .46 + i * L * .92 / 21, y: .04, z: z - .2 + j * .2, s: .42 }); g.add(plant('shrub', L2)); } }
  else if (k === 'market') { [0xe04a3b, 0x2f8fd0, 0xf0a030].forEach((c, i) => { const x = -.68 + i * .68; g.add(boxM(.5, .2, .34, 0xb98352, [x, .1, 0])); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(cylM(.011, .011, .52, 0x8a6a48, [x + a * .26, .26, b * .2], { seg: 8 })); for (let q = 0; q < 6; q++) { const s = boxM(.1, .018, .5, q % 2 ? 0xffffff : c, [x - .25 + q * .1, .54, 0]); g.add(s); } for (let q = 0; q < 10; q++) g.add(mesh(new THREE.SphereGeometry(.035, 12, 8), [0xe8432e, 0xf4b32c, 0x5fae3f][(q + i) % 3], [x - .18 + (q % 5) * .09, .225, -.06 + Math.floor(q / 5) * .12])); }); }
  else if (k === 'plant') { g.add(blockHouse(2.6, 1.1, 1.3, 0xb8c1c8, { rows: 2, cols: 8, roof: 0x6f7e8a, win: 0x5f8dab })); g.add(boxM(1, .5, 1, 0xa3aeb6, [-.6, 1.35, 0]), boxM(.06, 1.4, .06, 0x8b979f, [1.1, .7, .8])); }
  return g;
}
// mặt sân lát, có vỉa hè
export function plaza(w, d, { color = 0xcfd3d4, y = .02 } = {}) { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), surf(color, { kind: 'plain', scale: 2.4, amp: .12 })); a.position.y = y; g.add(a, boxM(w + .16, .035, d + .16, shade(color, .82), [0, y - .012, 0])); return g; }
// cây, bụi, cỏ trang trí quanh nền; tránh các ô trong `avoid` [[x0,x1,z0,z1],…]
export function greenery(w, d, { avoid = [], n = 60, seed = 4, y = 0, kinds = ['broad', 'conifer'], s = [.55, .95] } = {}) { const g = new THREE.Group(); const ok = (x, z) => !avoid.some(a => x > a[0] && x < a[1] && z > a[2] && z < a[3]); const A = { x0: -w / 2 + .4, x1: w / 2 - .4, z0: -d / 2 + .4, z1: d / 2 - .4, ok, h: () => y }; const t = scatter(n, { ...A, gap: .75, s, seed }); kinds.forEach((k, i) => g.add(plant(k, t.filter((_, j) => j % kinds.length === i)))); g.add(plant('shrub', scatter(Math.round(n * .6), { ...A, gap: .7, s: [.4, .8], seed: seed + 9 })), plant('grass', scatter(n * 5, { ...A, gap: .3, s: [.35, .65], seed: seed + 21 }))); return g; }
