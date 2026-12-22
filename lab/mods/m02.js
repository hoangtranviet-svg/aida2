// 3D-02 · Bài 2 – Một số phương pháp biểu hiện các đối tượng địa lí trên bản đồ
import { THREE } from '../core.js?v=20261223c';
import { FRAME, VN, ZONES, DOTS } from '../vnmap.js?v=20261223c';
import { loadTex } from '../earth.js?v=20261223c';
import { v3, sunlight, ribbon } from '../gfx.js?v=20261223c';
import { rbox, boxM, cylM } from '../kit.js?v=20261223c';

const K = .9; // 1° ≈ 0,9 đơn vị mô hình
const P = (lat, lon, y = 0) => new THREE.Vector3((lon - 106) * K, y, -(lat - 16) * K);
const SYMBOLS = [
  ['tdien', 'Thuỷ điện Hoà Bình', 20.81, 105.33], ['tdien', 'Thuỷ điện Sơn La', 21.45, 103.98], ['tdien', 'Thuỷ điện Y-a-ly', 14.22, 107.83],
  ['ndien', 'Nhiệt điện Phả Lại', 21.11, 106.3], ['ndien', 'Nhiệt điện Phú Mỹ', 10.6, 107.05],
  ['than', 'Mỏ than Quảng Ninh', 21.02, 107.25], ['dau', 'Mỏ dầu Bạch Hổ', 9.75, 107.95],
  ['bay', 'Sân bay quốc tế Nội Bài', 21.22, 105.81], ['bay', 'Sân bay quốc tế Đà Nẵng', 16.05, 108.2], ['bay', 'Sân bay quốc tế Tân Sơn Nhất', 10.82, 106.66],
];
const SYM_STYLE = { tdien: [0x2f86d8, 'Nhà máy thuỷ điện'], ndien: [0xe0502a, 'Nhà máy nhiệt điện'], than: [0x2a2a2a, 'Khai thác than'], dau: [0x7a3fa0, 'Khai thác dầu khí'], bay: [0xf2c12e, 'Sân bay quốc tế'] };
const AREAS = [
  ['Vùng trồng lúa (Đồng bằng sông Hồng)', 20.75, 106.2, .7, 0xf0d34a], ['Vùng trồng lúa (Đồng bằng sông Cửu Long)', 10.0, 105.6, 1.25, 0xf0d34a],
  ['Vùng trồng cà phê (Tây Nguyên)', 12.8, 108.1, 1.0, 0x8a4a2a], ['Vùng trồng chè (Trung du và miền núi Bắc Bộ)', 21.7, 105.0, .8, 0x3aa05a],
];
// dân số các vùng (triệu người, làm tròn – Niên giám thống kê; dùng để minh hoạ phương pháp bản đồ – biểu đồ)
const REGIONS = [['Trung du và miền núi Bắc Bộ', 21.8, 104.6, 13], ['Đồng bằng sông Hồng', 20.9, 106.1, 23], ['Bắc Trung Bộ và DH miền Trung', 16.5, 107.4, 20], ['Tây Nguyên', 13.2, 108.0, 6], ['Đông Nam Bộ', 11.2, 106.7, 19], ['Đồng bằng sông Cửu Long', 9.9, 105.5, 17]];

export default {
  id: '3D-02', code: 'DL10.B02', title: 'Các phương pháp biểu hiện trên bản đồ',
  objectives: [{ c: 'DL10.01.01', t: 'Phân biệt một số phương pháp biểu hiện các đối tượng địa lí trên bản đồ' }, { c: 'DL10.01.02', t: 'Sử dụng bản đồ trong học tập và đời sống' }],
  sources: [
    { t: 'ICA – International Cartographic Association: Cartographic methods', u: 'https://icaci.org/' },
    { t: 'SGK Địa lí 10 – KNTT, Bài 2 (Hình 2.1 – 2.5)', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Đường biên giới phần đất liền đã giản lược. Bản đồ minh hoạ phương pháp biểu hiện, không dùng để tra cứu ranh giới. Vị trí các đối tượng là gần đúng.',
  view: { pos: [3, 12, 12], target: [0, 0, 0] },
  steps: [
    { title: 'Bản đồ và lưới kinh, vĩ tuyến', html: '<p>Bản đồ thể hiện các đối tượng địa lí bằng hệ thống kí hiệu. Mọi vị trí được xác định nhờ <b>toạ độ địa lí</b> (vĩ độ, kinh độ).</p><div class="tip">Bấm vào bất kì điểm nào trên đất liền để đọc toạ độ. Thử tìm toạ độ của Hà Nội.</div>',
      enter: a => { a.state.layer('none'); a.fly([2.6, 15.2, 12.4], [2.2, 0, .6]); } },
    { title: 'Phương pháp kí hiệu', html: '<p>Dùng các <b>kí hiệu</b> (hình học, chữ, tượng hình) đặt <b>đúng vị trí</b> của đối tượng để thể hiện các đối tượng phân bố theo <b>điểm cụ thể</b>: nhà máy, mỏ khoáng sản, sân bay…</p><p>Thể hiện được: vị trí, số lượng, cấu trúc, chất lượng (qua hình dạng, màu, kích thước kí hiệu).</p>',
      enter: a => { a.state.layer('kihieu'); a.fly([3.6, 13.4, 11], [1.7, 0, .3]); } },
    { title: 'Phương pháp kí hiệu đường chuyển động', html: '<p>Dùng <b>mũi tên</b> để thể hiện <b>sự di chuyển</b> của đối tượng: gió, bão, dòng biển, luồng di dân, hàng hoá…</p><p>Thể hiện được: hướng di chuyển, khối lượng, tốc độ (qua độ dài, độ rộng, màu của mũi tên).</p>',
      enter: a => { a.state.layer('chuyendong'); a.fly([3, 14.6, 12], [2.2, 0, .6]); } },
    { title: 'Phương pháp chấm điểm', html: '<p>Dùng các <b>điểm chấm</b> có giá trị như nhau để thể hiện đối tượng <b>phân bố phân tán, lẻ tẻ</b> (dân cư, gia súc…). Mỗi chấm ứng với một số lượng nhất định.</p><p>Nơi chấm dày → đối tượng tập trung đông.</p>',
      enter: a => { a.state.layer('chamdiem'); a.fly([2.4, 14.4, 10], [1.6, 0, .5]); } },
    { title: 'Phương pháp khoanh vùng', html: '<p>Dùng <b>đường viền, màu sắc, kí hiệu</b> để khoanh lại vùng phân bố của đối tượng <b>không phân bố khắp lãnh thổ</b> mà chỉ ở từng vùng (vùng trồng lúa, cà phê, chè…).</p>',
      enter: a => { a.state.layer('khoanhvung'); a.fly([2.6, 14.2, 10.6], [1.4, 0, .5]); } },
    { title: 'Phương pháp bản đồ – biểu đồ', html: '<p>Dùng <b>biểu đồ</b> (cột, tròn…) đặt trong từng đơn vị lãnh thổ để thể hiện <b>giá trị tổng cộng</b> của đối tượng ở đơn vị đó (dân số, sản lượng…).</p><div class="tip">Chiều cao cột ứng với dân số mỗi vùng. Bấm vào cột để đọc số liệu.</div>',
      enter: a => { a.state.layer('bando'); a.fly([6, 9.6, 13.4], [1.4, .6, 0]); } },
  ],
  tasks: [
    { id: 'hanoi', text: 'Bấm vào bản đồ để tìm <b>toạ độ Hà Nội</b> (khoảng 21°B, 105,8°Đ).' },
    { id: 'sym', text: 'Bấm vào kí hiệu <b>nhà máy thuỷ điện</b> trên sông Đà.' },
    { id: 'storm', text: 'Bấm vào mũi tên <b>đường đi của bão</b>.' },
    { id: 'region', text: 'Ở phương pháp bản đồ – biểu đồ, tìm vùng <b>đông dân nhất</b>.' },
    { id: 'islands', text: 'Tìm <b>quần đảo Hoàng Sa</b> và <b>quần đảo Trường Sa</b>.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    sunlight(api, { pos: [-6, 14, 7], power: 2.3, area: 15 }); scene.background = new THREE.Color(0xdcebf4);
    // nền bản đồ: biển, các nước xung quanh (phẳng) và phần đất liền Việt Nam nổi khối, tô màu theo độ cao
    const [tb, tr] = await Promise.all([loadTex('vn_base'), loadTex('vn_relief')]); const [L0, L1, A0, A1] = FRAME, W = (L1 - L0) * K, H = (A1 - A0) * K, C0 = P((A0 + A1) / 2, (L0 + L1) / 2);
    const frame = rbox(W + .7, .3, H + .7, 0x9a744c, [C0.x, -.2, C0.z], { r: .08, rough: .55 }); scene.add(frame);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tb, roughness: .85 })); sea.position.set(C0.x, -.03, C0.z); scene.add(sea);
    api.label('Biển Đông', { cls: 'cold big', pos: P(13.6, 112.6, .1) });
    const line = (a, b, w = .014) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.BoxGeometry(d.length(), .006, w), new THREE.MeshBasicMaterial({ color: 0x4f7088, transparent: true, opacity: .42 })); m.position.copy(a).add(b).multiplyScalar(.5); m.rotation.y = -Math.atan2(d.z, d.x); m.userData.noShadow = true; scene.add(m); };
    for (let lat = 8; lat <= 24; lat += 2) { line(P(lat, L0, -.015), P(lat, L1, -.015)); api.label(`${lat}°B`, { cls: 'sm plain', pos: P(lat, L0 - .75, .05) }); }
    for (let lon = 100; lon <= 118; lon += 2) { line(P(A0, lon, -.015), P(A1, lon, -.015)); api.label(`${lon}°Đ`, { cls: 'sm plain', pos: P(A0 - .75, lon, .05) }); }
    const TOP = .22, uv = g => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) / K + 106 - L0) / (L1 - L0), (p.getY(i) / K + 16 - A0) / (A1 - A0)); return g; };
    const shapeOf = r => new THREE.Shape(r.map(([lo, la]) => new THREE.Vector2((lo - 106) * K, (la - 16) * K)));
    const land = new THREE.Mesh(uv(new THREE.ExtrudeGeometry(VN.map(shapeOf), { depth: TOP, bevelEnabled: false })), [new THREE.MeshStandardMaterial({ map: tr, roughness: .9 }), new THREE.MeshStandardMaterial({ color: 0xb98d5a, roughness: .9 })]); land.rotation.x = -Math.PI / 2; scene.add(land);
    api.hotspot(land, pt => { const lon = pt.x / K + 106, lat = -pt.z / K + 16; const near = Math.hypot(lat - 21.03, lon - 105.85) < .45; if (near) api.done('hanoi');
      return { title: 'Toạ độ địa lí', html: `Vĩ độ: <b>${lat.toFixed(2).replace('.', ',')}°B</b><br>Kinh độ: <b>${lon.toFixed(2).replace('.', ',')}°Đ</b>${near ? '<br>→ Đây là khu vực <b>Hà Nội</b>.' : ''}`, id: 'coord' }; });
    const cityL = []; const cityDot = (n, la, lo, big) => { const m = new THREE.Group(); m.add(cylM(big ? .1 : .07, big ? .1 : .07, .05, 0xffffff, [0, 0, 0]), cylM(big ? .066 : .044, big ? .066 : .044, .07, 0xd3222c, [0, 0, 0])); m.position.copy(P(la, lo, TOP + .02)); scene.add(m); const p = P(la, lo, TOP + .32); cityL.push(api.label(n, { cls: 'sm', pos: p, from: P(la, lo, TOP + .05) })); };
    cityDot('Hà Nội', 21.03, 105.85, true); cityDot('TP Hồ Chí Minh', 10.82, 106.63, true); cityDot('Đà Nẵng', 16.05, 108.2); cityDot('Huế', 16.46, 107.59);
    // quần đảo: toạ độ gần đúng của các đảo, bãi chính
    const isl = (n, la, lo, pts) => { const g = new THREE.Group(); pts.forEach(([a, b, big], i) => { const r = big ? .085 : .055; const re = new THREE.Mesh(new THREE.CylinderGeometry(r * 2, r * 2.1, .02, 24), new THREE.MeshStandardMaterial({ color: 0x8fe0dc, roughness: .5 })), sd = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.25, .05, 20), new THREE.MeshStandardMaterial({ color: 0xf3e2b0 })), gr = new THREE.Mesh(new THREE.SphereGeometry(r * .72, 16, 8, 0, 6.3, 0, 1.4), new THREE.MeshStandardMaterial({ color: 0x5fa347 })); const q = P(a, b, 0); re.position.copy(q); sd.position.copy(q).y = .02; gr.position.copy(q).y = .02; g.add(re, sd, gr); }); scene.add(g);
      const info = { title: n, html: n.includes('Hoàng') ? 'Đặc khu Hoàng Sa, thành phố Đà Nẵng (trước tháng 7/2025 là huyện đảo Hoàng Sa).' : 'Đặc khu Trường Sa, tỉnh Khánh Hoà (trước tháng 7/2025 là huyện đảo Trường Sa).', id: n, onPick: () => { state.isl.add(n); if (state.isl.size === 2) api.done('islands'); } };
      api.hotspot(g, info); api.label(n, { cls: 'sm', prio: 4, pos: P(la, lo, .2), onClick: info }); };
    state.isl = new Set();
    isl('Quần đảo Hoàng Sa (Việt Nam)', 17.35, 112, [[16.83, 112.33, 1], [16.97, 112.32], [16.96, 112.21], [16.67, 112.73, 1], [16.53, 111.61, 1], [16.45, 111.72], [16.44, 111.59], [16.51, 111.51], [16.06, 111.77], [15.78, 111.2, 1], [16.58, 111.68], [16.33, 112.0]]);
    isl('Quần đảo Trường Sa (Việt Nam)', 12.1, 114.2, [[8.65, 111.92, 1], [11.43, 114.33, 1], [11.05, 114.28], [10.18, 114.37, 1], [10.38, 114.48], [10.38, 114.37], [9.89, 114.33, 1], [9.9, 114.57], [8.97, 113.7, 1], [7.89, 112.92, 1], [8.85, 112.22], [8.87, 112.83], [10.73, 115.8], [10.9, 114.08], [9.72, 114.28], [7.98, 112.5], [8.12, 111.97], [10.21, 114.22]]);
    [[20.13, 107.73], [17.16, 107.34], [15.38, 109.12], [10.52, 108.94], [8.69, 106.61]].forEach(([a, b]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .05, 16), new THREE.MeshStandardMaterial({ color: 0xa8cf86 })); m.position.copy(P(a, b, .01)); scene.add(m); });
    // la bàn & thước tỉ lệ
    const cp = new THREE.Group(); cp.position.copy(P(22.9, 116.9, 0)); scene.add(cp); const ndl = (c, s) => { const sh = new THREE.Shape(); sh.moveTo(0, .72 * s); sh.lineTo(.17, 0); sh.lineTo(-.17, 0); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: c })); m.rotation.x = -Math.PI / 2; cp.add(m); }; ndl(0xd3222c, 1); ndl(0xf5f7f9, -1); cp.add(cylM(.9, .9, .02, 0x2d4a63, [0, -.01, 0], { seg: 48 })); api.label('B', { cls: 'sm', pos: P(24.1, 116.9, .15) });
    const km = K / 111.2, sb = new THREE.Group(); sb.position.copy(P(7.1, 109.4, .02)); scene.add(sb); [0, 1, 2, 3].forEach(i => sb.add(boxM(100 * km, .05, .1, i % 2 ? 0xffffff : 0x223344, [(i + .5) * 100 * km, 0, 0]))); api.label('0', { cls: 'sm plain', pos: P(7.6, 109.4, .05) }); api.label('200', { cls: 'sm plain', pos: P(7.6, 109.4 + 200 / 111.2, .05) }); api.label('400 km', { cls: 'sm plain', pos: P(7.6, 109.4 + 400 / 111.2 + .1, .05) });

    const layers = { kihieu: new THREE.Group(), chuyendong: new THREE.Group(), chamdiem: new THREE.Group(), khoanhvung: new THREE.Group(), bando: new THREE.Group() };
    Object.values(layers).forEach(g => scene.add(g));
    // 1. kí hiệu: biển tròn có hình tượng trưng, đặt đúng vị trí
    const icon = {}; Object.entries(SYM_STYLE).forEach(([t, [c]]) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); const hx = '#' + c.toString(16).padStart(6, '0'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); x.fillStyle = hx; x.beginPath(); x.arc(64, 64, 55, 0, 7); x.fill(); x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 8; x.lineCap = x.lineJoin = 'round'; x.beginPath();
      if (t === 'tdien') { for (let k = 0; k < 3; k++) { const y = 46 + k * 18; x.moveTo(30, y); x.bezierCurveTo(42, y - 13, 52, y + 13, 64, y); x.bezierCurveTo(76, y - 13, 86, y + 13, 98, y); } x.stroke(); }
      if (t === 'ndien') { x.moveTo(70, 26); x.lineTo(42, 70); x.lineTo(62, 70); x.lineTo(56, 102); x.lineTo(88, 56); x.lineTo(67, 56); x.closePath(); x.fill(); }
      if (t === 'than') { x.moveTo(36, 92); x.lineTo(80, 48); x.stroke(); x.beginPath(); x.arc(70, 58, 34, -1.9, .35); x.stroke(); }
      if (t === 'dau') { x.moveTo(64, 24); x.bezierCurveTo(74, 48, 92, 60, 92, 76); x.arc(64, 76, 28, 0, Math.PI); x.bezierCurveTo(36, 60, 54, 48, 64, 24); x.fill(); }
      if (t === 'bay') { x.fillStyle = '#28323c'; x.moveTo(64, 20); x.lineTo(72, 46); x.lineTo(106, 72); x.lineTo(106, 82); x.lineTo(72, 72); x.lineTo(70, 92); x.lineTo(82, 102); x.lineTo(82, 108); x.lineTo(64, 103); x.lineTo(46, 108); x.lineTo(46, 102); x.lineTo(58, 92); x.lineTo(56, 72); x.lineTo(22, 82); x.lineTo(22, 72); x.lineTo(56, 46); x.closePath(); x.fill(); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; icon[t] = [new THREE.MeshStandardMaterial({ color: 0xffffff }), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), new THREE.MeshStandardMaterial({ color: 0xffffff })]; });
    SYMBOLS.forEach(([t, n, la, lo]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .07, 40), icon[t]); m.rotation.y = Math.PI / 2; const o = new THREE.Group(); o.add(m); o.position.copy(P(la, lo, TOP + .05)); layers.kihieu.add(o);
      const info = { title: n, html: `Kí hiệu: <b>${SYM_STYLE[t][1]}</b>. Được đặt đúng vị trí đối tượng trên bản đồ.`, id: n, onPick: () => { if (n.includes('Hoà Bình') || n.includes('Sơn La')) api.done('sym'); } };
      api.hotspot(o, info); api.label(n, { cls: 'sm', pos: P(la, lo, TOP + .75), from: P(la, lo, TOP + .1), parent: layers.kihieu, onClick: info });
    });
    // 2. đường chuyển động
    const flow = (pts, col, n, info, w = .34) => { const c = new THREE.CatmullRomCurve3(pts.map(([la, lo]) => P(la, lo, .5))); const t = ribbon(api, c, { color: col, width: w, speed: .6, up: v3(0, 1, 0), parent: layers.chuyendong }); const end = c.getPointAt(1), d = c.getTangentAt(1); const sh = new THREE.Shape(); sh.moveTo(0, w * 1.5); sh.lineTo(w * 1.05, 0); sh.lineTo(-w * 1.05, 0); const hd = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, toneMapped: false })); hd.rotation.set(-Math.PI / 2, 0, Math.atan2(-d.x, -d.z)); hd.position.copy(end); layers.chuyendong.add(hd); api.hotspot(t, info); api.hotspot(hd, info); api.label(n, { cls: 'sm', pos: c.getPointAt(.3).add(v3(0, .55, 0)), from: c.getPointAt(.3), parent: layers.chuyendong, onClick: info }); };
    flow([[24.6, 111.5], [23.4, 109.4], [22, 107.6], [20.2, 105.9]], 0x3f7fd8, 'Gió mùa Đông Bắc', { title: 'Gió mùa Đông Bắc', html: 'Thổi vào nước ta từ tháng 11 đến tháng 4, lạnh và khô (nửa đầu mùa đông), gây mùa đông lạnh ở miền Bắc.', id: 'gmdb' });
    flow([[6.6, 100.8], [8.3, 103], [10.3, 105.2], [12.6, 107.6]], 0x2fa860, 'Gió mùa Tây Nam', { title: 'Gió mùa Tây Nam', html: 'Thổi vào nước ta từ tháng 5 đến tháng 10, nóng ẩm, gây mưa lớn cho Nam Bộ và Tây Nguyên.', id: 'gmtn' });
    flow([[12.6, 118], [14.3, 114.6], [16, 111], [17.3, 107.3]], 0xd62f2f, 'Đường đi của bão', { title: 'Đường đi của bão', html: 'Bão hình thành trên biển, di chuyển theo hướng mũi tên và đổ bộ vào đất liền. Mũi tên càng to thể hiện cường độ càng mạnh.', id: 'storm', onPick: () => api.done('storm') }, .5);
    // 3. chấm điểm: mỗi chấm 200 000 người, số chấm mỗi vùng tỉ lệ với dân số vùng
    { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.052, 14, 8, 0, 6.3, 0, 1.6), new THREE.MeshStandardMaterial({ color: 0xd3222c, roughness: .5 }), DOTS.length), m4 = new THREE.Matrix4(); DOTS.forEach(([lo, la], i) => { const p = P(la, lo, TOP); im.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)); }); layers.chamdiem.add(im);
      api.label('1 chấm = 200 000 người (minh hoạ)', { cls: 'sm', pos: P(9, 110.6, .1), parent: layers.chamdiem }); }
    // 4. khoanh vùng: nền màu mờ + đường viền
    const AZ = { 'Đồng bằng sông Hồng': 'lua1', 'Cửu Long': 'lua2', 'cà phê': 'cf', 'chè': 'che' };
    AREAS.forEach(([n, la, lo, , c]) => { const k = AZ[Object.keys(AZ).find(q => n.includes(q))]; ZONES[k].forEach(r => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(r)), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .72, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = TOP + .012; m.userData.noShadow = true; layers.khoanhvung.add(m); layers.khoanhvung.add(api.tube([...r, r[0]].map(([a, b]) => P(b, a, TOP + .02)), .022, new THREE.Color(c).multiplyScalar(.45).getHex(), { straight: true, seg: r.length * 3 })); });
      const info = { title: n, html: 'Ranh giới khái quát của vùng phân bố, dùng để minh hoạ phương pháp khoanh vùng.', id: 'kv-' + k }; api.label(n, { cls: 'sm', pos: P(la, lo + (k === 'cf' ? 3.6 : k === 'lua1' ? 3 : k === 'che' ? -3.2 : -2.6), .7), from: P(la, lo, TOP + .03), parent: layers.khoanhvung, onClick: info }); });
    // 5. bản đồ – biểu đồ
    REGIONS.forEach(([n, la, lo, v]) => { const h = v / 23 * 3; const o = new THREE.Group(); o.add(rbox(.42, h, .42, v === 23 ? 0xe4572e : 0x3f7fd8, [0, h / 2, 0], { r: .03, rough: .4 }), cylM(.36, .36, .03, 0xffffff, [0, .01, 0])); o.position.copy(P(la, lo, TOP)); layers.bando.add(o);
      const info = { title: n, html: `Dân số khoảng <b>${v} triệu người</b> (làm tròn).${v === 23 ? '<br>→ Vùng đông dân nhất.' : ''}`, id: n, onPick: () => { if (v === 23) api.done('region'); } };
      api.hotspot(o, info); api.label(`${v} tr`, { cls: 'sm', pos: P(la, lo, .55 + h), parent: layers.bando, onClick: info }); });
    api.label('Dân số các vùng (triệu người, làm tròn)', { cls: '', pos: P(8.3, 111, .2), parent: layers.bando });

    state.layer = v => { state.cur = v; cityL.forEach(l => (l.visible = ['none', 'chuyendong', 'bando'].includes(v))); for (const [k, g] of Object.entries(layers)) g.visible = k === v || state.all;
      api.legend(v === 'kihieu' ? Object.values(SYM_STYLE).map(([c, t]) => ({ c: '#' + c.toString(16).padStart(6, '0'), t })) : v === 'khoanhvung' ? [{ c: '#f0d34a', t: 'Lúa' }, { c: '#8a4a2a', t: 'Cà phê' }, { c: '#3aa05a', t: 'Chè' }] : v === 'chuyendong' ? [{ c: '#3f7fd8', t: 'Gió mùa Đông Bắc' }, { c: '#2fa860', t: 'Gió mùa Tây Nam' }, { c: '#d62f2f', t: 'Bão' }] : null); };
    api.heading('Lớp bản đồ');
    api.toggle('all', 'Hiện tất cả các phương pháp', false, v => { state.all = v; Object.values(layers).forEach(g => (g.visible = v || g.visible)); if (!v) state.layer(state.cur || 'none'); });
  },
};
