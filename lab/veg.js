// Núi có các vành đai thực vật theo độ cao (dùng chung cho module 15 và 18)
import * as THREE from 'three';
import { terrain, plant, scatter, fbm, ridge, noise, smooth, lerp, clamp, mixC, rnd } from './gfx.js?v=20261225a';

// kiểu thảm thực vật → loại cây, khoảng cách, kích thước
export const FLORA = {
  tropic: [['jungle', .3, [.42, .62]]], broad: [['broad', .32, [.4, .55]]], autumn: [['autumn', .34, [.4, .52]], ['broad', .5, [.4, .52]]], mix: [['conifer', .42, [.42, .6]], ['broad', .46, [.38, .5]]], conifer: [['conifer', .27, [.42, .62]]],
  acacia: [['acacia', 1.0, [.6, .85]], ['grass', .17, [.7, 1.1]]], cactus: [['cactus', .75, [.5, .8]], ['dry', .8, [.4, .6]], ['rock', 1, [.5, 1.1]]], grass: [['grass', .14, [.7, 1.1]]], shrub: [['shrub', .34, [.35, .6]], ['rock', .8, [.4, .9]]], ice: [['rock', 1.6, [.4, .8]]],
};
export function flora(kind, area, opt = {}) { const g = new THREE.Group(); (FLORA[kind] || []).forEach(([k, gap, s], i) => g.add(plant(k, scatter(4000, { ...area, gap: gap * (opt.gap || 1), s: s.map(v => v * (opt.size || 1)), seed: (opt.seed || 1) * 7 + i }), { seed: i + 3 }))); return g; }

// belts: [{ to: tỉ lệ độ cao 0..1 (giới hạn trên), kind, color: [r,g,b] 0..1, name }]
export function beltMountain({ w = 8, d = 7, H = 5, belts, size = .8, gap = .95, n = 150, seed = 2, layers } = {}) {
  const g = new THREE.Group(); const rx = w / 2, rz = d / 2;
  const raw = (x, z) => { const q = Math.pow(Math.pow(Math.abs(x) / rx, 2.4) + Math.pow(Math.abs(z) / rz, 2.4), 1 / 2.4) * 1.03; if (q >= 1) return 0; const k = 1 - q; return Math.pow(k, 1.25) * (.7 + .5 * ridge(x * .34 + seed * 5, z * .34 + seed * 3, 5)) * smooth(0, .22, k); };
  let mx = 0; for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) mx = Math.max(mx, raw((i / 59 - .5) * w * .6, (j / 59 - .5) * d * .6)); const hAt = (x, z) => H * Math.min(1, raw(x, z) / mx);
  const beltOf = f => belts.find(b => f <= b.to) || belts[belts.length - 1]; const wob = (x, z) => (fbm(x * 1.7 + 3, z * 1.7) - .5) * .09;
  const t = terrain({ w, d, nx: n, nz: Math.round(n * d / w), h: hAt, scale: 1.7, amp: .34, layers: layers || [{ c: 0x8a6a45, kind: 'soil', y: (x, z, y) => y - .16 }, { c: 0x84807a, kind: 'rock', scale: 1.1, y: () => -.75 }],
    color: (x, z, y, s) => { const f = y / H, b = beltOf(clamp(f + (f > .04 ? wob(x, z) : 0), 0, 1)); const c = b.color.map(v => v * (.88 + .24 * fbm(x * 3, z * 3))); return b.kind === null ? (s > 2.6 ? mixC(c, [.5, .5, .52], .6) : c) : mixC(c, [.5, .47, .42], smooth(1.9, 3.4, s) * .6); } }); g.add(t);
  belts.forEach((b, i) => { if (!b.kind) return; const lo = i ? belts[i - 1].to : 0; g.add(flora(b.kind, { x0: -rx + .12, x1: rx - .12, z0: -rz + .12, z1: rz - .12, h: hAt, ok: (x, z) => { const f = hAt(x, z) / H; const q = clamp(f + (f > .04 ? wob(x, z) : 0), 0, 1); if (q > b.to || q < lo) return false; const e = .06; return Math.hypot(hAt(x + e, z) - hAt(x - e, z), hAt(x, z + e) - hAt(x, z - e)) / (2 * e) < 3.4; } }, { size, gap, seed: i + seed })); });
  // điểm trên sườn ở độ cao tương đối f, theo hướng a (radian, 0 = đông, π/2 = nam)
  g.userData.at = (f, a = 1.2) => { let p = new THREE.Vector3(0, H, 0); for (let r = 0; r < 1; r += .004) { const x = Math.cos(a) * rx * r, z = Math.sin(a) * rz * r, y = hAt(x, z); if (y <= f * H) { p.set(x, y, z); break; } } return p; };
  g.userData.hAt = hAt; g.userData.H = H; return g;
}
