// 3D-16 · Bài 16 – Thực hành: Phân tích phân bố đất và sinh vật trên thế giới
import { THREE, latLonToVec3, makeGlobe, starfield } from '../core.js?v=20261223k';
import { earthTexture } from '../earth.js?v=20261223k';
import { ribbon } from '../gfx.js?v=20261223k';

// Các kiểu thảm thực vật chính và nhóm đất tương ứng (sơ đồ khái quát theo SGK)
const Z = [
  { k: 'ice', veg: 'Hoang mạc lạnh, băng tuyết', soil: 'Hầu như không có đất', cv: [238, 244, 249], cs: [238, 244, 249] },
  { k: 'tun', veg: 'Đài nguyên', soil: 'Đất đài nguyên', cv: [170, 178, 150], cs: [156, 146, 134] },
  { k: 'tai', veg: 'Rừng lá kim (tai-ga)', soil: 'Đất pốt-dôn', cv: [48, 108, 84], cs: [196, 188, 170] },
  { k: 'bro', veg: 'Rừng lá rộng và rừng hỗn hợp ôn đới', soil: 'Đất nâu và xám rừng lá rộng ôn đới', cv: [104, 166, 82], cs: [150, 112, 76] },
  { k: 'ste', veg: 'Thảo nguyên, cây bụi chịu hạn và đồng cỏ núi cao', soil: 'Đất đen, hạt dẻ thảo nguyên', cv: [206, 212, 118], cs: [66, 56, 50] },
  { k: 'med', veg: 'Rừng và cây bụi lá cứng cận nhiệt', soil: 'Đất nâu đỏ rừng và cây bụi lá cứng', cv: [150, 150, 66], cs: [170, 92, 60] },
  { k: 'sub', veg: 'Rừng cận nhiệt ẩm', soil: 'Đất đỏ vàng cận nhiệt ẩm', cv: [66, 150, 104], cs: [222, 150, 72] },
  { k: 'des', veg: 'Hoang mạc, bán hoang mạc', soil: 'Đất xám hoang mạc, bán hoang mạc', cv: [236, 206, 140], cs: [222, 212, 184] },
  { k: 'sav', veg: 'Xa van, cây bụi', soil: 'Đất đỏ, nâu đỏ xa van', cv: [206, 180, 72], cs: [186, 80, 54] },
  { k: 'tro', veg: 'Rừng nhiệt đới, xích đạo', soil: 'Đất đỏ vàng (feralit), đất đen nhiệt đới', cv: [24, 112, 50], cs: [226, 104, 44] },
];
const ZK = Object.fromEntries(Z.map(z => [z.k, z]));
export default {
  id: '3D-16', code: 'DL10.B16', title: 'Thực hành: Phân bố đất và sinh vật trên thế giới',
  objectives: [
    { c: 'DL10.06.04', t: 'Phân tích sơ đồ, bản đồ phân bố các nhóm đất và sinh vật trên thế giới' },
    { c: 'DL10.06.03', t: 'Các nhân tố ảnh hưởng đến sự phân bố của sinh vật' },
    { c: 'DL10.07.03', t: 'Quy luật địa đới' },
  ],
  sources: [
    { t: 'Olson et al. (2001), Terrestrial Ecoregions of the World – WWF (sơ đồ đã khái quát hoá, Việt hoá)', u: 'https://www.worldwildlife.org/publications/terrestrial-ecoregions-of-the-world' },
    { t: 'FAO/UNESCO – Digital Soil Map of the World', u: 'https://www.fao.org/soils-portal/data-hub/soil-maps-and-databases/faounesco-soil-map-of-the-world/en/' },
    { t: 'SGK Địa lí 10 – Kết nối tri thức, Bài 16', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  view: { pos: [0, 1.2, 3.4], target: [0, 0, 0] },
  steps: [
    { title: 'Hai bản đồ, một quy luật', html: '<p>Quả địa cầu thể hiện <b>các kiểu thảm thực vật</b> chính. Chuyển sang lớp <b>Nhóm đất</b> để thấy mỗi kiểu thảm thực vật đi cùng một nhóm đất đặc trưng.</p><div class="tip">Bấm vào tên các đới trên quả địa cầu để xem cặp thảm thực vật – đất.</div>',
      enter: a => { a.state.layer('veg'); a.state.face(15, 20); } },
    { title: 'Từ xích đạo về cực', html: '<p>Theo kinh tuyến 20°Đ (châu Phi – châu Âu), đi từ xích đạo lên phía bắc lần lượt gặp:</p><ol><li>Rừng nhiệt đới, xích đạo – đất đỏ vàng (feralit)</li><li>Xa van – đất đỏ, nâu đỏ xa van</li><li>Hoang mạc – đất xám hoang mạc</li><li>Rừng và cây bụi lá cứng cận nhiệt – đất nâu đỏ</li><li>Rừng lá rộng ôn đới – đất nâu và xám</li><li>Rừng lá kim – đất pốt-dôn</li><li>Đài nguyên – đất đài nguyên</li></ol><p>Đây là biểu hiện của <b>quy luật địa đới</b>: nhiệt và ẩm thay đổi theo vĩ độ.</p>',
      enter: a => { a.state.layer('veg'); a.state.transect(true); a.state.face(25, 20, 3.0); } },
    { title: 'Vì sao đất và sinh vật đi cùng nhau?', html: '<ul><li><b>Khí hậu</b> (nhiệt, ẩm) quyết định cả kiểu thảm thực vật lẫn quá trình hình thành đất.</li><li><b>Sinh vật</b> cung cấp chất hữu cơ, quyết định độ phì của đất; ngược lại đất nuôi dưỡng thực vật.</li><li>Vì vậy ranh giới các đới đất gần trùng ranh giới các kiểu thảm thực vật.</li></ul>',
      enter: a => { a.state.layer('soil'); a.state.transect(true); } },
    { title: 'Không chỉ theo vĩ độ', html: '<p>Cùng vĩ độ nhưng khác vị trí so với biển, thảm thực vật vẫn thay đổi (quy luật <b>địa ô</b>): ở khoảng 40°B tại Bắc Mỹ, từ đông sang tây có rừng lá rộng → thảo nguyên → hoang mạc → rừng ven Thái Bình Dương.</p><p>Hoang mạc lớn nằm ở chí tuyến và sâu trong lục địa (Xa-ha-ra, Ả Rập, Trung Á), nơi khô hạn quanh năm.</p>',
      enter: a => { a.state.layer('veg'); a.state.transect(false); a.state.face(-100, 35); } },
    { title: 'Việt Nam ở đâu?', html: '<p>Việt Nam nằm trong vùng nội chí tuyến, khí hậu nhiệt đới ẩm gió mùa → thảm thực vật chủ yếu là <b>rừng nhiệt đới</b>, đất chủ yếu là <b>đất đỏ vàng (feralit)</b>. Ở miền núi cao xuất hiện rừng cận nhiệt và đất mùn trên núi (quy luật đai cao).</p>',
      enter: a => { a.state.layer('soil'); a.state.face(106, 16, 2.6); } },
  ],
  tasks: [
    { id: 'soil', text: 'Chuyển sang lớp <b>Nhóm đất</b>.' },
    { id: 'z3', text: 'Bấm vào <b>3 đới</b> khác nhau để xem cặp thảm thực vật – đất.' },
    { id: 'tr', text: 'Bật <b>tuyến cắt 20°Đ</b> từ xích đạo lên Bắc Âu.' },
    { id: 'vn', text: 'Tìm và bấm vào <b>Việt Nam</b>.' },
  ],

  async setup(api) {
    const { scene, state } = api; starfield(scene);
    const [tv, ts] = await Promise.all([earthTexture({ mode: 'veg' }), earthTexture({ mode: 'soil' })]); const TEX = { veg: tv, soil: ts };
    const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(3, 2.4, 4); dl.userData.noShadow = true; const fl = new THREE.DirectionalLight(0xcfe2ff, .8); fl.position.set(-4, 1, -3); scene.add(dl, fl, new THREE.AmbientLight(0xffffff, .75)); api.noShadow = true;
    const spinG = new THREE.Group(); scene.add(spinG); state.root = spinG;
    const globe = makeGlobe(api, { radius: 1, texture: tv, lines: [0, 23.45, -23.45] }); spinG.add(globe); const mats = []; globe.traverse(o => { if (o.material?.map === tv) mats.push(o.material); });
    const gc = { center: new THREE.Vector3(), radius: 1 };
    // tuyến cắt 20°Đ
    const trG = new THREE.Group(); spinG.add(trG); { const pts = []; for (let la = -2; la <= 71; la += 2) pts.push(latLonToVec3(la, 20, 1.008)); ribbon(api, new THREE.CatmullRomCurve3(pts), { up: 'sphere', color: 0xffd23f, width: .05, speed: .35, parent: trG }); }
    const TR = [[3, 'tro'], [11, 'sav'], [24, 'des'], [36, 'med'], [48, 'bro'], [60, 'tai'], [69, 'tun']];
    TR.forEach(([la, k], i) => api.label(`${i + 1}`, { cls: 'sm warm', pos: latLonToVec3(la, 20, 1.03), parent: trG, globe: gc, prio: 4, onClick: { title: `${i + 1}. ${ZK[k].veg}`, html: `Đất tương ứng: <b>${ZK[k].soil}</b>.`, id: 'tr-' + k } }));
    // nhãn các đới
    const seen = new Set();
    const zoneLbl = (k, la, lo) => api.label(ZK[k].veg, { cls: 'sm', pos: latLonToVec3(la, lo, 1.02), parent: spinG, globe: gc, onClick: () => ({ title: ZK[k].veg, html: `<p>Nhóm đất tương ứng: <b>${ZK[k].soil}</b>.</p><p class="muted">Bấm nút <b>Nhóm đất</b> để thấy vùng đất này trên bản đồ.</p>`, id: 'z-' + k, onPick: () => { seen.add(k); if (seen.size >= 3) api.done('z3'); } }) });
    [['tro', -4, -62], ['tro', 0, 23], ['sav', -9, 29], ['sav', 12, 0], ['des', 23, 10], ['des', -25, 130], ['med', 38, -4], ['sub', 29, 112], ['sub', 33, -86], ['ste', 48, 68], ['ste', 43, -103], ['bro', 50, 12], ['bro', 41, -77], ['tai', 61, 100], ['tai', 56, -105], ['tun', 71, 90], ['tun', 68, -105], ['ice', 74, -40], ['ice', -80, 60]].forEach(a => zoneLbl(...a));
    api.label('Việt Nam', { cls: 'warm', prio: 5, pos: latLonToVec3(16, 107.5, 1.02), parent: spinG, globe: gc, onClick: { title: 'Việt Nam', html: 'Rừng nhiệt đới ẩm gió mùa trên <b>đất đỏ vàng (feralit)</b>; vùng núi cao có rừng cận nhiệt và đất mùn núi cao.', id: 'vn', onPick: () => api.done('vn') } });
    // điều khiển
    const legend = key => api.legend(Z.map(z => ({ c: `rgb(${(key === 'veg' ? z.cv : z.cs).join(',')})`, t: key === 'veg' ? z.veg : z.soil })));
    const quiet = f => { state.fromStep = true; f(); state.fromStep = false; };
    state.layer = key => quiet(() => api.set('layer', key));
    state.transect = v => quiet(() => api.set('tr', v));
    state.face = (lon, lat, dist = 3.4) => { api.set('spin', false); const p = latLonToVec3(lat, lon, dist).applyAxisAngle(new THREE.Vector3(0, 1, 0), spinG.rotation.y); api.fly([p.x, p.y, p.z], [0, 0, 0]); };
    api.heading('Lớp bản đồ');
    api.choice('layer', '', [{ v: 'veg', t: 'Thảm thực vật' }, { v: 'soil', t: 'Nhóm đất' }], 'veg', v => { mats.forEach(m => { m.map = TEX[v]; m.needsUpdate = true; }); legend(v); if (v === 'soil' && !state.fromStep) api.done('soil'); });
    api.toggle('tr', 'Tuyến cắt theo kinh tuyến 20°Đ', false, v => { trG.visible = v; if (v && !state.fromStep) api.done('tr'); });
    api.toggle('spin', 'Tự xoay quả địa cầu', true, v => (state.spin = v));
    api.onTick(dt => { if (state.spin) spinG.rotation.y += dt * .05; const c = api.camera.position; dl.position.set(c.x * 1.2 + c.z * .7, c.y + 1.6, c.z * 1.2 - c.x * .7); });
    legend('veg');
  },
};
