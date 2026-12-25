// 3D-09 · Bài 9 – Khí quyển, các yếu tố khí hậu
import { THREE, makeGlobe, geoCurve, starfield, latLonToVec3 } from '../core.js?v=20261225l';
import { earthTexture, cloudTexture, moonTexture } from '../earth.js?v=20261225l';
import { v3, fbm, ridge, smooth, clamp, lerp, mixC, terrain, waterBlock, plant, scatter, ribbon, sky, cloud, precip, puffTex, sunBall, rnd } from '../gfx.js?v=20261225l';
import { building, house, sailboat } from '../kit.js?v=20261225l';

// thang độ cao “nén” để nhìn được cả tầng đối lưu (vài km) lẫn tầng nhiệt (hàng trăm km)
const H = [[0, 0], [16, 2.2], [55, 3.6], [85, 4.5], [800, 6.2], [1200, 6.9]];
function hy(km) { for (let i = 1; i < H.length; i++) if (km <= H[i][0]) { const [a, ya] = H[i - 1], [b, yb] = H[i]; return ya + (yb - ya) * (km - a) / (b - a); } return H[H.length - 1][1]; }

const LAYERS = [
  { id: 'doiluu', name: 'Tầng đối lưu', from: 0, to: 12, rng: '0 – 8/16 km', col: 0x5ec8ff,
    html: 'Từ mặt đất lên tới 8 km (ở cực) – 16 km (ở Xích đạo). Tập trung khoảng 80% khối lượng không khí và gần như toàn bộ hơi nước, bụi. Nhiệt độ <b>giảm dần theo độ cao</b> (trung bình 0,6 °C/100 m). Mây, mưa, gió, bão… đều diễn ra ở đây, nên đây là tầng quan trọng nhất đối với đời sống.' },
  { id: 'binhluu', name: 'Tầng bình lưu', from: 12, to: 53, rng: '≈ 16 – 51/55 km', col: 0x7f9cff,
    html: 'Không khí khô, chuyển động theo chiều ngang là chủ yếu. Có <b>lớp ô-dôn ở độ cao 20 – 25 km</b> hấp thụ phần lớn tia tử ngoại của Mặt Trời, bảo vệ sự sống. Nhiệt độ <b>tăng dần theo độ cao</b> do ô-dôn hấp thụ năng lượng.' },
  { id: 'giua', name: 'Tầng giữa', from: 53, to: 83, rng: '≈ 51/55 – 80/85 km', col: 0x9a7fff,
    html: 'Nhiệt độ giảm mạnh theo độ cao, xuống tới khoảng −80 đến −90 °C ở đỉnh tầng – nơi lạnh nhất của khí quyển. Phần lớn <b>thiên thạch bốc cháy</b> khi bay vào tầng này.' },
  { id: 'nhiet', name: 'Tầng nhiệt', from: 83, to: 800, rng: '≈ 80/85 – 800 km', col: 0xd17fff,
    html: 'Không khí rất loãng, nhiệt độ tăng rất cao (có thể trên 1 000 °C). Các phân tử khí bị i-on hoá, có tác dụng phản xạ sóng vô tuyến. Đây là nơi xuất hiện <b>cực quang</b> và nơi nhiều vệ tinh, Trạm Vũ trụ Quốc tế (≈ 400 km) bay qua.' },
  { id: 'khuechtan', name: 'Tầng khuếch tán', from: 800, to: 1200, rng: 'trên 800 km', col: 0x5a6aa8,
    html: 'Không khí cực kì loãng, các phân tử khí (chủ yếu hi-đrô, hê-li) có thể thoát dần vào không gian vũ trụ. Ranh giới với vũ trụ không rõ ràng.' },
];
const TEMP_TABLE = [[0, 24.5, 1.8], [20, 25.0, 7.4], [30, 20.4, 13.3], [40, 14.0, 17.7], [50, 5.4, 23.8], [60, -0.6, 29.0], [70, -10.4, 32.2]];

export default {
  id: '3D-09', code: 'DL10.B09', title: 'Khí quyển, các yếu tố khí hậu',
  objectives: [
    { c: 'DL10.04.01', t: 'Nêu được khái niệm khí quyển' },
    { c: 'DL10.04.02', t: 'Sự phân bố nhiệt độ không khí' },
    { c: 'DL10.04.03', t: 'Sự hình thành các đai khí áp' },
    { c: 'DL10.04.04', t: 'Các loại gió chính, gió địa phương' },
    { c: 'DL10.04.05', t: 'Nhân tố ảnh hưởng và phân bố mưa' },
    { c: 'DL10.04.08', t: 'Giải thích hiện tượng thời tiết, khí hậu' },
  ],
  sources: [
    { t: 'NOAA JetStream – Layers of the Atmosphere', u: 'https://www.noaa.gov/jetstream/atmosphere/layers-of-atmosphere', n: 'cấu trúc tầng, nhiệt độ theo độ cao' },
    { t: 'UCAR Center for Science Education – Layers of Earth’s Atmosphere', u: 'https://scied.ucar.edu/learning-zone/atmosphere/layers-earths-atmosphere' },
    { t: 'NOAA JetStream – Global Atmospheric Circulations', u: 'https://www.noaa.gov/jetstream/global/global-atmospheric-circulations', n: 'mô hình 3 vòng hoàn lưu, đai khí áp' },
    { t: 'SGK Địa lí 10 – Kết nối tri thức, Bài 9 (Hình 9.1, 9.4, 9.5, 9.6; Bảng 9)', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Thang độ cao của mô hình được “nén” (không theo tỉ lệ thật) để có thể nhìn cùng lúc tầng đối lưu dày vài km và tầng nhiệt dày hàng trăm km.',
  view: { pos: [0, 4.4, 16.5], target: [0, 3.4, 0] },

  steps: [
    { title: 'Khí quyển là gì?', html: `<p><b>Khí quyển</b> là lớp không khí bao quanh Trái Đất, luôn chịu ảnh hưởng của Vũ Trụ, trước hết là Mặt Trời.</p><p>Thành phần chính: <b>ni-tơ 78,1%</b>, <b>ô-xy 20,9%</b>, còn lại là ác-gông, các-bô-níc, hơi nước, bụi…</p><div class="tip">Xoay mô hình bằng chuột/ngón tay. Bấm vào các nhãn có dấu ⓘ để đọc thông tin.</div>`,
      enter: a => { a.state.show('layers'); a.fly([0, 4.6, 14.2], [0, 3.15, 0]); a.readout('<b>Thành phần không khí</b><br>Ni-tơ 78,1% · Ô-xy 20,9%<br>Khí khác ≈ 1% (Ar, CO₂, hơi nước…)'); } },
    { title: 'Năm tầng khí quyển', html: `<p>Theo chiều thẳng đứng, khí quyển chia thành 5 tầng: <b>đối lưu – bình lưu – giữa – nhiệt – khuếch tán</b>.</p><p>Quan sát đường <b>nhiệt độ</b> bên phải: khi lên cao, nhiệt độ lúc giảm, lúc tăng – đó là cơ sở để chia tầng.</p><div class="tip">Bấm lần lượt vào từng tầng để so sánh độ cao và đặc điểm.</div>`,
      enter: a => { a.state.show('layers'); a.fly([1.6, 4.2, 11.8], [.5, 3.35, 0]); a.readout(null); } },
    { title: 'Nhiệt độ không khí theo vĩ độ', html: `<p>Càng xa Xích đạo, góc chiếu của tia sáng Mặt Trời càng nhỏ → cùng một chùm tia phải chiếu lên diện tích lớn hơn → nhận ít nhiệt hơn.</p><p>Vì vậy <b>nhiệt độ trung bình năm giảm dần từ Xích đạo về cực</b>, còn <b>biên độ nhiệt năm tăng dần</b>. Ngoài ra nhiệt độ còn thay đổi theo lục địa – đại dương và theo địa hình.</p><div class="tip">Bấm vào các nhãn vĩ độ để xem số liệu Bảng 9 (SGK).</div>`,
      enter: a => { a.state.show('globe', 'temp'); a.fly([0, 0.8, 5.2], [0, 0, 0]); } },
    { title: 'Các đai khí áp', html: `<p>Các đai áp cao và áp thấp phân bố <b>xen kẽ và đối xứng</b> qua đai áp thấp xích đạo.</p><ul><li>Áp thấp xích đạo, áp cao cực: nguyên nhân <b>nhiệt lực</b>.</li><li>Áp cao cận chí tuyến, áp thấp ôn đới: nguyên nhân <b>động lực</b>.</li></ul><div class="tip">Bật “Hoàn lưu thẳng đứng” để thấy không khí bốc lên ở đai áp thấp và giáng xuống ở đai áp cao.</div>`,
      enter: a => { a.state.show('globe', 'pressure'); a.fly([0.6, 0.6, 5.4], [0, 0, 0]); } },
    { title: 'Các loại gió chính', html: `<ul><li><b style="color:#e8603c">Gió Mậu dịch</b>: từ áp cao cận chí tuyến về áp thấp xích đạo; hướng đông bắc (BCB), đông nam (BCN); khá khô.</li><li><b style="color:#2f8fe0">Gió Tây ôn đới</b>: từ áp cao cận chí tuyến về áp thấp ôn đới; hướng tây nam (BCB), tây bắc (BCN); ẩm, gây mưa.</li><li><b>Gió Đông cực</b>: từ áp cao cực về áp thấp ôn đới; rất lạnh và khô.</li></ul><p>Do Trái Đất tự quay, gió bị <b>lệch hướng</b>: sang phải ở bán cầu Bắc, sang trái ở bán cầu Nam.</p>`,
      enter: a => { a.state.show('globe', 'winds'); a.fly([0, 1.2, 5.6], [0, 0, 0]); } },
    { title: 'Gió mùa', html: `<p><b>Gió mùa</b> thổi theo mùa, hướng và tính chất hai mùa trái ngược nhau. Nguyên nhân chủ yếu: lục địa và đại dương nóng lên, lạnh đi không đều (hoặc chênh lệch giữa hai bán cầu).</p><p>Ở Nam Á, Đông Nam Á: mùa hạ gió từ biển thổi vào (nóng ẩm, mưa nhiều); mùa đông gió từ lục địa thổi ra (lạnh, khô).</p><div class="tip">Chuyển giữa “Mùa hạ” và “Mùa đông”.</div>`,
      enter: a => { a.state.show('globe', 'monsoon'); a.state.globeSpin = false; a.state.faceAsia(); a.fly([.1, 1.7, 4.5], [0, .25, 0]); } },
    { title: 'Gió đất – gió biển', html: `<p>Ở vùng ven biển, ban ngày đất nóng nhanh hơn biển → khí áp trên đất thấp hơn → <b>gió biển</b> thổi vào đất liền. Ban đêm đất nguội nhanh hơn → <b>gió đất</b> thổi ra biển.</p><div class="tip">Chuyển “Ngày/Đêm” và quan sát chiều mũi tên.</div>`,
      enter: a => { a.state.show('coast'); a.fly([-1.4, 3.6, 12], [0, 1.3, 0]); } },
    { title: 'Gió phơn', html: `<p>Gió vượt núi: ở <b>sườn đón gió</b>, không khí bốc lên, nhiệt độ giảm (≈ 0,6 °C/100 m khi không khí ẩm), hơi nước ngưng tụ gây mưa. Sang <b>sườn khuất gió</b>, không khí khô đi xuống, nhiệt độ tăng ≈ 1 °C/100 m → gió <b>khô nóng</b>.</p><p>Ví dụ ở nước ta: gió Tây khô nóng (gió Lào) ở Bắc Trung Bộ.</p><div class="tip">Kéo thanh “Vị trí khối khí” và theo dõi bảng số liệu.</div>`,
      enter: a => { a.state.show('foehn'); a.fly([-1.6, 4.6, 14], [0, 1.9, 0]); } },
    { title: 'Mưa và sự phân bố mưa', html: `<p>Lượng mưa phụ thuộc: <b>khí áp</b> (áp thấp mưa nhiều), <b>frông</b>, <b>gió</b> (gió từ biển, gió Tây ôn đới mưa nhiều), <b>dòng biển</b> (dòng nóng mưa nhiều), <b>địa hình</b> (sườn đón gió mưa nhiều).</p><p>Theo vĩ độ: mưa nhiều nhất ở <b>Xích đạo</b>, khá ít ở <b>vùng chí tuyến</b>, mưa nhiều ở <b>ôn đới</b>, mưa ít ở <b>cực</b>.</p>`,
      enter: a => { a.state.show('globe', 'rain'); a.fly([0, 0.8, 5.2], [0, 0, 0]); } },
  ],
  tasks: [
    { id: 'layers', text: 'Bấm vào <b>tầng đối lưu</b> và <b>tầng bình lưu</b> để so sánh hai tầng.', hint: 'Bước 2' },
    { id: 'ozone', text: 'Tìm và bấm vào <b>lớp ô-dôn</b>. Nó nằm ở tầng nào?', hint: 'Lớp màu cam mỏng' },
    { id: 'stp', text: 'Bấm vào <b>đai áp cao cận chí tuyến</b> để xem gió nào thổi ra từ đai này.', hint: 'Bước 4' },
    { id: 'monsoon', text: 'Xem gió mùa ở <b>cả mùa hạ và mùa đông</b>.', hint: 'Bước 6' },
    { id: 'night', text: 'Chuyển mô hình ven biển sang <b>ban đêm</b> và quan sát gió đất.', hint: 'Bước 7' },
    { id: 'foehn', text: 'Đưa khối khí vượt núi xuống <b>chân sườn khuất gió</b> và đọc nhiệt độ.', hint: 'Bước 8' },
  ],

  async setup(api) {
    const { scene, state } = api;
    const stars = starfield(scene); const dome = sky(api, { sun: [6, 9, -8], glow: .3 });
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(6, 9, 9); scene.add(new THREE.HemisphereLight(0xdcefff, 0x8a7a5e, .7)); scene.add(sun);
    const [tex, clT, moonT] = await Promise.all([earthTexture({ mode: 'natural' }), cloudTexture(), moonTexture()]);
    const groups = { layers: new THREE.Group(), globe: new THREE.Group(), coast: new THREE.Group(), foehn: new THREE.Group() };
    Object.values(groups).forEach(g => scene.add(g));
    const overlays = {};
    const clicked = new Set();

    // ===================== A. CÁC TẦNG KHÍ QUYỂN: lát cắt cong phía trên bề mặt Trái Đất =====================
    {
      const g = groups.layers, R = 6, CAP = .56; g.userData.noShadow = true;
      const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 120), new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex.userData.hr, bumpScale: 4, roughness: .95 })); earth.position.y = -R; earth.rotation.set(.95, 0, 0); const spinE = new THREE.Group(); spinE.position.y = -R; earth.position.y = 0; earth.rotation.set(0, -Math.PI / 2 - 1.85, 0); spinE.rotation.x = 1.15; spinE.add(earth); g.add(spinE);
      api.onTick(dt => { if (state.current === 'layers') earth.rotation.y += dt * .01; });
      const at = (a, km, z = 0) => v3(Math.sin(a) * (R + hy(km)), Math.cos(a) * (R + hy(km)) - R, z);
      // màu nền chuyển dần: xanh sáng ở tầng đối lưu → tím than ở tầng khuếch tán
      const GR0 = [[[.60, .84, .98], [.33, .66, .94]], [[.27, .57, .90], [.17, .38, .76]], [[.20, .30, .68], [.17, .19, .52]], [[.23, .15, .47], [.12, .09, .30]], [[.09, .09, .25], [.03, .05, .14]]];
      LAYERS.forEach((L, i) => {
        const r0 = R + hy(L.from), r1 = R + hy(L.to); const geo = new THREE.RingGeometry(r0, r1, 120, 14, Math.PI / 2 - CAP, CAP * 2); const p = geo.attributes.position, C = new Float32Array(p.count * 3), c = new THREE.Color();
        for (let k = 0; k < p.count; k++) { const q = (Math.hypot(p.getX(k), p.getY(k)) - r0) / (r1 - r0); const m = mixC(...GR0[i], q); c.setRGB(...m, THREE.SRGBColorSpace); C.set([c.r, c.g, c.b], k * 3); } geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false })); m.position.set(0, -R, -.6); g.add(m);
        const info = { title: L.name + ' (' + L.rng + ')', html: L.html, id: L.id, onPick: () => { clicked.add(L.id); if (clicked.has('doiluu') && clicked.has('binhluu')) api.done('layers'); } }; api.hotspot(m, info);
        const line = api.tube(Array.from({ length: 41 }, (_, k) => at(-CAP + k / 40 * CAP * 2, L.to, -.57)), .016, i < 4 ? 0xffffff : 0x8ea2d8, { opacity: .8 }); g.add(line);
        const ym = (hy(L.from) + hy(L.to)) / 2, a = -CAP * .74; api.label(`${L.name}<br><span style="font-weight:400;opacity:.85">${L.rng}</span>`, { pos: v3(Math.sin(a) * (R + ym), Math.cos(a) * (R + ym) - R, -.5), parent: g, onClick: info, prio: 4 });
        if (i < 4) api.label(['8 – 16', '51 – 55', '80 – 85', '800'][i] + ' km', { cls: 'sm plain', pos: at(CAP * 1.075, L.to, -.5), parent: g });
      });
      // lớp ô-dôn
      const ozI = { title: 'Lớp ô-dôn', id: 'ozone', html: 'Nằm trong <b>tầng bình lưu</b>, ở độ cao khoảng 20 – 25 km. Ô-dôn hấp thụ phần lớn tia tử ngoại (UV) có hại từ Mặt Trời. Các chất CFC (từng dùng trong tủ lạnh, bình xịt) làm suy giảm tầng ô-dôn.', onPick: () => api.done('ozone') };
      const oz = new THREE.Mesh(new THREE.RingGeometry(R + hy(20), R + hy(25), 120, 1, Math.PI / 2 - CAP, CAP * 2), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .8, side: THREE.DoubleSide, toneMapped: false })); oz.position.set(0, -R, -.58); g.add(oz); api.hotspot(oz, ozI);
      const oz2 = new THREE.Mesh(new THREE.RingGeometry(R + hy(17), R + hy(29), 120, 1, Math.PI / 2 - CAP, CAP * 2), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .22, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })); oz2.position.set(0, -R, -.585); g.add(oz2);
      api.label('Lớp ô-dôn (20 – 25 km)', { cls: 'warm', pos: at(-.02, 40, -.4), from: at(-.02, 23, -.5), parent: g, onClick: ozI });
      // mây trong tầng đối lưu
      const clouds = new THREE.Group(); clouds.position.y = -R; g.add(clouds);
      [[-.33, 3, 1.1, .3], [-.2, 5, .8, .5], [-.07, 2.4, 1.3, .7], [.06, 4.6, .8, .2], [.36, 3.4, 1, .5]].forEach(([a, km, w, z], i) => { const c = cloud({ w, h: w * .36, d: .5, n: 16, seed: i + 2 }); const q = at(a, km, z); c.position.set(q.x, q.y + R, q.z); c.rotation.z = -a; clouds.add(c); });
      const storm = cloud({ w: 1, h: 1.35, d: .5, n: 34, dark: .3, seed: 9 }); { const q = at(.2, 3.5, .3); storm.position.set(q.x, q.y + R, q.z); storm.rotation.z = -.2; clouds.add(storm); const rn = precip(api, { w: .8, d: .3, h: .5, n: 40 }); rn.position.set(q.x, q.y + R - .5, q.z); clouds.add(rn); }
      // máy bay ≈ 10 km
      const plane = new THREE.Group(); { const w = new THREE.MeshStandardMaterial({ color: 0xf6f8fa, roughness: .35 }), b = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .5, 6, 16).rotateZ(Math.PI / 2), w); plane.add(b); const wing = (x, l, sw, y = 0) => [-1, 1].forEach(s => { const sh = new THREE.Shape([new THREE.Vector2(.07, 0), new THREE.Vector2(-.09, 0), new THREE.Vector2(-.09 - sw, l), new THREE.Vector2(-.03 - sw, l)]); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: false }), w); m.rotation.x = s * Math.PI / 2; m.position.set(x, y, 0); plane.add(m); }); wing(.02, .34, .16); wing(-.24, .13, .07, .02); const f = new THREE.Mesh(new THREE.BoxGeometry(.1, .13, .012), new THREE.MeshStandardMaterial({ color: 0xd23b2f })); f.position.set(-.27, .09, 0); f.rotation.z = -.35; plane.add(f); }
      plane.scale.setScalar(1.25); g.add(plane); api.label('Máy bay ≈ 10 km', { cls: 'sm', pos: v3(0, .2, 0), parent: plane });
      // bóng thám không ≈ 30 km
      const bal = new THREE.Group(); { const m = new THREE.Mesh(new THREE.SphereGeometry(.14, 24, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 })); m.scale.y = 1.15; const s = api.tube([v3(0, -.16, 0), v3(.01, -.27, 0), v3(0, -.38, 0)], .004, 0xffffff), b = new THREE.Mesh(new THREE.BoxGeometry(.06, .05, .06), new THREE.MeshStandardMaterial({ color: 0xd9822b })); b.position.y = -.4; bal.add(m, s, b); } bal.position.copy(at(-.17, 37, .1)); g.add(bal); api.label('Bóng thám không ≈ 30 km', { cls: 'sm', pos: v3(0, .26, 0), parent: bal });
      // thiên thạch bốc cháy ở tầng giữa
      const meteors = Array.from({ length: 5 }, (_, k) => { const m = new THREE.Group(); const t = new THREE.Mesh(new THREE.ConeGeometry(.035, .75, 12).translate(0, .37, 0), new THREE.MeshBasicMaterial({ color: 0xffc56b, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: 0xffe3a8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); h.scale.setScalar(.28); m.add(t, h); m.userData = { t: k / 5, a: [-.12, .02, .1, -.22, .05][k], z: -.3 + k * .12 }; m.rotation.z = -.95; g.add(m); return m; });
      api.label('Thiên thạch bốc cháy', { cls: 'sm warm', pos: at(.02, 84, -.2), parent: g });
      // cực quang ở tầng nhiệt
      const au = { t: { value: 0 } }; const aurora = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1, 80, 1), new THREE.ShaderMaterial({ uniforms: au, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, vertexShader: 'varying vec2 u;uniform float t;void main(){u=uv;vec3 p=position;p.z+=sin(p.x*2.2+t*.7)*.22;p.y+=sin(p.x*1.7+t*.5)*.1-p.x*p.x*.05;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){float r=.55+.45*sin(u.x*46.+sin(u.x*13.+t)*3.+t*1.4);r*=.6+.4*sin(u.x*17.-t*.8);float v=smoothstep(0.,.12,u.y)*pow(1.-u.y,1.5);float e=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x);gl_FragColor=vec4(mix(vec3(.2,1.,.55),vec3(.75,.25,.95),smoothstep(.25,.9,u.y)),v*e*(.35+r*.85));}' })); aurora.position.copy(at(-.1, 230, -.3)); g.add(aurora);
      api.label('Cực quang', { cls: 'sm', pos: at(-.13, 430, -.3), parent: g });
      // Trạm Vũ trụ Quốc tế ≈ 400 km
      const sat = new THREE.Group(); { const w = new THREE.MeshStandardMaterial({ color: 0xe8ebee, metalness: .3, roughness: .4 }), p = new THREE.MeshStandardMaterial({ color: 0x27488f, metalness: .4, roughness: .3, emissive: 0x0c1c44 }); const add = (gm, m, x, y, z = 0) => { const q = new THREE.Mesh(gm, m); q.position.set(x, y, z); sat.add(q); }; add(new THREE.CapsuleGeometry(.05, .26, 4, 12).rotateX(Math.PI / 2), w, 0, 0); add(new THREE.CapsuleGeometry(.04, .2, 4, 12).rotateZ(Math.PI / 2), w, 0, -.02, .06); add(new THREE.BoxGeometry(1.15, .022, .022), w, 0, .05); [-.5, -.36, .36, .5].forEach(x => { add(new THREE.BoxGeometry(.1, .3, .008), p, x, .22); add(new THREE.BoxGeometry(.1, .3, .008), p, x, -.12); }); }
      g.add(sat); api.label('Trạm ISS ≈ 400 km', { cls: 'sm', pos: v3(0, .48, 0), parent: sat });
      api.onTick((dt, t) => {
        if (state.current !== 'layers') return; const a1 = ((t * .035) % .7) - .38; plane.position.copy(at(a1, 10, .5)); plane.rotation.z = -a1; const a2 = ((t * .04 + .45) % .8) - .4; sat.position.copy(at(a2, 480, .1)); sat.rotation.z = -a2; clouds.rotation.z = Math.sin(t * .05) * .02; bal.position.y += Math.sin(t) * .0006; au.t.value = t;
        meteors.forEach(m => { const u = m.userData; u.t = (u.t + dt * .28) % 1; const k = clamp(u.t * 1.6); m.position.copy(at(u.a + k * .1, 84 - k * 24, u.z)); const o = u.t < .625 ? Math.sin(Math.PI * k) : 0; m.children.forEach(c => (c.material.opacity = o)); });
      });
      // đường nhiệt độ theo độ cao, vẽ ngay trên lát cắt
      const T = [[0, 15], [12, -56], [20, -56], [50, -2], [85, -90], [120, 50], [200, 110], [400, 130], [800, 138]]; const X = c => .235 + (clamp(c, -100, 140) + 100) / 240 * .26; const pt = (c, km) => at(X(c), km, -.45);
      const cv = new THREE.CatmullRomCurve3(T.map(([h, c]) => pt(c, h)), false, 'centripetal'); g.add(api.tube(cv.getPoints(160), .036, 0xffd43b)); T.slice(0, 5).forEach(([h, c]) => { const d = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); d.position.copy(pt(c, h)); g.add(d); });
      [-100, 0].forEach(c => { for (let k = 0; k < 30; k++) { const f = u => { const r = lerp(0, 6.3, u); return v3(Math.sin(X(c)) * (R + r), Math.cos(X(c)) * (R + r) - R, -.5); }; g.add(api.tube([f(k / 30), f((k + .25) / 30), f((k + .5) / 30)], .008, 0xffffff, { opacity: .5, seg: 3 })); } });
      [[-100, '−100 °C'], [0, '0 °C']].forEach(([c, t]) => api.label(t, { cls: 'sm plain', pos: v3(Math.sin(X(c)) * (R + 6.5), Math.cos(X(c)) * (R + 6.5) - R, -.4), parent: g }));
      api.label('Nhiệt độ không khí', { cls: 'sm warm', pos: at(X(110), 300, -.4), parent: g });
      [['15 °C', 15, 0, .03], ['−56 °C', -56, 14, -.055], ['≈ −90 °C', -90, 85, -.06], ['&gt; 1 000 °C', 138, 780, .055]].forEach(([t, c, h, d]) => api.label(t, { cls: 'sm plain', pos: at(X(c) + d, h, -.35), parent: g }));
    }

    // ===================== B. QUẢ ĐỊA CẦU: nhiệt độ, khí áp, gió, mưa =====================
    const GR = 1.6;
    const globe = makeGlobe(api, { radius: GR, texture: tex, clouds: clT, lines: [0, 23.45, -23.45, 66.55, -66.55] });
    const spin = new THREE.Group(); spin.add(globe); groups.globe.add(spin);
    state.globeSpin = true;
    state.faceAsia = () => { globe.rotation.y = -Math.PI / 2 - 100 * Math.PI / 180; };
    api.onTick(dt => { if (state.globeSpin) globe.rotation.y += dt * .05; });
    const gc = { center: new THREE.Vector3(), radius: GR };
    const statics = {}; // nhãn đứng yên (không quay theo Trái Đất) cho từng lớp phủ
    const st = name => statics[name] || (statics[name] = (() => { const g = new THREE.Group(); groups.globe.add(g); return g; })());

    function bandMesh(lat0, lat1, color, r, op = .45) {
      const t0 = (90 - lat1) * Math.PI / 180, t1 = (90 - lat0) * Math.PI / 180;
      return new THREE.Mesh(new THREE.SphereGeometry(r, 96, 16, 0, Math.PI * 2, t0, t1 - t0), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false }));
    }
    function rampTexture(fn) { // fn(lat) -> [r,g,b,a]
      const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'); const im = x.createImageData(4, 256);
      for (let y = 0; y < 256; y++) { const lat = 90 - (y + .5) / 256 * 180; const [r, g, b, a] = fn(lat); for (let k = 0; k < 4; k++) im.data.set([r, g, b, a], (y * 4 + k) * 4); }
      x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    }
    // nhiệt độ
    overlays.temp = new THREE.Group(); globe.add(overlays.temp);
    {
      const tempAt = lat => { const a = Math.abs(lat); for (let i = 1; i < TEMP_TABLE.length; i++) if (a <= TEMP_TABLE[i][0]) { const [l0, t0] = TEMP_TABLE[i - 1], [l1, t1] = TEMP_TABLE[i]; return t0 + (t1 - t0) * (a - l0) / (l1 - l0); } return -10.4 - (a - 70) * 1.1; };
      const STOPS = [[-30, [59, 76, 192]], [-8, [111, 168, 220]], [4, [150, 210, 190]], [14, [246, 213, 92]], [25, [232, 96, 60]]];
      const col = t => { if (t <= STOPS[0][0]) return [...STOPS[0][1], 165]; for (let i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) { const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i]; const k = (t - a) / (b - a); return [...ca.map((v, j) => Math.round(v + (cb[j] - v) * k)), 165]; } return [...STOPS[STOPS.length - 1][1], 165]; };
      const m = new THREE.Mesh(new THREE.SphereGeometry(GR * 1.008, 96, 64), new THREE.MeshBasicMaterial({ map: rampTexture(l => col(tempAt(l))), transparent: true, depthWrite: false }));
      overlays.temp.add(m);
      overlays.temp.userData.static = st('temp');
      TEMP_TABLE.forEach(([lat, t, amp]) => {
        api.label(`${lat}°B · ${String(t).replace('.', ',')} °C`, { cls: 'sm', pos: latLonToVec3(lat, -35, GR * 1.04), parent: overlays.temp.userData.static, globe: gc,
          onClick: { title: `Vĩ độ ${lat}°B`, id: 'lat' + lat, html: `Nhiệt độ trung bình năm: <b>${String(t).replace('.', ',')} °C</b><br>Biên độ nhiệt năm: <b>${String(amp).replace('.', ',')} °C</b><br><small>Nguồn: Bảng 9, SGK Địa lí 10 – KNTT</small>` } });
      });
      // tia sáng Mặt Trời song song
      const rays = new THREE.Group(); overlays.temp.userData.rays = rays; groups.globe.add(rays);
      [-60, -30, 0, 30, 60].forEach(lat => { const p = latLonToVec3(lat, 0, GR); const y = p.y; const a = api.arrow(new THREE.Vector3(5, y, 0), new THREE.Vector3(Math.sqrt(GR * GR - y * y) + .05, y, 0), 0xffe066, .18, .09); rays.add(a); });
      api.label('Tia sáng Mặt Trời', { cls: 'sm warm', pos: new THREE.Vector3(4.2, 1.5, 0), parent: rays });
    }
    // khí áp
    overlays.pressure = new THREE.Group(); globe.add(overlays.pressure);
    const BELTS = [
      { lat: 0, w: 6, name: 'Áp thấp xích đạo (−)', low: true, html: 'Hình thành do nguyên nhân <b>nhiệt lực</b>: nhiệt độ cao quanh năm, không khí nở ra, bốc lên mạnh, hơi nước nhiều → khí áp thấp. Đây là nơi <b>gió Mậu dịch</b> của hai bán cầu thổi đến.' },
      { lat: 30, w: 5, name: 'Áp cao cận chí tuyến (+)', low: false, id: 'stp', html: 'Hình thành do nguyên nhân <b>động lực</b>: không khí bốc lên ở Xích đạo, di chuyển về chí tuyến rồi giáng xuống. Từ đây thổi ra <b>gió Mậu dịch</b> (về Xích đạo) và <b>gió Tây ôn đới</b> (về vùng ôn đới).' },
      { lat: -30, w: 5, name: 'Áp cao cận chí tuyến (+)', low: false, id: 'stp', html: 'Hình thành do nguyên nhân <b>động lực</b>. Từ đây thổi ra <b>gió Mậu dịch</b> (về Xích đạo) và <b>gió Tây ôn đới</b> (về vùng ôn đới).' },
      { lat: 60, w: 5, name: 'Áp thấp ôn đới (−)', low: true, html: 'Hình thành do nguyên nhân <b>động lực</b>: không khí từ áp cao cận chí tuyến và áp cao cực di chuyển tới, gặp nhau và bốc lên.' },
      { lat: -60, w: 5, name: 'Áp thấp ôn đới (−)', low: true, html: 'Hình thành do nguyên nhân <b>động lực</b>.' },
      { lat: 86, w: 8, name: 'Áp cao cực (+)', low: false, html: 'Hình thành do nguyên nhân <b>nhiệt lực</b>: nhiệt độ rất thấp, không khí co lại, nặng, giáng xuống → khí áp cao. Từ đây thổi ra <b>gió Đông cực</b>.' },
      { lat: -86, w: 8, name: 'Áp cao cực (+)', low: false, html: 'Hình thành do nguyên nhân <b>nhiệt lực</b>.' },
    ];
    BELTS.forEach(b => {
      const m = bandMesh(Math.max(-90, b.lat - b.w), Math.min(90, b.lat + b.w), b.low ? 0xff5a5a : 0x4fa3ff, GR * 1.014, .42); overlays.pressure.add(m);
      const info = { title: b.name, html: b.html, id: b.id || b.name, onPick: () => { if (b.id === 'stp') api.done('stp'); } };
      api.hotspot(m, info);
      api.label(b.name, { cls: 'sm ' + (b.low ? 'warm' : 'cold'), pos: latLonToVec3(Math.sign(b.lat) * Math.min(Math.abs(b.lat), 78), -35, GR * 1.05), parent: st('pressure'), globe: gc, onClick: info });
    });
    // hoàn lưu thẳng đứng (3 vòng)
    const cells = new THREE.Group(); overlays.pressure.add(cells);
    const cellLoop = (pts, color) => {
      const v = pts.map(([lat, h]) => latLonToVec3(lat, 0, GR * (1.02 + h)));
      const c = new THREE.CatmullRomCurve3(v, true, 'centripetal');
      ribbon(api, new THREE.CatmullRomCurve3(c.getPoints(60).slice(0, -1), true), { color, width: .062, speed: .7, opacity: .95, up: v3(0, 0, 1), taper: false, parent: cells });
    };
    for (const s of [1, -1]) {
      cellLoop([[s * 27, .02], [s * 4, .02], [s * 2, .18], [s * 2, .32], [s * 15, .36], [s * 28, .32], [s * 29, .18]], 0xffe08a); // Hadley
      cellLoop([[s * 33, .02], [s * 57, .02], [s * 59, .14], [s * 58, .26], [s * 45, .3], [s * 32, .26], [s * 31, .14]], 0x9fd8ff); // Ferrel
      cellLoop([[s * 87, .02], [s * 63, .02], [s * 61, .12], [s * 62, .22], [s * 75, .25], [s * 86, .2], [s * 87.5, .1]], 0xe6e6ff); // cực
    }
    // gió chính
    overlays.winds = new THREE.Group(); globe.add(overlays.winds);
    const WR = GR * 1.025;
    const lons = [-160, -100, -40, 20, 80, 140];
    const windDef = [
      { name: 'Gió Mậu dịch', col: 0xff6a3d, seg: s => lons.map(l => [[s * 28, l], [s * 16, l - 12], [s * 4, l - 26]]) },
      { name: 'Gió Tây ôn đới', col: 0x3ea0ff, seg: s => lons.map(l => [[s * 33, l], [s * 45, l + 14], [s * 57, l + 30]]) },
      { name: 'Gió Đông cực', col: 0xe8eef5, seg: s => lons.map(l => [[s * 84, l], [s * 74, l - 12], [s * 64, l - 26]]) },
    ];
    windDef.forEach(w => [1, -1].forEach(s => w.seg(s).forEach(path => {
      const c = geoCurve(path, WR); ribbon(api, c, { color: w.col, width: .085, speed: .9, up: 'sphere', parent: overlays.winds });
    })));
    [['Gió Mậu dịch', 16, 'warm'], ['Gió Tây ôn đới', 45, 'cold'], ['Gió Đông cực', 74, '']].forEach(([n, lat, cls]) => {
      api.label(n, { cls: 'sm ' + cls, pos: latLonToVec3(lat > 70 ? 70 : lat, -60, GR * 1.06), parent: st('winds'), globe: gc });
      api.label(n, { cls: 'sm ' + cls, pos: latLonToVec3(-(lat > 70 ? 70 : lat), -60, GR * 1.06), parent: st('winds'), globe: gc });
    });
    // gió mùa châu Á
    overlays.monsoon = new THREE.Group(); globe.add(overlays.monsoon);
    const mSummer = new THREE.Group(), mWinter = new THREE.Group(); overlays.monsoon.add(mSummer, mWinter);
    const MR = GR * 1.03;
    [[[-12, 70], [2, 74], [16, 82]], [[-10, 88], [5, 92], [20, 96]], [[-6, 108], [8, 110], [22, 108]], [[-2, 128], [14, 122], [28, 116]]].forEach(p => {
      const c = geoCurve(p, MR); ribbon(api, c, { color: 0x3fe08d, width: .11, speed: .9, up: 'sphere', parent: mSummer });
    });
    [[[48, 105], [32, 110], [16, 108]], [[44, 92], [30, 90], [18, 84]], [[42, 122], [28, 118], [14, 114]], [[40, 75], [28, 76], [14, 74]]].forEach(p => {
      const c = geoCurve(p, MR); ribbon(api, c, { color: 0x9bd0ff, width: .11, speed: .9, up: 'sphere', parent: mWinter });
    });
    api.label('Gió mùa hạ: từ biển vào (nóng, ẩm)', { cls: 'sm warm', pos: latLonToVec3(2, 95, GR * 1.12), parent: mSummer });
    api.label('Gió mùa đông: từ lục địa ra (lạnh, khô)', { cls: 'sm cold', pos: latLonToVec3(42, 100, GR * 1.12), parent: mWinter });
    api.label('Việt Nam', { cls: 'sm', pos: latLonToVec3(12, 121, GR * 1.12), from: latLonToVec3(16, 107.5, GR * 1.01), parent: overlays.monsoon });
    // mưa
    overlays.rain = new THREE.Group(); globe.add(overlays.rain);
    {
      const rainAt = lat => { const a = Math.abs(lat); return Math.max(0, 1 * Math.exp(-((a - 3) ** 2) / 120) + .55 * Math.exp(-((a - 52) ** 2) / 160) + .08 - .06 * (a > 70)); };
      const m = new THREE.Mesh(new THREE.SphereGeometry(GR * 1.008, 96, 64), new THREE.MeshBasicMaterial({ map: rampTexture(l => { const k = Math.min(1, rainAt(l)); return [Math.round(240 - 200 * k), Math.round(225 - 120 * k), Math.round(160 + 90 * k), 170]; }), transparent: true, depthWrite: false }));
      overlays.rain.add(m);
      [[3, 'Mưa nhiều nhất', 'Khu vực Xích đạo: áp thấp, không khí bốc lên mạnh, nhiều đại dương và rừng → mưa nhiều nhất.'], [26, 'Mưa ít', 'Vùng chí tuyến: áp cao, gió Mậu dịch khô, diện tích lục địa lớn → mưa ít, nhiều hoang mạc.'], [52, 'Mưa khá nhiều', 'Vùng ôn đới: áp thấp ôn đới, gió Tây ôn đới từ biển thổi vào → mưa nhiều.'], [80, 'Mưa rất ít', 'Vùng cực: áp cao, không khí lạnh, hơi nước ít → mưa rất ít.']].forEach(([lat, t, h]) => {
        api.label(t, { cls: 'sm', pos: latLonToVec3(lat, -35, GR * 1.05), parent: st('rain'), globe: gc, onClick: { title: t + ` (≈ ${lat}°)`, html: h, id: 'rain' + lat } });
      });
    }

    // ===================== C. GIÓ ĐẤT – GIÓ BIỂN =====================
    {
      const g = groups.coast; const cx = z => .15 * Math.sin(z * 1.6); const hC = (x, z) => { const s = smooth(-1.7, .55, x - cx(z)); return lerp(-1.15 + .1 * fbm(x, z), .3 + .1 * fbm(x * 1.4, z * 1.4), s) + 1.35 * smooth(4, 5.6, x) * ridge(x * .6 + 3, z * .5 + 2) * .8; };
      g.add(terrain({ w: 12, d: 4.6, nx: 170, nz: 66, h: hC, scale: 1.8, amp: .3, color: (x, z, y, s) => y < .06 ? mixC([.55, .5, .4], [.93, .86, .68], smooth(-.6, .05, y)) : y < .24 && x < 1.2 ? [.94, .87, .7] : mixC(mixC([.47, .64, .33], [.36, .54, .27], fbm(x * 2, z * 2)), [.5, .47, .42], smooth(1.1, 1.9, s)), layers: [{ c: 0xa9804f, kind: 'soil', scale: 1.7, y: (x, z, t) => t - .35 }, { c: 0x7d6a58, kind: 'rock', scale: 1.2, y: () => -1.75 }] }));
      const sea = waterBlock(api, 6.35, 4.58, 1.1, { color: 0x2f8ac9, deep: 0x15598f, sides: 'sw', opacity: .85 }); sea.position.set(-2.8, 0, 0); g.add(sea);
      const lit = []; const pos = [[2, -1.2, 1.5], [2.75, -1.5, 2.1], [3.5, -1.1, 1.7], [2.3, -.2, 1.05], [3.1, -.25, 1.4], [3.95, -.1, 1.15]]; pos.forEach(([x, z, h], i) => { const b = building({ w: .52, d: .52, h, color: [0xdfe5ea, 0xc9d6e2, 0xe9dfcf][i % 3] }); b.position.set(x, hC(x, z) - .02, z); g.add(b); lit.push(b); });
      [[1.55, 1.2], [2.25, 1.5], [2.95, 1.15], [3.65, 1.55]].forEach(([x, z], i) => { const h = house({ w: .5, d: .42, h: .3 }); h.position.set(x, hC(x, z), z); h.rotation.y = i * .7; g.add(h); });
      g.add(plant('palm', scatter(15, { x0: .75, x1: 1.45, z0: -2.1, z1: 2.1, h: hC, gap: .3, s: [.62, .85], seed: 6 })), plant('broad', scatter(46, { x0: 4.2, x1: 5.9, z0: -2.1, z1: 2.1, h: hC, gap: .26, s: [.4, .6], seed: 7 })));
      const boat = sailboat(); boat.position.set(-3.6, .02, 1); boat.scale.setScalar(.85); g.add(boat); api.onTick((dt, t) => { boat.position.y = .02 + Math.sin(t * 1.4) * .02; boat.rotation.z = Math.sin(t) * .04; });
      const sunM = sunBall(api, .42), moonM = new THREE.Mesh(new THREE.SphereGeometry(.38, 40, 28), new THREE.MeshBasicMaterial({ map: moonT, toneMapped: false })); sunM.position.set(4.6, 4.9, -2.4); moonM.position.copy(sunM.position); g.add(sunM, moonM);
      const pD = new THREE.CatmullRomCurve3([v3(-4.2, .55, 1.2), v3(-1, .55, 1.2), v3(2, .95, 1.2), v3(3.3, 2.1, 1.2), v3(2, 3.2, 1.2), v3(-1, 3.35, 1.2), v3(-3.9, 3, 1.2), v3(-4.9, 1.7, 1.2)], true); const pp = pD.getPoints(90).slice(0, -1); const opt = { width: .27, speed: .9, up: v3(0, 0, 1), taper: false, parent: g };
      const fD = ribbon(api, new THREE.CatmullRomCurve3(pp, true), { ...opt, color: 0xff9d3a }), fN = ribbon(api, new THREE.CatmullRomCurve3(pp.slice().reverse(), true), { ...opt, color: 0x9ed4ff });
      const lL = api.label('', { cls: 'big', pos: v3(3.6, 3.9, 0), parent: g }), lS = api.label('', { cls: 'big', pos: v3(-3.2, 3.95, 0), parent: g }), lW = api.label('', { cls: 'big', pos: v3(-.9, 1.05, 1.6), parent: g, prio: 5 });
      state.setDayNight = v => {
        const day = v === 'day'; fD.visible = day; fN.visible = !day; sunM.visible = day; moonM.visible = !day; stars.visible = !day;
        if (day) dome.userData.set(0x3f8fd8, 0x9ccdf0, 0xdceef8); else dome.userData.set(0x050b1c, 0x0d1c3c, 0x223a63); dome.material.uniforms.g.value.set(day ? 0x92bcd9 : 0x0a1630); sun.intensity = day ? 2.4 : .55; sun.color.set(day ? 0xfff2dc : 0x9fbcff);
        lit.forEach(b => b.userData.night?.(!day));
        api.setLabelText(lL, day ? 'Đất liền: nóng nhanh → <b>áp thấp (−)</b>' : 'Đất liền: nguội nhanh → <b>áp cao (+)</b>'); api.setLabelText(lS, day ? 'Biển: mát hơn → <b>áp cao (+)</b>' : 'Biển: ấm hơn → <b>áp thấp (−)</b>'); api.setLabelText(lW, day ? '➜ GIÓ BIỂN (ban ngày)' : '⬅ GIÓ ĐẤT (ban đêm)');
        const k = l => l.element.classList; k(lL).toggle('warm', day); k(lL).toggle('cold', !day); k(lS).toggle('cold', day); k(lS).toggle('warm', !day);
        if (!day) api.done('night');
      };
    }

    // ===================== D. GIÓ PHƠN =====================
    {
      const g = groups.foehn, D = 4.4; const env = x => 4 * Math.exp(-(x * x) / 6.5); const hF = (x, z) => { const e = env(x); return e * (.8 + .3 * ridge(x * .55 + 5, z * .5 + 1, 5)) + .1 * fbm(x, z) + .02; };
      g.add(terrain({ w: 14, d: D, nx: 200, nz: 66, h: hF, scale: 1.7, amp: .32, color: (x, z, y, s) => { const lee = smooth(-.1, .7, x + (fbm(x * 2, z * 2) - .5)); let c = mixC(mixC([.33, .54, .28], [.25, .45, .22], fbm(x * 2, z * 2)), mixC([.80, .71, .43], [.71, .58, .34], fbm(x * 2, z * 2)), lee); return mixC(c, [.52, .48, .44], Math.max(smooth(3.1, 3.7, y), smooth(1.9, 2.8, s) * .8)); }, layers: [{ c: 0x94693f, kind: 'soil', scale: 1.6, y: (x, z, t) => t - .22 }, { c: 0xa98d6c, kind: 'rock', scale: .8, amp: .3, y: () => -.85 }] }));
      const ok = (a, b) => (x, z) => hF(x, z) < 3.1 && x > a && x < b; const area = { z0: -D / 2 + .12, z1: D / 2 - .12, h: hF };
      const wet = scatter(300, { x0: -6.8, x1: -.3, ...area, ok: ok(-7, -.3), gap: .27, s: [.4, .62], seed: 2 }); g.add(plant('jungle', wet.filter(p => p.y < 1.5)), plant('conifer', wet.filter(p => p.y >= 1.5)));
      g.add(plant('dry', scatter(90, { x0: .7, x1: 6.8, ...area, gap: .3, s: [.6, 1.1], seed: 3 })), plant('shrub', scatter(26, { x0: 1, x1: 6.8, ...area, gap: .5, s: [.6, 1], seed: 4 })), plant('rock', scatter(20, { x0: 1, x1: 6.8, ...area, gap: .5, s: [.4, .8], seed: 5 })));
      const Z = D / 2 + .25; const path = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => { const x = -6.7 + i * 13.4 / 40; return v3(x, env(x) * 1.03 + .6, Z); })); const sub = (a, b) => new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => path.getPointAt(lerp(a, b, i / 39))));
      ribbon(api, sub(0, .485), { color: 0x4aa8ff, width: .3, speed: .8, up: v3(0, 0, 1), parent: g }); ribbon(api, sub(.515, 1), { color: 0xff7a35, width: .3, speed: .8, up: v3(0, 0, 1), parent: g });
      const parcel = new THREE.Mesh(new THREE.SphereGeometry(.3, 32, 24), new THREE.MeshStandardMaterial({ color: 0x9fd0ff, roughness: .25, emissive: 0x000000 })); g.add(parcel); const pl = api.label('', { cls: 'big', pos: v3(0, .62, 0), parent: parcel, prio: 6 });
      [[-2.9, 3.55, .7, 2.6, .5], [-1.6, 4.3, -.2, 2.2, .3], [-3.6, 3.7, -1, 2, .4]].forEach(([x, y, z, w, d], i) => { const c = cloud({ w, h: .8, d: 1.3, n: 26, dark: d, seed: i + 5 }); c.position.set(x, y, z); g.add(c); });
      const rain = precip(api, { w: 3.6, d: 3.4, h: 3.4, n: 240, floor: (x, z) => hF(x - 2.9, z) - .1 }); rain.position.set(-2.9, .1, .1); g.add(rain);
      api.label('Sườn đón gió: mát, mưa', { cls: 'cold', pos: v3(-5.2, 3.3, 1.6), parent: g }); api.label('Sườn khuất gió: khô, nóng', { cls: 'warm', pos: v3(4.7, 3.3, 1.6), parent: g });
      api.label('Đỉnh núi 2 000 m', { cls: 'sm', pos: v3(.4, 5.1, 0), from: v3(.1, 4.15, 0), parent: g }); api.label('Gió ➜', { cls: 'big', pos: v3(-6.6, 1.35, 1.6), parent: g });
      state.foehnS = 0; state.foehnAuto = true;
      const update = s => {
        const p = path.getPointAt(s); parcel.position.copy(p); let h, T; if (s <= .5) { h = 2000 * s / .5; T = 25 - .6 * h / 100; } else { h = 2000 * (1 - (s - .5) / .5); T = 13 + (2000 - h) / 100; }
        const hot = clamp((T - 13) / 20); parcel.material.color.setRGB(.35 + hot * .65, .68 - hot * .33, 1 - hot * .82); const tx = `${T.toFixed(1).replace('.', ',')} °C`; if (pl._x0 !== tx) { pl._x0 = tx; pl.element.textContent = tx; }
        if (state.current === 'foehn') api.readout(`<b>Khối khí</b><br>Độ cao: <b>${Math.round(h)} m</b><br>Nhiệt độ: <b>${tx}</b><br>${s < .5 ? 'Đi lên sườn đón gió: −0,6 °C/100 m, hơi nước ngưng tụ → mưa' : 'Đi xuống sườn khuất gió: +1 °C/100 m, không khí khô'}`);
        if (s > .97) api.done('foehn');
      };
      state.foehnUpdate = update; api.onTick(dt => { if (state.current !== 'foehn') return; if (state.foehnAuto && dt) state.foehnS = (state.foehnS + dt * .05) % 1; update(state.foehnS); });
    }

    // ===================== ĐIỀU KHIỂN & CHUYỂN CẢNH =====================
    const ctlBox = api.controlsBox;
    const sections = {};
    const sec = name => { const d = document.createElement('div'); ctlBox.append(d); sections[name] = d; return d; };
    // khí áp: bật hoàn lưu thẳng đứng
    api.controlsBox = sec('pressure'); api.heading('Tuỳ chọn');
    api.toggle('cells', 'Hoàn lưu thẳng đứng (3 vòng)', false, v => { cells.visible = v; });
    api.controlsBox = sec('winds'); api.heading('Tuỳ chọn');
    api.toggle('beltsInWinds', 'Hiện các đai khí áp', true, v => { state.beltsInWinds = v; if (state.current === 'globe' && state.overlay === 'winds') overlays.pressure.visible = v; });
    api.toggle('spin', 'Trái Đất tự quay', true, v => { state.globeSpin = v; });
    api.controlsBox = sec('monsoon'); api.heading('Mùa');
    const seen = new Set();
    api.choice('season', '', [{ v: 'summer', t: '☀ Mùa hạ' }, { v: 'winter', t: '❄ Mùa đông' }], 'summer', v => { mSummer.visible = v === 'summer'; mWinter.visible = v === 'winter'; seen.add(v); if (seen.size === 2) api.done('monsoon'); });
    api.controlsBox = sec('coast'); api.heading('Thời điểm');
    api.choice('dn', '', [{ v: 'day', t: '☀ Ban ngày' }, { v: 'night', t: '☾ Ban đêm' }], 'day', v => state.setDayNight(v));
    api.controlsBox = sec('foehn'); api.heading('Khối khí');
    api.toggle('foehnAuto', 'Tự chạy', true, v => { state.foehnAuto = v; });
    api.slider('foehnPos', 'Vị trí khối khí', { min: 0, max: 1, step: .01, value: 0, format: v => v < .5 ? 'sườn đón gió' : v < .52 ? 'đỉnh núi' : 'sườn khuất gió' }, v => { state.foehnS = v; if (state.ready && state.foehnAuto) api.set('foehnAuto', false); state.foehnUpdate?.(v); });
    api.controlsBox = ctlBox;

    state.show = (name, overlay) => {
      state.current = name; state.overlay = overlay; const dayScene = name === 'coast' || name === 'foehn'; dome.visible = dayScene; stars.visible = !dayScene; if (name !== 'coast') { sun.intensity = 2.3; sun.color.set(0xffffff); dome.userData.set(0x3f8fd8, 0x9ccdf0, 0xdceef8); dome.material.uniforms.g.value.set(0x92bcd9); } api.noShadow = false; sun.castShadow = dayScene; if (globe.userData.clouds) globe.userData.clouds.visible = overlay === 'pressure' || overlay === 'winds'; globe.userData.clouds.material.opacity = .45;
      for (const [k, g] of Object.entries(groups)) g.visible = k === name;
      for (const [k, o] of Object.entries(overlays)) o.visible = k === overlay;
      overlays.temp.userData.rays.visible = overlay === 'temp';
      for (const [k, g] of Object.entries(statics)) g.visible = k === overlay || (k === 'pressure' && overlay === 'winds' && state.beltsInWinds !== false);
      if (overlay === 'winds') overlays.pressure.visible = state.beltsInWinds !== false;
      if (overlay === 'winds' || overlay === 'pressure') cells.visible = overlay === 'pressure' ? !!api.get('cells') : false;
      if (overlay !== 'monsoon') state.globeSpin = api.get('spin') !== false;
      for (const [k, d] of Object.entries(sections)) d.style.display = (k === overlay || k === name) ? '' : 'none';
      if (name !== 'foehn') api.readout(null);
      const leg = {
        pressure: [{ c: '#ff5a5a', t: 'Đai áp thấp (−)' }, { c: '#4fa3ff', t: 'Đai áp cao (+)' }],
        winds: [{ c: '#ff6a3d', t: 'Gió Mậu dịch' }, { c: '#3ea0ff', t: 'Gió Tây ôn đới' }, { c: '#e8eef5', t: 'Gió Đông cực' }],
        temp: [{ c: '#ff6a3a', t: 'Nóng' }, { c: '#e0d070', t: 'Ấm' }, { c: '#3a7ee0', t: 'Lạnh' }],
        rain: [{ c: '#2869f0', t: 'Mưa nhiều' }, { c: '#f0e1a0', t: 'Mưa ít' }],
        monsoon: [{ c: '#31d07f', t: 'Gió mùa hạ' }, { c: '#8ec5ff', t: 'Gió mùa đông' }],
      }[overlay] || null;
      api.legend(leg);
      if (name === 'coast') state.setDayNight(api.get('dn') || 'day');
    };
    state.show('layers'); state.ready = true;
  },
};
