// 3D-12 · Bài 12 – Nước biển và đại dương: sóng, thuỷ triều, dòng biển
import { THREE, makeGlobe, geoCurve, latLonToVec3, starfield } from '../core.js?v=20261223g';
import { earthTexture, moonTexture } from '../earth.js?v=20261223g';
import { CURRENTS } from '../geo.js?v=20261223g';
import { v3, lerp, smooth, clamp, fbm, sky, sunlight, sunBall, ribbon, waterMat, surf, terrain, cloud, plant, scatter } from '../gfx.js?v=20261223g';
import { boat } from '../kit.js?v=20261223g';

export default {
  id: '3D-12', code: 'DL10.B12', title: 'Sóng biển, thuỷ triều và dòng biển',
  objectives: [
    { c: 'DL10.05.07', t: 'Tính chất của nước biển và đại dương' },
    { c: 'DL10.05.08', t: 'Giải thích hiện tượng sóng biển và thuỷ triều' },
    { c: 'DL10.05.09', t: 'Chuyển động của các dòng biển' },
    { c: 'DL10.05.10', t: 'Vai trò của biển và đại dương' },
  ],
  sources: [
    { t: 'NOAA National Ocean Service – Tides and Water Levels', u: 'https://oceanservice.noaa.gov/education/tutorial_tides/' },
    { t: 'NOAA – What are spring and neap tides?', u: 'https://oceanservice.noaa.gov/facts/springtide.html' },
    { t: 'NOAA Ocean Explorer – Ocean currents', u: 'https://oceanexplorer.noaa.gov/facts/currents.html' },
    { t: 'SGK Địa lí 10 – KNTT, Bài 12 (Hình 12.1 – 12.5)', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Độ phồng của nước do thuỷ triều được phóng đại rất nhiều lần để quan sát. Đường đi của dòng biển đã được giản lược.',
  view: { pos: [0, 5, 12], target: [0, 0, 0] },
  steps: [
    { title: 'Sóng biển', html: '<p><b>Sóng biển</b> là hình thức dao động của nước biển theo chiều thẳng đứng. Nguyên nhân chủ yếu là <b>gió</b>: gió càng mạnh, sóng càng lớn.</p><p>Quan sát quả phao: các phân tử nước chủ yếu <b>chuyển động theo vòng tròn tại chỗ</b>, chỉ có hình dạng sóng truyền đi.</p><p>Động đất, núi lửa dưới đáy biển có thể gây <b>sóng thần</b> rất nguy hiểm.</p>',
      enter: a => { a.state.show('wave'); a.fly([-2.4, 4.6, 13.2], [0, -.3, 0]); } },
    { title: 'Thuỷ triều', html: '<p><b>Thuỷ triều</b> là hiện tượng dao động thường xuyên, có chu kì của nước biển, chủ yếu do <b>sức hút của Mặt Trăng và Mặt Trời</b> cùng với lực li tâm khi Trái Đất tự quay.</p><p>Nước phồng lên ở phía hướng về Mặt Trăng và ở phía đối diện → hầu hết các nơi có hai lần triều lên, hai lần triều xuống mỗi ngày.</p>',
      enter: a => { a.state.show('tide'); a.fly([-1.2, 7, 12.6], [-1.2, 0, 0]); } },
    { title: 'Triều cường và triều kém', html: '<ul><li><b>Triều cường</b> (triều lớn nhất): Mặt Trời, Mặt Trăng, Trái Đất <b>thẳng hàng</b> – ngày không trăng (mùng 1 âm lịch) và trăng tròn (ngày 15 âm lịch).</li><li><b>Triều kém</b> (triều nhỏ nhất): Mặt Trời và Mặt Trăng ở vị trí <b>vuông góc</b> so với Trái Đất – ngày trăng thượng huyền, hạ huyền (khoảng mùng 8, 23 âm lịch).</li></ul><div class="tip">Kéo thanh “Ngày âm lịch”.</div>',
      enter: a => { a.state.show('tide'); a.fly([-1.6, 14.6, 1.6], [-1.6, 0, 0]); } },
    { title: 'Dòng biển', html: '<p><b>Dòng biển</b> là sự chuyển động của nước biển thành dòng, như những “dòng sông” trong đại dương. Nguyên nhân chủ yếu: các <b>gió thường xuyên</b> (Mậu dịch, Tây ôn đới).</p><ul><li><b>Dòng biển nóng</b> (đỏ): thường từ vùng vĩ độ thấp chảy về vĩ độ cao, ở bờ đông các lục địa (vùng nhiệt đới).</li><li><b>Dòng biển lạnh</b> (xanh): từ vĩ độ cao chảy về vĩ độ thấp, ở bờ tây các lục địa (vùng nhiệt đới).</li></ul>',
      enter: a => { a.state.show('curr'); a.fly([0, 2, 6.5], [0, 0, 0]); } },
  ],
  tasks: [
    { id: 'storm', text: 'Tăng <b>sức gió</b> lên mức lớn nhất và quan sát độ cao sóng.' },
    { id: 'spring', text: 'Kéo đến ngày âm lịch có <b>triều cường</b>.' },
    { id: 'neap', text: 'Kéo đến ngày âm lịch có <b>triều kém</b>.' },
    { id: 'cold', text: 'Bấm vào một <b>dòng biển lạnh</b> chảy dọc bờ tây Nam Mỹ.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    const stars = starfield(scene), dome = sky(api, { sun: [6, 7, -9] }); const L = sunlight(api, { pos: [5, 10, 8], power: 2.5 });
    const [tex, moonT] = await Promise.all([earthTexture({ mode: 'natural' }), moonTexture()]);
    const groups = { wave: new THREE.Group(), tide: new THREE.Group(), curr: new THREE.Group() };
    Object.values(groups).forEach(g => scene.add(g));

    // ===== sóng: khối nước cắt đứng, thấy quỹ đạo tròn của phân tử nước nhỏ dần theo độ sâu =====
    {
      const g = groups.wave, W = 14, D = 6, NX = 170, NZ = 40, B = -2.7; state.wind = .5; let T = 0;
      const amp = () => .07 + state.wind * .62, K = 1.15, om = 1.5;
      const eta = (x, z) => { const A = amp(), q = K * x - om * T, s = Math.sin(q); return A * (s + .22 * A * Math.cos(2 * q) * -1.6) + A * .2 * Math.sin(K * 2.1 * x + z * 1.3 - om * 1.5 * T) + A * .13 * Math.sin(z * 2.2 + x * .7 - T * 1.1); };
      const geo = new THREE.PlaneGeometry(W, D, NX, NZ).rotateX(-Math.PI / 2), P = geo.attributes.position, C = new Float32Array(P.count * 3).fill(1); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
      const wm = waterMat(api, { color: 0x2f8fd0, deep: 0x145a96, opacity: .94, scale: 1.6, ripple: 1.1 }); wm.vertexColors = true; g.add(new THREE.Mesh(geo, wm));
      const sm = new THREE.MeshStandardMaterial({ color: 0x2f86c4, transparent: true, opacity: .55, roughness: .25, side: THREE.DoubleSide, depthWrite: false });
      const wall = (n, f) => { const p = new Float32Array((n + 1) * 6), I = []; for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const q = new THREE.BufferGeometry(); q.setIndex(I); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Mesh(q, sm); m.userData.noCast = true; m.frustumCulled = false; g.add(m); return () => { for (let i = 0; i <= n; i++) { const [x, z] = f(i / n); p.set([x, eta(x, z), z, x, B, z], i * 6); } q.attributes.position.needsUpdate = true; }; };
      const walls = [wall(NX, t => [lerp(-W / 2, W / 2, t), D / 2]), wall(NZ, t => [-W / 2, lerp(-D / 2, D / 2, t)]), wall(NZ, t => [W / 2, lerp(-D / 2, D / 2, t)])]; sm.normalMap = null; walls.forEach(f => f()); g.children.slice(1).forEach(m => m.geometry.computeVertexNormals());
      const bed = terrain({ w: W, d: D, nx: 90, nz: 40, h: (x, z) => B + .32 * fbm(x * .7, z * .7), kind: 'soil', scale: 2, amp: .3, color: () => [.85, .75, .54], layers: [{ c: 0xb99560, kind: 'rock', scale: 1.2, y: () => B - .45 }] }); g.add(bed);
      // quỹ đạo phân tử nước ở mặt cắt trước
      const col = [-4.6, 0, 4.6], dep = [0, .62, 1.22, 1.75], rings = [], Z = D / 2 + .04; col.forEach(x => dep.forEach((d, i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .022, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, toneMapped: false })), b = new THREE.Mesh(new THREE.SphereGeometry(.085, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false })); g.add(r, b); rings.push({ r, b, x, d, k: Math.exp(-K * d) }); }));
      const buoy = new THREE.Group(); { const M = (c, r = .5) => new THREE.MeshStandardMaterial({ color: c, roughness: r }); const a = new THREE.Mesh(new THREE.SphereGeometry(.3, 32, 20), M(0xe8442f)), w = new THREE.Mesh(new THREE.CylinderGeometry(.302, .302, .1, 32), M(0xffffff)), c = new THREE.Mesh(new THREE.CylinderGeometry(.05, .16, .5, 20), M(0xe8442f)), l = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe36a })); c.position.y = .45; l.position.y = .74; buoy.add(a, w, c, l); } g.add(buoy);
      const bt = boat({ color: 0x2f7fd0 }); bt.scale.setScalar(1.5); g.add(bt);
      const wind = [-2, -.4, 1.2].map((z, i) => ribbon(api, new THREE.CatmullRomCurve3([v3(-6.6, 2 + i * .22, z), v3(-3.6, 2.2 + i * .22, z), v3(-.4, 2 + i * .22, z)]), { color: 0xffffff, width: .34, speed: .8, up: v3(0, 0, 1), opacity: .9, parent: g })); const wdir = ribbon(api, new THREE.CatmullRomCurve3([v3(2.2, 1.7, -2), v3(4, 1.75, -2), v3(6.2, 1.7, -2)]), { color: 0x2f7fd8, width: .36, speed: .6, up: v3(0, 0, 1), parent: g });
      const storm = [[-3.5, 5, -3, 4.6], [1.6, 5.3, -3.6, 5], [6, 4.9, -3, 4]].map(([x, y, z, w], i) => { const c = cloud({ w, h: 1.3, d: 2, n: 26, seed: i + 3 }); c.position.set(x, y, z); g.add(c); return c; });
      api.label('Gió', { cls: 'big', pos: v3(-5.6, 3.1, 0), parent: g }); api.label('Phân tử nước chuyển động vòng tròn tại chỗ', { cls: 'sm', pos: v3(1.9, -2.15, Z + .1), from: v3(.4, -1.05, Z), parent: g }); api.label('Hướng truyền sóng ➜', { cls: 'sm cold', pos: v3(4.3, 2.2, -2), parent: g });
      api.onTick(dt => {
        if (state.cur !== 'wave') return; T += dt; const A = amp();
        for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = eta(x, z); P.setY(i, y); const f = smooth(.72, 1.05, y / A) * smooth(.35, .8, state.wind) * (.4 + .9 * fbm(x * 3 - T, z * 3, 2)); C[i * 3] = 1 + f * 2.4; C[i * 3 + 1] = 1 + f * 1.1; C[i * 3 + 2] = 1 + f * .5; }
        P.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); walls.forEach(f => f());
        rings.forEach(o => { const R = Math.max(.02, A * o.k); o.r.scale.setScalar(R); o.r.position.set(o.x, -o.d, Z); const q = K * o.x - om * T; o.b.position.set(o.x - R * Math.cos(q) * -1 * -1, -o.d + R * Math.sin(q), Z + .03); });
        const bx = -1.7, q = K * bx - om * T; buoy.position.set(bx - A * Math.cos(q), eta(bx, .8) + .08, .8); buoy.rotation.z = -Math.cos(q) * A * .7; const cx = 2.7; bt.position.set(cx - A * .7 * Math.cos(K * cx - om * T), eta(cx, -.4) - .06, -.4); bt.rotation.z = Math.atan((eta(cx + .4, -.4) - eta(cx - .4, -.4)) / .8);
        wind.forEach(w => { w.userData.speed(.4 + state.wind * 2.2); w.material.opacity = .45 + state.wind * .5; }); storm.forEach(c => c.userData.setDark(smooth(.55, 1, state.wind) * 1.1)); const s = smooth(.55, 1, state.wind); if (Math.abs((state.sk ?? -1) - s) > .02) { state.sk = s; const m = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), s); dome.userData.set(m(0x3f8fd8, 0x4b5c6e), m(0x9ccdf0, 0x8795a2), m(0xdceef8, 0xb9c3ca)); L.sun.intensity = 2.5 - s * 1.2; }
        api.readout(`<b>Sức gió</b>: ${state.wind < .3 ? 'nhẹ' : state.wind < .7 ? 'vừa' : 'rất mạnh (bão)'}<br>Độ cao sóng (minh hoạ): <b>${(A * 2 * 4).toFixed(1).replace('.', ',')} m</b>`);
      });
    }

    // ===== thuỷ triều =====
    {
      const g = groups.tide; g.userData.noShadow = true; const OR = 4.7, SX = -7.6;
      const earth = makeGlobe(api, { radius: 1.35, texture: tex, grid: false, halo: false }); g.add(earth);
      const bulge = new THREE.Mesh(new THREE.SphereGeometry(1.4, 96, 64), new THREE.MeshStandardMaterial({ color: 0x4db2ff, transparent: true, opacity: .42, roughness: .15, depthWrite: false })); g.add(bulge);
      const moon = new THREE.Mesh(new THREE.SphereGeometry(.42, 48, 32), new THREE.MeshStandardMaterial({ map: moonT, bumpMap: moonT, bumpScale: 2, roughness: 1 })); g.add(moon);
      const pts = Array.from({ length: 120 }, (_, i) => v3(Math.cos(i / 120 * 6.2832) * OR, 0, -Math.sin(i / 120 * 6.2832) * OR)); g.add(api.tube(pts, .012, 0x9fb6cc, { closed: true, opacity: .5, seg: 200 })); ribbon(api, new THREE.CatmullRomCurve3(pts, true), { color: 0xd5e4f2, width: .2, speed: .3, opacity: .5, taper: false, rep: 22, parent: g });
      const sun = sunBall(api, 1.05); sun.position.set(SX, 0, 0); g.add(sun); const sl = new THREE.DirectionalLight(0xfff3e0, 2.6); sl.position.set(-10, 0, 0); g.add(sl);
      api.label('Mặt Trời', { pos: v3(SX, 1.6, 0), parent: g }); api.label('Mặt Trăng', { cls: 'sm', pos: v3(0, .75, 0), parent: moon }); api.label('Trái Đất', { cls: 'sm', pos: v3(0, -1.75, 0), parent: g });
      const phaseL = api.label('', { cls: 'big', pos: v3(0, 2.5, 0), parent: g, prio: 5 });
      const pull = (n, c) => Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.028, 8, 6), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); g.add(m); return m; }); const lineM = pull(16, 0xcfe0f0), lineS = pull(26, 0xffd27a);
      const hi = [0, 1].map(() => api.label('Nước dâng', { cls: 'sm cold', pos: v3(), parent: g }));
      state.lunar = 1;
      // hình pha Mặt Trăng nhìn từ Trái Đất
      const phase = d => { const p = (d - 1) / 29.5, k = Math.cos(p * 6.2832), r = 20, wax = p < .5; const a = `M22 2A${r} ${r} 0 0 ${wax ? 1 : 0} 22 42`, b = `A${(r * Math.abs(k)).toFixed(1)} ${r} 0 0 ${(k > 0) === wax ? 0 : 1} 22 2`; return `<svg width="44" height="44" style="float:right;margin:0 0 4px 10px"><circle cx="22" cy="22" r="20" fill="#26323f"/><path d="${a}${b}Z" fill="#f4efdc"/></svg>`; };
      const upd = () => {
        const d = state.lunar; const ang = Math.PI + (d - 1) / 29.5 * Math.PI * 2; // ngày 1: Mặt Trăng nằm giữa Trái Đất và Mặt Trời; quay ngược chiều kim đồng hồ nhìn từ cực Bắc
        moon.position.set(Math.cos(ang) * OR, 0, -Math.sin(ang) * OR); moon.rotation.y = ang + Math.PI; const mdir = moon.position.clone().normalize();
        const align = Math.abs(Math.cos(2 * (ang - Math.PI))) * (Math.cos(2 * (ang - Math.PI)) > 0 ? 1 : 0), amp = .14 + .34 * align;
        bulge.quaternion.setFromUnitVectors(v3(1, 0, 0), mdir); bulge.scale.set(1 + amp, 1.01 - amp * .06, 1.01 - amp * .06); hi.forEach((l, i) => l.position.copy(mdir).multiplyScalar((i ? -1 : 1) * 1.4 * (1 + amp) + (i ? -.35 : .35)));
        lineM.forEach((m, i) => m.position.copy(moon.position).multiplyScalar(lerp(.42, .88, i / 15))); lineS.forEach((m, i) => m.position.set(lerp(SX + 1.3, -2.1, i / 25), 0, 0));
        const name = align > .8 ? 'TRIỀU CƯỜNG' : align < .2 ? 'TRIỀU KÉM' : 'Triều trung bình';
        api.setLabelText(phaseL, `Ngày ${d} âm lịch · ${name}`); const k = phaseL.element.classList; k.toggle('warm', align > .8); k.toggle('cold', align < .2);
        if (state.cur === 'tide') api.readout(`${phase(d)}<b>Ngày ${d} âm lịch</b><br>${d === 1 ? 'Không trăng' : d === 15 ? 'Trăng tròn' : d === 8 ? 'Trăng thượng huyền' : d === 23 ? 'Trăng hạ huyền' : d < 15 ? 'Trăng đang tròn dần' : 'Trăng đang khuyết dần'}<br>Mức triều: <b>${name}</b>`);
        if (state.cur === 'tide' && align > .95) api.done('spring'); if (state.cur === 'tide' && align < .1) api.done('neap');
      };
      state.tideUpd = upd;
      api.onTick(dt => { if (state.cur !== 'tide') return; earth.rotation.y += dt * .4; if (api.get('tideAuto') && dt) { state.lunarF = ((state.lunarF || 1) + dt * 1.2 - 1) % 29.5 + 1; const n = Math.min(29, Math.round(state.lunarF)); if (n !== state.lunar) { state.lunar = n; upd(); } } });
    }

    // ===== dòng biển =====
    {
      const g = groups.curr; const GR = 2; const globe = makeGlobe(api, { radius: GR, texture: tex, lines: [0, 23.45, -23.45] }); g.add(globe); const gc = { center: new THREE.Vector3(), radius: GR };
      CURRENTS.forEach(c => {
        const cv = geoCurve(c.pts, GR * 1.01); const col = c.warm ? 0xff5a3c : 0x4db4ff; const tube = ribbon(api, cv, { up: 'sphere', color: col, width: .13, speed: .55, parent: globe });
        const info = { title: c.name, html: `${c.warm ? '<b>Dòng biển nóng</b>: làm tăng nhiệt độ, độ ẩm, gây mưa cho vùng ven bờ nó chảy qua.' : '<b>Dòng biển lạnh</b>: làm giảm nhiệt độ, không khí ven bờ khô, ít mưa; thường hình thành hoang mạc ven biển (VD: A-ta-ca-ma, Na-míp).'}`, id: c.name, onPick: () => { if (c.name.includes('Pê-ru')) api.done('cold'); } };
        api.hotspot(tube, info); const mid = c.pts[Math.floor(c.pts.length / 2)];
        api.label(c.name.replace('Dòng biển ', ''), { cls: 'sm ' + (c.warm ? 'warm' : 'cold'), pos: latLonToVec3(mid[0], mid[1], GR * 1.06), parent: globe, globe: gc, onClick: info });
      });
      api.onTick(dt => { if (state.cur === 'curr' && api.get('cspin')) globe.rotation.y += dt * .06; });
    }

    state.show = n => {
      state.cur = n; for (const [k, g] of Object.entries(groups)) g.visible = k === n;
      stars.visible = n !== 'wave'; dome.visible = n === 'wave'; L.sun.visible = n !== 'tide'; L.hemi.intensity = n === 'tide' ? .1 : n === 'curr' ? .7 : .9; scene.environmentIntensity = n === 'tide' ? .08 : .42;
      cw.style.display = n === 'wave' ? '' : 'none'; ct.style.display = n === 'tide' ? '' : 'none'; cc.style.display = n === 'curr' ? '' : 'none';
      api.readout(null); if (n === 'tide') state.tideUpd();
      api.legend(n === 'curr' ? [{ c: '#ff5a3c', t: 'Dòng biển nóng' }, { c: '#4db4ff', t: 'Dòng biển lạnh' }] : null);
    };
    const base = api.controlsBox;
    const cw = document.createElement('div'); base.append(cw); api.controlsBox = cw; api.heading('Gió');
    api.slider('wind', 'Sức gió', { min: 0, max: 1, step: .01, value: .4, format: v => v < .3 ? 'nhẹ' : v < .7 ? 'vừa' : 'rất mạnh' }, v => { state.wind = v; if (v > .97) api.done('storm'); });
    const ct = document.createElement('div'); base.append(ct); api.controlsBox = ct; api.heading('Mặt Trăng');
    api.slider('lunar', 'Ngày âm lịch', { min: 1, max: 29, step: 1, value: 1, format: v => `ngày ${v}` }, v => { state.lunar = v; state.lunarF = v; if (state.ready) api.set('tideAuto', false); state.tideUpd?.(); });
    api.toggle('tideAuto', 'Tự chạy', false, () => {});
    const cc = document.createElement('div'); base.append(cc); api.controlsBox = cc; api.heading('Tuỳ chọn');
    api.toggle('cspin', 'Xoay quả địa cầu', true, () => {});
    api.controlsBox = base; state.ready = true;
  },
};
