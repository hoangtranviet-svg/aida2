// AIDA 2.0 – bộ công cụ đồ hoạ dùng chung: bầu trời, địa hình khối, nước, mây, mưa, cây cối, mũi tên, dải chuyển động.
// Toàn bộ dựng bằng thuật toán; ảnh bề mặt Trái Đất dùng ảnh vệ tinh công khai của NASA (xem earth.js).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { mergeGeometries };
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rnd = (seed = 1) => { let s = (seed * 9301 + 49297) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

// ---------- nhiễu ----------
const hsh = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10); return lerp(lerp(hsh(xi, yi), hsh(xi + 1, yi), u), lerp(hsh(xi, yi + 1), hsh(xi + 1, yi + 1), u), v); }
export function fbm(x, y, o = 4) { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); n += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / n; }
export function ridge(x, y, o = 5) { let s = 0, a = .5, n = 0, w = 1; for (let i = 0; i < o; i++) { let r = 1 - Math.abs(noise(x, y) * 2 - 1); r *= r * w; w = clamp(r * 1.6); s += a * r; n += a; a *= .5; x = x * 2.07 + 31.3; y = y * 2.07 + 5.9; } return s / n; }

// ---------- vật liệu có vân bề mặt (nhiễu trong shader, không cần ảnh) ----------
const GL_NOISE = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*9.1)*.08;}`;
// kind: 'soil' (đốm, sỏi) | 'grass' | 'rock' (vân lớp) | 'plain'
export function surf(color = 0xffffff, { scale = 2, amp = .35, kind = 'grass', rough = .95, vertex = false, side = THREE.FrontSide, opacity = 1, emissive = 0, emI = 1, flat = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, vertexColors: vertex, side, transparent: opacity < 1, opacity, emissive, emissiveIntensity: emI, flatShading: flat });
  m.envMapIntensity = .5;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvWp=(instanceMatrix*vec4(position,1.)).xyz;\n#else\nvWp=position;\n#endif');
    const k = { grass: `float a=f3(vWp*${(scale * 1.6).toFixed(2)}),b=n3(vWp*${(scale * 14).toFixed(2)}); float q=(a-.5)*1.5+(b-.5)*.55;`, soil: `float a=f3(vWp*${(scale * 2).toFixed(2)}),b=n3(vWp*${(scale * 9).toFixed(2)}); float q=(a-.5)*1.1+smoothstep(.68,.8,b)*.55-smoothstep(.72,.86,n3(vWp*${(scale * 5).toFixed(2)}+9.))*.5;`, rock: `float w=f3(vWp*${scale.toFixed(2)}); float q=(sin((vWp.y*${(scale * 9).toFixed(2)}+w*5.))*.5)*.55+(f3(vWp*${(scale * 5).toFixed(2)})-.5)*1.2;`, plain: `float q=(f3(vWp*${scale.toFixed(2)})-.5);` }[kind];
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;' + GL_NOISE).replace('#include <color_fragment>', `#include <color_fragment>\n{${k} diffuseColor.rgb*=clamp(1.+q*${amp.toFixed(2)},.35,1.7);}`);
  };
  m.customProgramCacheKey = () => ['surf', scale, amp, kind].join();
  return m;
}

// ---------- bầu trời ----------
export function sky(api, { top = 0x3f8fd8, mid = 0x9ccdf0, low = 0xdceef8, ground = 0x92bcd9, sun = [6, 8, 5], fog = 0, glow = .55 } = {}) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false,
    uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(low) }, g: { value: new THREE.Color(ground) }, s: { value: v3(...sun).normalize() }, k: { value: glow } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: 'varying vec3 d;uniform vec3 a,b,c,g,s;uniform float k;void main(){vec3 n=normalize(d);float h=n.y;vec3 o=h>0.?mix(mix(c,b,smoothstep(0.,.16,h)),a,smoothstep(.1,.75,h)):mix(c,g,smoothstep(0.,-.3,h));float q=max(dot(n,s),0.);o+=vec3(1.,.93,.78)*(pow(q,220.)*k+pow(q,10.)*k*.16);gl_FragColor=vec4(o,1.);\n#include <colorspace_fragment>\n}' });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.renderOrder = -100; o.frustumCulled = false; o.userData.noFit = true; api.scene.add(o); api.scene.background = null;
  if (fog) api.scene.fog = new THREE.Fog(low, fog, fog * 3.2);
  o.userData.set = (t, md, l) => { m.uniforms.a.value.set(t); m.uniforms.b.value.set(md); m.uniforms.c.value.set(l); };
  return o;
}
// bộ đèn chuẩn: nắng + ánh trời
export function sunlight(api, { pos = [7, 12, 8], power = 2.6, color = 0xfff2dc, fill = .9, up = 0xdcefff, down = 0x8a7a5e } = {}) {
  const h = new THREE.HemisphereLight(up, down, fill); const s = new THREE.DirectionalLight(color, power); s.position.set(...pos); api.scene.add(h, s); return { sun: s, hemi: h };
}

// quả cầu Mặt Trời: bề mặt sôi động + quầng sáng
export function sunBall(api, r = 1, { glow = 1 } = {}) {
  const g = new THREE.Group(); const u = { t: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), new THREE.ShaderMaterial({ uniforms: u, toneMapped: false, vertexShader: 'varying vec3 p,n,v;void main(){p=normalize(position);n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying vec3 p,n,v;uniform float t;' + GL_NOISE + 'void main(){float a=f3(p*5.+vec3(t*.12,0.,t*.08)),b=f3(p*13.-t*.2);float l=max(dot(n,v),0.);vec3 c=mix(vec3(.96,.42,.06),vec3(1.,.93,.62),clamp(a*.9+b*.5-.12,0.,1.));c*=.72+.45*pow(l,.55);c+=vec3(1.,.55,.15)*pow(1.-l,3.)*.5;gl_FragColor=vec4(c,1.);}' }));
  g.add(m); api.onTick(dt => { u.t.value += dt; m.rotation.y += dt * .03; });
  if (glow) { const a = api.glow('#ffb347', r * 4.4), b = api.glow('#ffe6a8', r * 2.9); a.material.opacity = .75 * glow; b.material.opacity = .5 * glow; g.add(a, b); }
  g.userData.noShadow = true; return g;
}

// ---------- khối địa hình ----------
// h(x,z) → độ cao; color(x,z,y,slope) → [r,g,b] 0..1 hoặc THREE.Color; layers: [{c, y:(x,z,top)=>yĐáy, kind, scale, amp}] từ trên xuống
export function terrain({ w = 10, d = 8, nx = 120, nz = 96, h, color, layers = [], amp = .3, scale = 2, kind = 'grass', rough = .95, sides = 'nsew' } = {}) {
  const g = new THREE.Group(); const geo = new THREE.BufferGeometry(); const N = (nx + 1) * (nz + 1);
  const P = new Float32Array(N * 3), C = new Float32Array(N * 3), I = []; const c = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1, f = e + 1; if ((i + j) % 2) I.push(a, e, b, b, e, f); else I.push(a, e, f, a, f, b); }
  geo.setIndex(I); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const top = new THREE.Mesh(geo, surf(0xffffff, { vertex: true, kind, amp, scale, rough })); g.add(top); g.userData.top = top;
  const strips = layers.map(L => { const m = new THREE.Mesh(new THREE.BufferGeometry(), surf(L.c, { kind: L.kind || 'soil', scale: L.scale ?? 1.4, amp: L.amp ?? .3, rough: .97, opacity: L.opacity ?? 1, side: THREE.DoubleSide })); g.add(m); m.userData.L = L; return m; });
  const edges = [];
  if (sides.includes('s')) edges.push(t => [lerp(-w / 2, w / 2, t), d / 2, 0, 1, nx]); if (sides.includes('n')) edges.push(t => [lerp(w / 2, -w / 2, t), -d / 2, 0, -1, nx]);
  if (sides.includes('e')) edges.push(t => [w / 2, lerp(d / 2, -d / 2, t), 1, 0, nz]); if (sides.includes('w')) edges.push(t => [-w / 2, lerp(-d / 2, d / 2, t), -1, 0, nz]);
  g.userData.build = () => {
    const H = g.userData.h; const e = Math.min(w / nx, d / nz) * .5;
    for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k += 3) {
      const x = -w / 2 + i / nx * w, z = -d / 2 + j / nz * d, y = H(x, z); P[k] = x; P[k + 1] = y; P[k + 2] = z;
      const sl = Math.hypot(H(x + e, z) - H(x - e, z), H(x, z + e) - H(x, z - e)) / (2 * e); const q = g.userData.color(x, z, y, sl);
      if (q.isColor) c.copy(q); else if (typeof q === 'number') c.set(q); else c.setRGB(q[0], q[1], q[2], THREE.SRGBColorSpace); C[k] = c.r; C[k + 1] = c.g; C[k + 2] = c.b;
    }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    strips.forEach((m, li) => {
      const p = [], n = [], ix = []; let o = 0;
      edges.forEach(E => { const ns = E(0)[4]; for (let i = 0; i <= ns; i++) { const [x, z, a, b] = E(i / ns); const t = H(x, z); let y0 = t; for (let k = 0; k < li; k++) y0 = Math.min(y0, layers[k].y(x, z, t)); const y1 = Math.min(y0, layers[li].y(x, z, t)); p.push(x, y0, z, x, y1, z); n.push(a, 0, b, a, 0, b); if (i < ns) ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); o += 2; } });
      const q = m.geometry; q.setIndex(ix); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.computeBoundingSphere();
    });
  };
  g.userData.h = h; g.userData.color = color; g.userData.strips = strips; g.userData.build();
  if (layers.length) { const bottom = Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].map(([a, b]) => layers.at(-1).y(a * w / 2, b * d / 2, h(a * w / 2, b * d / 2)))); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), surf(layers.at(-1).c, { kind: 'soil' })); f.rotation.x = Math.PI / 2; f.position.y = bottom; g.add(f); }
  return g;
}
export const mixC = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const hex = n => [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];

// ---------- nước ----------
export function waterMat(api, { color = 0x2b7fb8, deep = 0x0f4c7c, opacity = .88, ripple = 1, scale = 2.2, flow = [0, 0], side = THREE.FrontSide, foam = 0 } = {}) {
  const u = { uT: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color, roughness: .16, metalness: .05, transparent: true, opacity, side, envMapIntensity: 1.15 });
  m.onBeforeCompile = s => {
    s.uniforms.uT = u.uT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    const D = new THREE.Color(deep);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform float uT;' + GL_NOISE)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec3 q=vWp*${(scale * 2.2).toFixed(2)}+vec3(${(-flow[0]).toFixed(2)}*uT*4.,0.,${(-flow[1]).toFixed(2)}*uT*4.);float e=.22;float a=n3(q+vec3(uT*.6,uT*.35,0.))+.5*n3(q*2.3-vec3(0.,uT*.5,uT*.8));float bx=n3(q+vec3(e+uT*.6,uT*.35,0.))+.5*n3((q+vec3(e,0,0))*2.3-vec3(0.,uT*.5,uT*.8));float bz=n3(q+vec3(uT*.6,uT*.35,e))+.5*n3((q+vec3(0,0,e))*2.3-vec3(0.,uT*.5,uT*.8));vec3 pn=vec3(a-bx,0.,a-bz)*${(ripple * .5).toFixed(2)};normal=normalize(normal+(viewMatrix*vec4(pn,0.)).xyz);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{float k=f3(vWp*${(scale * .35).toFixed(2)}+uT*.05);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${D.r.toFixed(3)},${D.g.toFixed(3)},${D.b.toFixed(3)}),clamp(k*1.1-.15,0.,1.)*.7);${foam ? `float fo=smoothstep(.62,.8,n3(vWp*${(scale * 3).toFixed(2)}+vec3(${(-flow[0] * 6).toFixed(2)}*uT,uT*.2,${(-flow[1] * 6).toFixed(2)}*uT)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.97,1.),fo*${foam.toFixed(2)});` : ''}}`);
  };
  m.customProgramCacheKey = () => ['water', ripple, scale, flow, deep, foam].join(); m.userData.uT = u.uT; m.userData.noCast = true;
  api.onTick(dt => { u.uT.value += dt; }); return m;
}
// khối nước (mặt + thành bên trong suốt)
export function waterBlock(api, w, d, depth, o = {}) {
  const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 1, 1), o.material || waterMat(api, o)); top.rotation.x = -Math.PI / 2; g.add(top);
  const sm = new THREE.MeshStandardMaterial({ color: o.sideColor ?? 0x2a78b4, transparent: true, opacity: o.sideOpacity ?? .62, roughness: .25, side: THREE.DoubleSide, depthWrite: false });
  const f = (ww, x, z, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, depth), sm); m.position.set(x, -depth / 2, z); m.rotation.y = r; g.add(m); };
  const S = o.sides || 'nsew'; if (S.includes('s')) f(w, 0, d / 2, 0); if (S.includes('n')) f(w, 0, -d / 2, Math.PI); if (S.includes('e')) f(d, w / 2, 0, Math.PI / 2); if (S.includes('w')) f(d, -w / 2, 0, -Math.PI / 2);
  g.userData.top = top; g.userData.side = sm; return g;
}
// dải sông bám địa hình: pts [[x,z,rộng?]], hf(x,z)
export function river(api, pts, width, hf, { lift = .02, seg = 160, mat = null, cross = 6, opts = {} } = {}) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => v3(p[0], 0, p[1])), false, 'centripetal'); const P = [], I = [], U = [];
  const wd = t => { const f = t * (pts.length - 1), i = Math.min(Math.floor(f), pts.length - 2), k = f - i; return lerp(pts[i][2] ?? width, pts[i + 1][2] ?? width, k); };
  for (let i = 0; i <= seg; i++) { const t = i / seg, p = cv.getPoint(t), q = cv.getTangent(t); const nx = -q.z, nz = q.x, l = Math.hypot(nx, nz) || 1, W = wd(t); const yc = hf(p.x, p.z);
    for (let k = 0; k <= cross; k++) { const s = k / cross - .5; const x = p.x + nx / l * s * W, z = p.z + nz / l * s * W; P.push(x, Math.max(yc, 0 * hf(x, z)) + lift, z); U.push(k / cross, t); if (i < seg && k < cross) { const a = i * (cross + 1) + k, b = a + 1, c = a + cross + 1; I.push(a, b, c, b, c + 1, c); } } }
  const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
  const n = g.attributes.normal; if (n.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(I); g.computeVertexNormals(); }
  const m = new THREE.Mesh(g, mat || waterMat(api, { opacity: .94, foam: .25, ...opts })); m.userData.curve = cv; m.userData.width = wd; m.userData.noCast = true; return m;
}

// ---------- mây, hơi, mưa, tuyết ----------
let PUFF = null;
export function puffTex() {
  if (PUFF) return PUFF; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const r = rnd(5);
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 30, px = 64 + Math.cos(a) * q, py = 64 + Math.sin(a) * q * .8, R = 14 + r() * 18; const g = x.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  PUFF = new THREE.CanvasTexture(c); PUFF.colorSpace = THREE.SRGBColorSpace; return PUFF;
}
// đám mây mềm: nhiều lớp ảnh mờ, đáy sẫm – đỉnh sáng
export function cloud({ w = 2, h = .7, d = 1, n = 26, dark = 0, seed = 1, opacity = .92 } = {}) {
  const g = new THREE.Group(), r = rnd(seed + 3); const A = [];
  for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()); A.push([Math.cos(a) * q * w / 2, 0, Math.sin(a) * q * d / 2, q]); }
  A.sort((a, b) => a[2] - b[2]).forEach(([x, , z, q], i) => { const hh = (1 - q * q) * h * (.35 + r() * .65); const s = lerp(.75, .42, q) * Math.min(w, 2.4 * h + .6) * (.8 + r() * .5); const top = hh / h; const v = lerp(.72, 1, smooth(0, .55, top)) * (1 - dark * .55);
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: new THREE.Color(v, v * 1.005, v * 1.02), transparent: true, opacity, depthWrite: false, rotation: r() * 6.28, toneMapped: false })); m.position.set(x, hh, z); m.scale.setScalar(s); m.renderOrder = 5; g.add(m); });
  g.userData.setDark = k => g.children.forEach(m => { const t = m.userData.v ??= m.material.color.r; m.material.color.setRGB(t * (1 - k * .5), t * (1 - k * .47), t * (1 - k * .42)); });
  g.userData.setOpacity = k => g.children.forEach(m => (m.material.opacity = k * opacity)); return g;
}
// hạt rơi: mưa (vạch) hoặc tuyết (chấm)
export function precip(api, { w = 4, d = 3, h = 3, n = 260, kind = 'rain', floor = null, speed = null, color = null, parent = null, slant = .06 } = {}) {
  const r = rnd(9); const len = kind === 'rain' ? .22 : 0; const sp = speed ?? (kind === 'rain' ? 4.2 : .55); const pos = Array.from({ length: n }, () => [(r() - .5) * w, r() * h, (r() - .5) * d, r() * 6]);
  let o; const g = new THREE.BufferGeometry();
  if (kind === 'rain') { g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); o = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: color ?? 0x4f8fd0, transparent: true, opacity: .75, depthWrite: false })); }
  else { g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); o = new THREE.Points(g, new THREE.PointsMaterial({ color: color ?? 0xffffff, map: puffTex(), size: .13, transparent: true, depthWrite: false })); }
  o.frustumCulled = false; let rate = 1; const A = g.attributes.position; if (parent) parent.add(o);
  const upd = (dt, t) => { if (!o.visible) return; for (let i = 0; i < n; i++) { const p = pos[i]; p[1] -= dt * sp * (.8 + .4 * (p[3] / 6)); const f = floor ? floor(p[0], p[2]) : 0; if (p[1] < f) p[1] = h * (.9 + .1 * r()) ; const on = i / n < rate; const y = on ? p[1] : -1e4;
      if (len) { A.setXYZ(i * 2, p[0], y + len, p[2]); A.setXYZ(i * 2 + 1, p[0] - slant, y, p[2]); } else A.setXYZ(i, p[0] + Math.sin(t * .8 + p[3]) * .12, y, p[2]); } A.needsUpdate = true; };
  api.onTick(upd); upd(0, 0); o.userData.rate = k => (rate = k); return o;
}
// hơi nước / khói bốc lên mềm
export function vapor(api, { w = 3, d = 2, h = 2.4, n = 40, size = .35, color = 0xffffff, opacity = .35, speed = .28, drift = [0, 0], spread = 1.2, parent = null, base = null } = {}) {
  const g = new THREE.Group(); const r = rnd(12); const L = []; let k = 1;
  for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color, transparent: true, opacity: 0, depthWrite: false, rotation: r() * 6 })); m.renderOrder = 4; const e = { m, x: (r() - .5) * w, z: (r() - .5) * d, t: r(), q: r() }; e.y0 = base ? base(e.x, e.z) : 0; g.add(m); L.push(e); }
  api.onTick(dt => { if (!g.visible) return; L.forEach((e, i) => { e.t += dt * speed * (.7 + .6 * e.q); if (e.t > 1) e.t -= 1; const t = e.t; e.m.visible = i / n < k; e.m.position.set(e.x * (1 + t * (spread - 1)) + drift[0] * t + Math.sin(t * 5 + i) * .06, e.y0 + t * h, e.z * (1 + t * (spread - 1)) + drift[1] * t); e.m.scale.setScalar(size * (.5 + t * 1.2)); e.m.material.opacity = opacity * Math.sin(Math.PI * Math.min(1, t * 1.02)) ; }); });
  if (parent) parent.add(g); g.userData.rate = v => (k = v); return g;
}

// ---------- mũi tên khối, dải mũi tên chuyển động ----------
export function arrow3(from, to, color = 0xff6a3d, { r = .05, head = .22, hr = 2.6, emissive = .25, opacity = 1 } = {}) {
  const g = new THREE.Group(); const dir = to.clone().sub(from), L = dir.length(); const H = Math.min(head, L * .55);
  const m = new THREE.MeshStandardMaterial({ color, roughness: .45, emissive: color, emissiveIntensity: emissive, transparent: opacity < 1, opacity });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L - H, 16), m); s.position.y = (L - H) / 2; const c = new THREE.Mesh(new THREE.ConeGeometry(r * hr, H, 24), m); c.position.y = L - H / 2; g.add(s, c);
  g.position.copy(from); g.quaternion.setFromUnitVectors(v3(0, 1, 0), dir.normalize()); g.userData.mat = m; g.userData.noShadow = true;
  g.setDirection = d => g.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); g.setLength = l => { g.scale.y = Math.max(.001, l / L); g.visible = l > .01; }; g.setColor = k => { m.color.set(k); m.emissive.set(k); }; return g;
}
let CHEV = null;
function chev() { if (CHEV) return CHEV; const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.clearRect(0, 0, 128, 64); x.fillStyle = 'rgba(255,255,255,.34)'; x.fillRect(0, 10, 128, 44); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(34, 2); x.lineTo(70, 2); x.lineTo(104, 32); x.lineTo(70, 62); x.lineTo(34, 62); x.lineTo(68, 32); x.closePath(); x.fill(); CHEV = new THREE.CanvasTexture(c); CHEV.wrapS = THREE.RepeatWrapping; CHEV.anisotropy = 8; return CHEV; }
// up: 'sphere' (bám mặt cầu tâm gốc) | 'cam' (ống tròn) | Vector3
export function ribbon(api, curve, { color = 0xff6a3d, width = .1, speed = .6, opacity = .95, up = v3(0, 1, 0), seg = 0, rep = 0, parent = null, taper = true } = {}) {
  const n = seg || Math.max(48, Math.round(curve.getLength() / width * 1.5)); const P = [], U = [], I = []; const L = curve.getLength(); const R = rep || Math.max(1, Math.round(L / (width * 2.4)));
  for (let i = 0; i <= n; i++) { const t = i / n, p = curve.getPointAt(t), q = curve.getTangentAt(t); const N = up === 'sphere' ? p.clone().normalize() : up; const s = q.clone().cross(N).normalize().multiplyScalar(width / 2 * (taper ? Math.min(1, .35 + 5 * t, .35 + 5 * (1 - t)) : 1)); P.push(p.x - s.x, p.y - s.y, p.z - s.z, p.x + s.x, p.y + s.y, p.z + s.z); U.push(t * R, 1, t * R, 0); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
  const map = chev().clone(); map.needsUpdate = true; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); m.renderOrder = 3; m.userData.curve = curve; m.userData.noShadow = true;
  api.onTick(dt => { if (m.visible) map.offset.x = (map.offset.x - dt * speed) % 1; }); if (parent) parent.add(m); m.userData.speed = v => (speed = v); return m;
}

// ---------- cây cối (gộp hình, màu theo đỉnh) ----------
const paint = (g, f) => { const p = g.attributes.position, C = new Float32Array(p.count * 3), c = new THREE.Color(); g.computeBoundingBox(); const b = g.boundingBox; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - b.min.y) / (b.max.y - b.min.y || 1); c.setRGB(...f(t, p.getX(i), p.getY(i), p.getZ(i)), THREE.SRGBColorSpace); C.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const blob = (r, x, y, z, sy, a, b, seed) => { let g = new THREE.IcosahedronGeometry(r, 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const k = .82 + .36 * fbm(X / r * 1.7 + seed, Y / r * 1.7 + Z / r * 1.3 + seed * 2, 2); p.setXYZ(i, X * k + x, Y * k * sy + y, Z * k + z); } g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const q = v3(p.getX(i) - x, (p.getY(i) - y) / sy, p.getZ(i) - z).normalize().lerp(v3(n.getX(i), n.getY(i), n.getZ(i)), .35).normalize(); n.setXYZ(i, q.x, q.y, q.z); } return paint(g, t => mixC(a, b, smooth(.05, .95, t))); };
const trunk = (r, h, c = [.40, .28, .18], lean = 0) => { const g = new THREE.CylinderGeometry(r * .62, r, h, 7); g.translate(0, h / 2, 0); if (lean) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + lean * (p.getY(i) / h) ** 2); g.computeVertexNormals(); } return paint(g, t => mixC(c, [c[0] * 1.25, c[1] * 1.25, c[2] * 1.2], t)); };
const cone = (r, h, y, a, b, j = 0) => { const g = new THREE.ConeGeometry(r, h, 9, 1); g.rotateY(j); g.translate(0, y + h / 2, 0); return paint(g, t => mixC(a, b, t)); };
const KINDS = {
  broad: () => [trunk(.05, .5), blob(.3, 0, .74, 0, .92, [.13, .33, .13], [.45, .60, .30], 1), blob(.2, .2, .62, .06, .85, [.13, .29, .13], [.38, .54, .27], 2), blob(.19, -.18, .64, -.08, .85, [.13, .29, .13], [.38, .54, .27], 3), blob(.17, .02, .6, .2, .8, [.13, .29, .13], [.36, .52, .26], 4)],
  jungle: () => [trunk(.045, .72, [.46, .37, .27]), blob(.3, 0, .9, 0, .58, [.06, .25, .10], [.20, .52, .19], 5), blob(.22, .22, .8, .04, .5, [.05, .23, .09], [.17, .47, .17], 6), blob(.2, -.2, .82, .08, .5, [.05, .23, .09], [.17, .47, .17], 7), blob(.18, .02, .76, -.21, .5, [.05, .23, .09], [.16, .45, .16], 8)],
  conifer: () => [trunk(.04, .3, [.34, .23, .15]), cone(.27, .42, .18, [.07, .22, .17], [.16, .38, .26]), cone(.215, .38, .4, [.08, .24, .18], [.18, .41, .28], .4), cone(.155, .33, .62, [.09, .27, .20], [.22, .46, .31], .8), cone(.09, .24, .82, [.11, .30, .22], [.27, .52, .35], 1.2)],
  snowfir: () => [trunk(.04, .3, [.34, .23, .15]), cone(.27, .42, .18, [.10, .25, .21], [.78, .86, .9]), cone(.215, .38, .4, [.12, .28, .22], [.85, .91, .95], .4), cone(.15, .36, .64, [.14, .3, .24], [.95, .97, 1], .8)],
  palm: () => { const L = [trunk(.035, .86, [.50, .39, .27], .12)]; for (let i = 0; i < 9; i++) { const g = new THREE.PlaneGeometry(.52, .11, 6, 1); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k) + .26; const w = Math.sin(Math.PI * clamp(x / .52 * .92 + .08)); p.setXYZ(k, x, .10 * Math.sin(x * 4.2) - x * x * 1.25 + Math.abs(p.getY(k)) * -.3, p.getY(k) * w * 1.5); } g.rotateY(i * .698 + .2 * (i % 2)); g.translate(.12, .86, 0); g.computeVertexNormals(); L.push(paint(g, t => mixC([.14, .36, .12], [.46, .68, .25], t))); } L.push(blob(.05, .12, .83, 0, 1, [.42, .29, .12], [.6, .42, .18], 3)); return L; },
  acacia: () => [trunk(.04, .62, [.45, .34, .23], .08), blob(.36, .08, .74, 0, .26, [.30, .37, .13], [.62, .66, .28], 9), blob(.22, .32, .68, .08, .25, [.28, .35, .12], [.57, .62, .26], 10), blob(.2, -.18, .7, -.06, .25, [.28, .35, .12], [.57, .62, .26], 11)],
  shrub: () => [blob(.16, 0, .11, 0, .75, [.24, .36, .14], [.53, .63, .28], 12), blob(.11, .14, .08, .05, .7, [.22, .34, .13], [.48, .58, .25], 13)],
  dry: () => [blob(.13, 0, .08, 0, .6, [.45, .41, .22], [.74, .68, .40], 14)],
  autumn: () => [trunk(.05, .5), blob(.3, 0, .74, 0, .92, [.55, .27, .09], [.93, .62, .18], 1), blob(.2, .2, .62, .06, .85, [.50, .22, .08], [.86, .48, .15], 2), blob(.19, -.18, .64, -.08, .85, [.52, .3, .08], [.92, .68, .2], 3)],
  cactus: () => { const c = (r, h, x, y, z) => { const g = new THREE.CapsuleGeometry(r, h, 4, 10); g.translate(x, y, z); return paint(g, t => mixC([.20, .38, .19], [.42, .60, .31], t)); }; return [c(.07, .5, 0, .3, 0), c(.045, .2, .19, .44, 0), c(.045, .16, -.18, .36, 0), c(.04, .1, .11, .33, 0), c(.04, .1, -.1, .27, 0)]; },
  grass: () => { const L = []; for (let i = 0; i < 9; i++) { const g = new THREE.ConeGeometry(.014, .2 + .1 * hsh(i, 3), 3); g.translate(0, .1, 0); g.rotateZ((hsh(i, 1) - .5) * .9); g.rotateY(i * 2.4); g.translate((hsh(i, 5) - .5) * .12, 0, (hsh(i, 7) - .5) * .12); L.push(paint(g, t => mixC([.36, .45, .16], [.74, .74, .34], t))); } return L; },
  rice: () => { const L = []; for (let i = 0; i < 7; i++) { const g = new THREE.ConeGeometry(.012, .2, 3); g.translate(0, .1, 0); g.rotateZ((hsh(i, 1) - .5) * .7); g.rotateY(i * 2.4); L.push(paint(g, t => mixC([.28, .52, .16], [.62, .78, .26], t))); } return L; },
  stump: () => { const g = new THREE.CylinderGeometry(.06, .075, .1, 9); g.translate(0, .05, 0); return [paint(g, t => t > .9 ? [.82, .66, .45] : [.42, .3, .2])]; },
  rock: () => { const g = new THREE.IcosahedronGeometry(.14, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .7 + .6 * noise(p.getX(i) * 9 + 4, p.getY(i) * 9 + p.getZ(i) * 7); p.setXYZ(i, p.getX(i) * k * 1.2, p.getY(i) * k * .75 + .06, p.getZ(i) * k); } g.computeVertexNormals(); return [paint(g, t => mixC([.38, .36, .34], [.66, .64, .60], t))]; },
};
const PG = {}; let PMAT = null;
export function plantGeo(kind) { return (PG[kind] ??= (() => { const L = KINDS[kind]().map(g => (g.index ? g.toNonIndexed() : g)); const m = mergeGeometries(L); return m; })()); }
export function plantMat() { return (PMAT ??= (() => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: THREE.DoubleSide }); m.envMapIntensity = .55; return m; })()); }
// list: [{x,y,z,s,r}]
export function plant(kind, list, { vary = .14, seed = 2 } = {}) {
  const m = new THREE.InstancedMesh(plantGeo(kind), plantMat(), Math.max(1, list.length)); m.count = list.length; const o = new THREE.Object3D(), r = rnd(seed), c = new THREE.Color();
  list.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.r ?? r() * 6.28, 0); const s = p.s ?? 1; o.scale.set(s, s * (.92 + r() * .16), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const k = 1 - vary + r() * vary * 2; m.setColorAt(i, c.setRGB(k * (.97 + r() * .06), k, k * (.95 + r() * .06))); });
  m.computeBoundingSphere?.(); m.userData.list = list; m.castShadow = m.receiveShadow = true;
  // ẩn/hiện dần theo tỉ lệ 0..1
  m.userData.keep = k => { m.count = Math.round(list.length * clamp(k)); }; return m;
}
// rải điểm trong vùng, tránh trùng nhau
export function scatter(n, { x0 = -1, x1 = 1, z0 = -1, z1 = 1, h = () => 0, ok = () => true, gap = .18, s = [.8, 1.2], seed = 1, sink = .02 } = {}) {
  const r = rnd(seed), L = [], cell = new Map(), key = (x, z) => Math.floor(x / gap) + '_' + Math.floor(z / gap);
  for (let t = 0; t < n * 14 && L.length < n; t++) { const x = lerp(x0, x1, r()), z = lerp(z0, z1, r()); if (!ok(x, z)) continue; let bad = false; const ix = Math.floor(x / gap), iz = Math.floor(z / gap); for (let a = -1; a < 2 && !bad; a++) for (let b = -1; b < 2 && !bad; b++) for (const q of cell.get(`${ix + a}_${iz + b}`) || []) if ((q.x - x) ** 2 + (q.z - z) ** 2 < gap * gap) { bad = true; break; } if (bad) continue; const p = { x, z, y: h(x, z) - sink, s: lerp(s[0], s[1], r()), r: r() * 6.28 }; const k = key(x, z); (cell.get(k) || cell.set(k, []).get(k)).push(p); L.push(p); }
  return L;
}
// biển báo mặt cắt: dấu ngoặc đo chiều cao
export function bracket(x, z, y0, y1, color = 0xffd166, t = .02, wing = .12, dir = -1) {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); const b = (w, h, X, Y) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), m); q.position.set(X, Y, 0); g.add(q); }; b(t, y1 - y0, 0, (y0 + y1) / 2); b(wing, t, dir * wing / 2, y0); b(wing, t, dir * wing / 2, y1); g.position.set(x, 0, z); g.userData.noShadow = true; return g;
}
