// 3D-17 · Bài 17 – Vỏ địa lí, quy luật thống nhất và hoàn chỉnh
import { THREE } from '../core.js?v=20261223f';
import { v3, rnd, fbm, noise, lerp, smooth, clamp, mixC, terrain, surf, plant, scatter, sky, sunlight, sunBall, cloud, precip, waterMat, river, arrow3, bracket, ribbon } from '../gfx.js?v=20261223f';
import { house, cow } from '../kit.js?v=20261223f';

// Khối cắt sơ đồ (không đúng tỉ lệ): biển bên trái, đồi núi có rừng bên phải
const W = 12, D = 6;
const ground = (x, z) => x < -1.5 ? -1.6 + .2 * Math.sin(z) : .15 + 1.9 * Math.exp(-(((x - 3.2) ** 2) / 4 + ((z + .4) ** 2) / 5)) + .3 * THREE.MathUtils.smoothstep(x, -1.5, 0) - .3;

export default {
  id: '3D-17', code: 'DL10.B17', title: 'Vỏ địa lí, quy luật thống nhất và hoàn chỉnh',
  objectives: [
    { c: 'DL10.07.01', t: 'Khái niệm vỏ địa lí; phân biệt vỏ địa lí và vỏ Trái Đất' },
    { c: 'DL10.07.02', t: 'Khái niệm, biểu hiện, ý nghĩa của quy luật thống nhất và hoàn chỉnh' },
    { c: 'DL10.07.04', t: 'Giải thích hiện tượng tự nhiên bằng quy luật địa lí' },
  ],
  sources: [
    { t: 'SGK Địa lí 10 – Kết nối tri thức, Bài 17', u: 'https://hanhtrangso.nxbgd.vn/' },
    { t: 'NASA Earth Observatory – Deforestation and the water cycle', u: 'https://earthobservatory.nasa.gov/features/Deforestation' },
    { t: 'FAO – Forests and Water', u: 'https://www.fao.org/forestry/water/en/' },
  ],
  view: { pos: [-9, 7, 13], target: [0, .8, 0] },
  steps: [
    { title: 'Vỏ địa lí là gì?', html: '<p><b>Vỏ địa lí</b> (lớp vỏ cảnh quan) là lớp vỏ của Trái Đất, ở đó các lớp vỏ bộ phận (<b>khí quyển, thạch quyển, thuỷ quyển, thổ nhưỡng quyển, sinh quyển</b>) xâm nhập và tác động lẫn nhau.</p><div class="tip">Bấm vào tên từng quyển trên khối cắt.</div>',
      enter: a => { a.fly([-7.5, 5.4, 15.6], [.6, .3, 0]); a.state.forest(true); } },
    { title: 'Giới hạn của vỏ địa lí', html: '<ul><li><b>Giới hạn trên</b>: nơi tiếp giáp lớp ô-dôn (khoảng 25 km).</li><li><b>Giới hạn dưới</b>: ở đại dương tới đáy vực thẳm (khoảng 11 km); ở lục địa tới đáy lớp vỏ phong hoá.</li><li>Chiều dày khoảng <b>30 – 35 km</b>.</li></ul><p class="muted">Khối cắt là sơ đồ, độ cao các lớp không theo tỉ lệ.</p>',
      enter: a => { a.fly([4.4, 3.4, 16.8], [1.6, .3, 0]); a.state.brackets(true); } },
    { title: 'Vỏ địa lí khác vỏ Trái Đất', html: '<table style="width:100%;font-size:13px;border-collapse:collapse"><tr><th></th><th>Vỏ Trái Đất</th><th>Vỏ địa lí</th></tr>' +
        '<tr><td><b>Độ dày</b></td><td>5 km (đại dương) – 70 km (lục địa)</td><td>30 – 35 km</td></tr>' +
        '<tr><td><b>Thành phần</b></td><td>Chỉ gồm các tầng đá (trầm tích, granit, badan)</td><td>Gồm cả khí, nước, đất, sinh vật và đá</td></tr>' +
        '<tr><td><b>Giới hạn</b></td><td>Từ bề mặt đến mặt Mô-hô</td><td>Từ lớp ô-dôn đến đáy vực thẳm / đáy vỏ phong hoá</td></tr></table>',
      enter: a => { a.fly([4.4, 3.4, 16.8], [1.6, .3, 0]); a.state.brackets(true); } },
    { title: 'Quy luật thống nhất và hoàn chỉnh', html: '<p>Là quy luật về <b>mối quan hệ quy định lẫn nhau</b> giữa các thành phần và mỗi bộ phận lãnh thổ của vỏ địa lí.</p><p><b>Nguyên nhân</b>: các thành phần cùng chịu tác động của nội lực, ngoại lực và luôn trao đổi vật chất, năng lượng với nhau.</p><p><b>Biểu hiện</b>: một thành phần thay đổi sẽ kéo theo sự thay đổi của các thành phần còn lại.</p>',
      enter: a => { a.fly([-7.5, 5.4, 15.6], [.6, .3, 0]); } },
    { title: 'Thử nghiệm: chặt phá rừng đầu nguồn', html: '<p>Bật <b>Chặt phá rừng</b> và quan sát chuỗi thay đổi:</p><ol><li><b>Sinh vật</b>: mất rừng, động vật mất nơi sống.</li><li><b>Đất</b>: mưa rơi thẳng xuống, đất bị xói mòn, bạc màu.</li><li><b>Nước</b>: nước chảy tràn nhanh → lũ lên nhanh, nước sông đục; mùa khô sông cạn.</li><li><b>Khí hậu</b>: độ ẩm giảm, biên độ nhiệt tăng.</li></ol>',
      enter: a => { a.fly([-1.6, 5.2, 12.4], [1.9, .9, 0]); } },
    { title: 'Ý nghĩa thực tiễn', html: '<p>Trước khi khai thác, sử dụng bất kì thành phần nào của tự nhiên cần <b>nghiên cứu kĩ, toàn diện</b> tất cả các thành phần để dự báo trước tác động.</p><p><b>Liên hệ</b>: phá rừng đầu nguồn ở miền núi phía Bắc làm tăng lũ quét, sạt lở; trồng rừng ngập mặn ven biển giúp chắn sóng, giữ đất, tăng nguồn lợi thuỷ sản.</p>',
      enter: a => { a.fly([-7.5, 5.4, 15.6], [.6, .3, 0]); } },
  ],
  tasks: [
    { id: 'q4', text: 'Bấm vào tên <b>4 quyển</b> khác nhau trên khối cắt.' },
    { id: 'top', text: 'Bấm vào <b>giới hạn trên</b> của vỏ địa lí.' },
    { id: 'cmp', text: 'Bấm vào thước <b>Vỏ Trái Đất</b> để so sánh với vỏ địa lí.' },
    { id: 'cut', text: 'Bật <b>Chặt phá rừng</b> và theo dõi chuỗi thay đổi.' },
  ],

  async setup(api) {
    const { scene, state } = api; const W = 12, D = 5, F = D / 2;
    const dome = sky(api, { sun: [-8, 9, -9] }); sunlight(api, { pos: [-5, 11, 9], power: 2.6 });
    // sông: từ núi bên phải chảy ra biển bên trái
    const RP = [[5.6, -.7, .1], [4.3, -.2, .16], [3.2, .6, .2], [2.1, .5, .24], [1.1, 1.1, .28], [0, .8, .34], [-1.2, 1.1, .5]]; const rc = new THREE.CatmullRomCurve3(RP.map(p => v3(p[0], 0, p[1]))), RS = rc.getSpacedPoints(90);
    const rd = (x, z) => { let m = 9; for (const p of RS) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < m * m) m = Math.sqrt(q); } return m; };
    const raw = (x, z) => { const c = -1.3 + .25 * Math.sin(z * 1.3) + .3 * (fbm(z * .8, 2) - .5); if (x < c) { const s = smooth(c, c - 1.3, x); return .1 - .95 * s - .85 * smooth(-3.4, -4.8, x) * s + .15 * (fbm(x, z) - .5) * s; } return .1 + .12 * smooth(c, c + .6, x) + 2.7 * smooth(.6, 5.4, x) * (.25 + .95 * fbm(x * .6 + 2, z * .6 + 1, 5)); };
    const h = (x, z) => { const y = raw(x, z); if (x < -1.6) return y; const d = rd(x, z); const bed = Math.min(y, .02 + .46 * smooth(-.5, 5.6, x) * 2.1); return lerp(bed - .1, y, smooth(.16, .85, d)); };
    let er = 0; const land = terrain({ w: W, d: D, nx: 190, nz: 80, h, scale: 1.7, amp: .32, color: (x, z, y, s) => { if (y < .03) return x < -1.2 ? mixC([.86, .78, .57], [.4, .42, .44], smooth(-.2, -1.6, y)) : [.6, .5, .36]; const gr = mixC(mixC([.36, .55, .25], [.27, .45, .2], fbm(x * 2, z * 2)), [.5, .47, .41], smooth(1.1, 2, s) + smooth(2.1, 2.7, y)); const gully = Math.abs(fbm(x * 2.4, z * 2.4) - .5) < .055 ? .75 : 1; return mixC(gr, [.62 * gully, .42 * gully, .25 * gully], er * smooth(.6, 1.6, x) * .92); },
      layers: [{ c: 0x55391f, kind: 'soil', scale: 3, y: (x, z, t) => t - (x > -1.2 ? .22 : .01) }, { c: 0xb98a55, kind: 'soil', scale: 1.8, amp: .5, y: (x, z, t) => t - (x > -1.2 ? .75 + .12 * fbm(x * 2, 5) : .26) }, { c: 0x9a9aa2, kind: 'rock', scale: .9, amp: .42, y: (x, z, t) => Math.min(t - .3, -1.9 - .9 * smooth(-2.4, .4, x) + .08 * Math.sin(x * 2)) - (x < -2.2 ? .0 : 0) }, { c: 0x5d6270, kind: 'rock', scale: .8, amp: .42, y: x => -3.05 - .55 * smooth(-2.4, .6, x) }, { c: 0xb4553a, kind: 'rock', scale: .7, amp: .35, y: () => -4.5 }] }); scene.add(land);
    // biển
    const wm = waterMat(api, { color: 0x3aa0dc, deep: 0x155a9c, opacity: .82, scale: 1.6 }), sea = new THREE.Mesh(new THREE.PlaneGeometry(5.2, D - .02).rotateX(-Math.PI / 2), wm); sea.position.set(-3.4, .02, 0); scene.add(sea);
    const sh = new THREE.Shape(); sh.moveTo(-6, .02); let hit = false; for (let i = 0; i <= 90; i++) { const x = lerp(-6, -.8, i / 90), y = h(x, F); if (y > .02) break; sh.lineTo(x, y); } const fm = new THREE.MeshStandardMaterial({ color: 0x2f86c4, transparent: true, opacity: .62, roughness: .3, depthWrite: false }); const face = new THREE.Mesh(new THREE.ShapeGeometry(sh), fm); face.position.z = F + .004; face.userData.noCast = true; scene.add(face); { const y = h(-6, 0), m = new THREE.Mesh(new THREE.PlaneGeometry(D, .02 - y), fm); m.rotation.y = -Math.PI / 2; m.position.set(-6.004, (.02 + y) / 2, 0); m.userData.noCast = true; scene.add(m); }
    const rm = waterMat(api, { color: 0x3f9fe0, deep: 0x1b6db0, opacity: .95, flow: [-.5, 0], scale: 1.4 }); const riv = river(api, RP, .3, h, { lift: .1, mat: rm }); scene.add(riv); const plume = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xb07a45, transparent: true, opacity: 0, depthWrite: false })); plume.scale.set(1.25, 1, .85); plume.position.set(-2, .035, 1.1); plume.userData.noShadow = true; scene.add(plume);
    // rừng, đồng cỏ, nhà
    const okF = (x, z) => h(x, z) > .3 && rd(x, z) > .32 && x > 1; const area = { x0: .9, x1: 5.9, z0: -F + .1, z1: F - .1, h, gap: .27 };
    const F1 = plant('jungle', scatter(230, { ...area, ok: okF, s: [.4, .58], seed: 4 })), F2 = plant('broad', scatter(170, { ...area, ok: okF, s: [.38, .54], seed: 9 })), stumps = plant('stump', scatter(110, { ...area, ok: okF, gap: .38, s: [.5, .75], seed: 6 })); scene.add(F1, F2, stumps);
    scene.add(plant('palm', scatter(12, { x0: -1.2, x1: .7, z0: -F + .2, z1: F - .2, h, ok: (x, z) => h(x, z) > .1 && rd(x, z) > .4, gap: .5, s: [.45, .6], seed: 3 })), plant('grass', scatter(260, { x0: -1, x1: 5.9, z0: -F + .05, z1: F - .05, h, ok: (x, z) => h(x, z) > .14 && rd(x, z) > .3, gap: .13, s: [.4, .7], seed: 8 })));
    [[.35, -1.5, .4], [-.3, -.75, -.3], [.55, -.6, 1.2]].forEach(([x, z, r]) => { const b = house(); b.scale.setScalar(.5); b.position.set(x, h(x, z) - .02, z); b.rotation.y = r; scene.add(b); });
    // khí quyển: mây, mưa, lớp ô-dôn
    const TOP = 4.6; const oz = new THREE.Mesh(new THREE.BoxGeometry(W, .28, D), new THREE.MeshStandardMaterial({ color: 0xb18cf0, transparent: true, opacity: .5, depthWrite: false })); oz.position.y = TOP + .14; oz.userData.noShadow = true; scene.add(oz); const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, TOP + .4, D)), new THREE.LineBasicMaterial({ color: 0x7fa8c8, transparent: true, opacity: .55 })); box.position.y = TOP / 2 - .2; scene.add(box);
    const cl = [[2.4, 3.65, -.5, 2.6], [4.5, 3.75, .3, 2.4], [3.4, 3.55, .9, 2.1], [-3.6, 3.5, -.8, 1.7]].map(([x, y, z, w], i) => { const c = cloud({ w, h: .6, d: 1.3, n: 20, seed: i + 5, dark: i < 3 ? .35 : 0 }); c.position.set(x, y, z); scene.add(c); return c; });
    const rain = precip(api, { w: 4.6, d: 3.4, h: 2.6, n: 260, floor: 0 }); rain.position.set(3.3, .9, .1); scene.add(rain); const u = sunBall(api, .4); u.position.set(-4.8, 5.8, -1); scene.add(u);
    // đất bị nước cuốn trôi theo sườn xuống sông
    const EN = 150, ero = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.035, 0), new THREE.MeshStandardMaterial({ color: 0x8a5526, roughness: 1 }), EN); ero.frustumCulled = false; scene.add(ero); const rr = rnd(5), ed = Array.from({ length: EN }, () => { const x = 1.4 + rr() * 4.2, z = (rr() - .5) * D * .86; let b = RS[0], m = 99; for (const p of RS) { const q = Math.hypot(p.x + .8 - x, p.z - z); if (q < m) { m = q; b = p; } } return { x, z, bx: b.x, bz: b.z, k: rr() }; });
    state.treeK = 1; state.cut = false; const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), p3 = v3(), s3 = v3(); let last = -1; const cR = [new THREE.Color(0x3f9fe0), new THREE.Color(0xb07a45), new THREE.Color(0x1b6db0), new THREE.Color(0x8a5a30)];
    api.onTick((dt, t) => {
      state.treeK += ((state.cut ? 0 : 1) - state.treeK) * Math.min(1, dt * 1.5); const e = 1 - state.treeK;
      if (Math.abs(e - last) > .02 || (e < .01 && last >= .01) || (e > .99 && last <= .99)) { last = e; er = e; land.userData.build(); F1.userData.keep(1 - e); F2.userData.keep(1 - e); stumps.visible = e > .3; wm.needsUpdate = false; rm.color.copy(cR[0]).lerp(cR[1], e); plume.material.opacity = e * .55; }
      for (let i = 0; i < EN; i++) { const d = ed[i]; d.k = (d.k + dt * .22) % 1; const x = lerp(d.x, d.bx, d.k), z = lerp(d.z, d.bz, d.k), s = e > .25 ? e : 0; m4.compose(p3.set(x, h(x, z) + .03, z), q0, s3.set(s, s, s)); ero.setMatrixAt(i, m4); } ero.instanceMatrix.needsUpdate = true;
    });
    // nhãn các quyển
    const seen = new Set(); const sphere = (name, html, pos, cls = '', from) => api.label(name, { cls, pos, from, onClick: { title: name, html, id: 'q-' + name, onPick: () => { seen.add(name); if (seen.size >= 4) api.done('q4'); } } });
    sphere('Khí quyển', 'Lớp không khí; trong vỏ địa lí là phần dưới khí quyển tới lớp ô-dôn. Cung cấp nhiệt, ẩm, gây mưa, gió tác động lên các quyển khác.', v3(-3.4, 2.3, F), 'cold');
    sphere('Thuỷ quyển', 'Nước biển, đại dương, sông, hồ, nước ngầm. Nước tham gia phong hoá, vận chuyển vật chất, nuôi dưỡng sinh vật.', v3(-4.2, -.45, F + .1), 'cold');
    sphere('Thạch quyển', 'Phần trên của vỏ Trái Đất (đá) – trong vỏ địa lí tới đáy lớp vỏ phong hoá. Là nền tảng, cung cấp vật liệu khoáng cho đất.', v3(3.1, -1.7, F + .2));
    sphere('Thổ nhưỡng quyển', 'Lớp đất trên bề mặt lục địa – nơi tiếp xúc, giao thoa của khí, thuỷ, thạch và sinh quyển.', v3(-.3, -.95, F + .3), 'warm', v3(.5, h(.5, F) - .1, F + .02));
    sphere('Sinh quyển', 'Toàn bộ sinh vật cùng môi trường sống. Thực vật giữ đất, điều hoà nước, góp phần điều hoà khí hậu.', v3(1.1, 2.2, -.4), '', v3(2.6, h(2.6, -.7) + .35, -.7));
    api.label('Giới hạn trên – lớp ô-dôn (≈ 25 km)', { cls: 'sm', pos: v3(-1.6, TOP + .75, 0), from: v3(-1.6, TOP + .2, F), onClick: { title: 'Giới hạn trên của vỏ địa lí', html: 'Nơi tiếp giáp lớp ô-dôn của khí quyển, ở độ cao khoảng <b>25 km</b>.', id: 'top', onPick: () => api.done('top') } });
    // thước so sánh
    const brG = new THREE.Group(); scene.add(brG); const yW = h(6, F) - .75;
    brG.add(bracket(W / 2 + .4, F, yW, TOP, 0xe8a21c, .05, .22), bracket(W / 2 + 1, F, -3.6, h(6, F), 0x4c5c70, .05, .22));
    api.label('Vỏ địa lí ≈ 30 – 35 km', { cls: 'warm', pos: v3(W / 2 + 1.7, 3.5, F), parent: brG, onClick: { title: 'Vỏ địa lí', html: 'Từ lớp ô-dôn tới đáy vực thẳm đại dương (≈ 11 km) và đáy lớp vỏ phong hoá ở lục địa; gồm cả khí, nước, đất, sinh vật, đá.', id: 'vdl' } });
    api.label('Vỏ Trái Đất 5 – 70 km', { cls: '', pos: v3(W / 2 + 2.1, -1.2, F), parent: brG, onClick: { title: 'Vỏ Trái Đất', html: 'Lớp vỏ cứng, chỉ gồm các tầng đá; dày khoảng 5 km ở đại dương đến 70 km ở lục địa, kéo xuống tới mặt Mô-hô.', id: 'cmp', onPick: () => api.done('cmp') } });
    api.label('Đáy lớp vỏ phong hoá', { cls: 'sm plain', pos: v3(4.6, -.25, F + .3), from: v3(4.2, h(4.2, F) - .77, F + .02) });
    api.label('Lớp Man-ti', { cls: 'sm plain', pos: v3(-3, -4.05, F + .3) });
    api.label('Không theo tỉ lệ', { cls: 'sm plain', pos: v3(-5, -4.85, F + .3) });
    // chuỗi thay đổi khi chặt rừng
    const chain = [
      ['1. Sinh vật', 'Mất rừng, động vật mất nơi sống', v3(3.9, 3, -1.5), v3(3.9, h(3.9, -1.5) + .1, -1.5)],
      ['2. Đất', 'Xói mòn, rửa trôi, bạc màu', v3(4.7, 1.2, 2.3), v3(4.2, h(4.2, 1.6) + .02, 1.6)],
      ['3. Nước', 'Lũ lên nhanh, nước đục; mùa khô cạn kiệt', v3(-.9, .9, 1.4), v3(-.4, .1, .95)],
      ['4. Khí hậu', 'Độ ẩm giảm, biên độ nhiệt tăng', v3(1, 4.2, 0), v3(2, 3.7, 0)],
    ].map(([t, d, p, f]) => { const l = api.label(`${t}: ${d}`, { cls: 'sm warm', pos: p, from: f, prio: 3 }); l.visible = false; return l; });
    let timers = [];
    const runChain = on => { timers.forEach(clearTimeout); timers = []; chain.forEach(l => (l.visible = false)); if (!on) { api.readout(null); return; }
      chain.forEach((l, i) => timers.push(setTimeout(() => { l.visible = true; api.readout(`<b>Chuỗi thay đổi</b><br>${chain.slice(0, i + 1).map(c => c.element.textContent).join('<br>')}`); }, 900 + i * 1300))); };
    state.forest = v => api.set('cut', !v);
    state.brackets = v => api.set('br', v);
    api.heading('Thử nghiệm');
    api.toggle('cut', 'Chặt phá rừng đầu nguồn', false, v => { state.cut = v; runChain(v); if (v) api.done('cut'); });
    api.toggle('br', 'Thước so sánh độ dày', true, v => (brG.visible = v));
  },
};
