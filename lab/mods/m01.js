// 3D-01 · Bài 1 – Môn Địa lí với định hướng nghề nghiệp
import { THREE, vec, mat, boxM, cylM, rbox, mesh, building, ship, plane, sailboat, person, mountain, satellite, globe, collector } from '../kit.js?v=20261225k';
import { ribbon, cloud, plant, sunlight } from '../gfx.js?v=20261225k';

// nghề: [id, tên, nhóm (tn: tự nhiên, xh: kinh tế – xã hội, cn: công nghệ địa không gian), sở thích, mô tả]
const JOBS = [
  ['kt', 'Dự báo khí tượng – thuỷ văn', 'tn', 'nature', 'Theo dõi, dự báo thời tiết, bão, lũ; cần kiến thức khí quyển, thuỷ quyển (Bài 9 – 13). Làm việc ở các đài, trạm khí tượng thuỷ văn.'],
  ['mt', 'Quản lí tài nguyên – môi trường', 'tn', 'nature', 'Điều tra, bảo vệ đất, nước, rừng, biển; đánh giá tác động môi trường của dự án. Cần hiểu quy luật của vỏ địa lí (Bài 17 – 18).'],
  ['dc', 'Địa chất – khoáng sản', 'tn', 'nature', 'Khảo sát cấu tạo vỏ Trái Đất, tìm kiếm khoáng sản, cảnh báo sạt lở, động đất (Bài 4 – 8).'],
  ['qh', 'Quy hoạch đô thị và vùng', 'xh', 'people', 'Bố trí khu dân cư, khu công nghiệp, giao thông, cây xanh hợp lí trên lãnh thổ – vận dụng địa lí dân cư và kinh tế (Bài 19 – 37).'],
  ['dl', 'Du lịch – lữ hành', 'xh', 'people', 'Thiết kế tour, hướng dẫn viên, quản lí điểm du lịch; cần hiểu tài nguyên du lịch tự nhiên và văn hoá các vùng (Bài 36).'],
  ['lg', 'Logistics – giao thông vận tải', 'xh', 'people', 'Tổ chức tuyến vận chuyển hàng hoá, cảng biển, kho bãi; dựa trên vị trí địa lí và mạng lưới giao thông (Bài 34).'],
  ['gis', 'Hệ thông tin địa lí (GIS)', 'cn', 'tech', 'Thu thập, phân tích dữ liệu không gian bằng máy tính: bản đồ số, chỉ đường, quản lí đô thị thông minh (Bài 2 – 3).'],
  ['vt', 'Viễn thám – bản đồ số', 'cn', 'tech', 'Dùng ảnh vệ tinh, máy bay không người lái để theo dõi rừng, mùa màng, ngập lụt, đô thị hoá; thành lập bản đồ.'],
  ['gv', 'Giáo viên, nhà nghiên cứu địa lí', 'xh', 'people', 'Giảng dạy, nghiên cứu ở trường học, viện nghiên cứu; tư vấn chính sách phát triển bền vững.'],
];
const GROUP = { tn: ['Địa lí tự nhiên', 0x4fb3ff, 'cold'], xh: ['Địa lí kinh tế – xã hội', 0xffa24f, 'warm'], cn: ['Công nghệ địa không gian', 0x7ee0a8, ''] };

export default {
  id: '3D-01', code: 'DL10.B01', title: 'Môn Địa lí với định hướng nghề nghiệp',
  objectives: [
    { c: 'DL10.00.01', t: 'Đặc điểm cơ bản của môn Địa lí' },
    { c: 'DL10.00.02', t: 'Vai trò của môn Địa lí đối với đời sống' },
    { c: 'DL10.00.03', t: 'Ngành nghề liên quan đến kiến thức địa lí' },
  ],
  sources: [
    { t: 'SGK Địa lí 10 – Kết nối tri thức, Bài 1', u: 'https://hanhtrangso.nxbgd.vn/' },
    { t: 'Chương trình GDPT 2018 môn Địa lí (Thông tư 32/2018/TT-BGDĐT)', u: 'https://moet.gov.vn/' },
    { t: 'Esri – What is GIS?', u: 'https://www.esri.com/en-us/what-is-gis/overview' },
  ],
  note: 'Danh sách nghề là ví dụ tiêu biểu, không đầy đủ. Mô hình chỉ gợi ý định hướng; em nên tìm hiểu thêm chương trình đào tạo của các trường.',
  view: { pos: [0, 3.2, 11], target: [0, .2, 0] },
  steps: [
    { title: 'Địa lí học nghiên cứu gì?', html: '<p>Môn Địa lí ở trường phổ thông phản ánh khoa học Địa lí, gồm hai mảng lớn:</p><ul><li><b>Địa lí tự nhiên</b>: các thành phần tự nhiên (địa hình, khí hậu, nước, đất, sinh vật…).</li><li><b>Địa lí kinh tế – xã hội</b>: dân cư, các ngành kinh tế và sự phân bố của chúng.</li></ul><p>Vì vậy Địa lí có <b>tính tổng hợp</b>: kết nối kiến thức tự nhiên và xã hội.</p><div class="tip">Bấm vào hai vòng quỹ đạo màu xanh và màu cam.</div>',
      enter: a => { a.state.highlight(null); a.fly([0, 3.6, 10.6], [0, .2, 0]); } },
    { title: 'Đặc điểm của môn Địa lí', html: '<ul><li>Mang <b>tính tổng hợp</b>, liên quan nhiều môn: Vật lí, Hoá học, Sinh học, Lịch sử, Kinh tế…</li><li>Gắn với <b>lãnh thổ</b> cụ thể (từ địa phương, quốc gia đến toàn cầu) và luôn trả lời câu hỏi “ở đâu, vì sao ở đó”.</li><li>Có <b>tính thực tiễn</b> cao, sử dụng nhiều công cụ: bản đồ, biểu đồ, số liệu, GIS, ảnh vệ tinh.</li></ul>',
      enter: a => { a.state.highlight(null); a.fly([4, 4, 9], [0, .3, 0]); } },
    { title: 'Vai trò đối với đời sống', html: '<ul><li>Giúp giải thích các hiện tượng tự nhiên, kinh tế – xã hội xung quanh (vì sao có bão, vì sao dân cư tập trung ở đồng bằng…).</li><li>Hình thành kĩ năng đọc bản đồ, phân tích số liệu, tư duy không gian.</li><li>Giúp ứng xử phù hợp với môi trường, ứng phó thiên tai, biến đổi khí hậu.</li><li>Là nền tảng cho nhiều ngành nghề.</li></ul>',
      enter: a => { a.state.highlight(null); a.fly([-3, 2.5, 10], [0, .2, 0]); } },
    { title: 'Nghề nghiệp liên quan', html: '<p>Mỗi trạm quanh quả địa cầu là một nhóm nghề sử dụng kiến thức địa lí. Màu viền cho biết nghề gắn với mảng nào.</p><div class="tip">Bấm vào từng trạm để đọc mô tả. Thử chọn <b>sở thích</b> của em ở mục điều khiển: các nghề phù hợp sẽ sáng lên.</div>',
      enter: a => { a.fly([0, 5.6, 10.2], [0, .1, 0]); } },
  ],
  tasks: [
    { id: 'tn', text: 'Bấm vào một nghề thuộc mảng <b>Địa lí tự nhiên</b>.' },
    { id: 'xh', text: 'Bấm vào một nghề thuộc mảng <b>Địa lí kinh tế – xã hội</b>.' },
    { id: 'cn', text: 'Tìm nghề dùng <b>ảnh vệ tinh</b> để theo dõi rừng, ngập lụt.' },
    { id: 'pick', text: 'Chọn <b>sở thích</b> của em để xem các nghề phù hợp.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    sunlight(api, { pos: [6, 9, 9], power: 2.2, area: 9 }); const E = await globe(api, { mode: 'natural', radius: 1.6, spin: true });
    // hai vòng quỹ đạo: tự nhiên và kinh tế – xã hội
    const orbit = (R, col, rx, ry) => { const g = new THREE.Group(); g.rotation.set(rx, ry, 0); scene.add(g); const pts = Array.from({ length: 90 }, (_, i) => vec(Math.cos(i / 90 * 6.2832) * R, 0, Math.sin(i / 90 * 6.2832) * R)); const r = ribbon(api, new THREE.CatmullRomCurve3(pts, true), { color: col, width: .17, speed: .35, up: vec(0, 1, 0), taper: false, rep: 26, parent: g }); g.userData.noShadow = true; return r; };
    const ringN = orbit(2.25, 0x4fb3ff, .5, 0), ringS = orbit(2.6, 0xffa24f, -.8, .5);
    const rN = { title: 'Địa lí tự nhiên', html: 'Nghiên cứu các thành phần tự nhiên: thạch quyển, khí quyển, thuỷ quyển, thổ nhưỡng quyển, sinh quyển và quy luật của vỏ địa lí (Phần hai SGK).' };
    const rS = { title: 'Địa lí kinh tế – xã hội', html: 'Nghiên cứu dân cư, các nguồn lực, các ngành nông nghiệp, công nghiệp, dịch vụ và sự phân bố của chúng; phát triển bền vững (Phần ba SGK).' };
    api.hotspot(ringN, rN); api.hotspot(ringS, rS);
    api.label('Địa lí tự nhiên', { cls: 'cold', pos: vec(-1.9, 1.5, -1.2), onClick: rN });
    api.label('Địa lí kinh tế – xã hội', { cls: 'warm', pos: vec(2.3, 1.75, -1), onClick: rS });
    // các trạm nghề trên vòng tròn lớn
    const icon = id => {
      const g = new THREE.Group();
      const M = (c, r = .6) => mat(c, { rough: r });
      if (id === 'kt') { g.add(cylM(.018, .02, .62, 0xe8edf1, [-.12, .31, 0]), rbox(.2, .2, .2, 0xffffff, [-.12, .5, 0], { r: .02 })); for (let i = 0; i < 4; i++) g.add(boxM(.21, .012, .21, 0xc9d3db, [-.12, .43 + i * .045, 0])); g.add(cylM(.01, .01, .8, 0xe8edf1, [.2, .4, 0])); for (let i = 0; i < 3; i++) { const a = i * 2.094; g.add(mesh(new THREE.SphereGeometry(.04, 16, 10, 0, 3.14), 0xe4572e, [.2 + Math.cos(a) * .1, .8, Math.sin(a) * .1])); } const c = cloud({ w: .8, h: .28, d: .35, n: 12, seed: 5 }); c.position.set(-.02, 1.02, -.12); g.add(c); }
      else if (id === 'mt') { g.add(mountain({ r: .42, h: .34, seed: 4, n: 40 }), plant('broad', [{ x: -.2, y: .06, z: .12, s: .55 }, { x: .22, y: .05, z: .14, s: .5 }]), plant('conifer', [{ x: .1, y: .14, z: -.12, s: .62 }, { x: -.1, y: .16, z: -.14, s: .55 }, { x: .3, y: .03, z: -.08, s: .5 }])); }
      else if (id === 'dc') { [[0x5b4028, .1], [0xc4935a, .16], [0x8f8a86, .2]].reduce((y, [c, h]) => { g.add(rbox(.72, h, .56, c, [0, y - h / 2, 0], { r: .015 })); return y - h; }, .47); g.add(plant('grass', [-.28, -.14, 0, .16, .3].map((x, i) => ({ x, y: .47, z: (i % 2 - .5) * .3, s: .6 })))); [[-.12, .6, .16], [.02, .8, .2], [.15, .52, .14]].forEach(([x, h, r], i) => { const m = mesh(new THREE.ConeGeometry(r * .42, h * .5, 6), [0x7fd6f2, 0xa98bf0, 0x7fd6f2][i], [x, .47 + h * .25, .04], { rough: .12, metal: .1 }); m.rotation.z = (i - 1) * -.22; g.add(m); }); }
      else if (id === 'qh') { [[-.22, .55, -.1, 0xa9c4d6], [.02, .9, -.12, 0x8fb3cc], [.25, .42, -.06, 0xe5d3b3]].forEach(([x, h, z, c]) => { const b = building({ w: .2, h, d: .2, color: c }); b.position.set(x, 0, z); g.add(b); }); g.add(plant('broad', [-.28, -.1, .12, .3].map(x => ({ x, y: 0, z: .22, s: .3 })))); }
      else if (id === 'dl') { g.add(mesh(new THREE.CylinderGeometry(.4, .42, .04, 40), 0x4fb6e0, [0, .02, 0], { rough: .2 }), mesh(new THREE.SphereGeometry(.24, 24, 10, 0, 6.3, 0, 1.5), 0xeed9a2, [-.14, -.12, 0])); g.add(plant('palm', [{ x: -.18, y: .1, z: 0, s: .75 }, { x: -.05, y: .09, z: -.07, s: .6 }])); const b = sailboat(); b.scale.setScalar(.46); b.position.set(.2, .06, .14); g.add(b); }
      else if (id === 'lg') { g.add(mesh(new THREE.CylinderGeometry(.42, .42, .04, 40), 0x2f86c4, [0, .02, 0], { rough: .2 })); const s = ship({ len: 1.1 }); s.scale.setScalar(.62); s.position.set(0, .05, .08); g.add(s); const p = plane(); p.scale.setScalar(.36); p.position.set(.05, .92, -.1); p.rotation.y = .4; g.add(p); }
      else if (id === 'gis') { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const x = cv.getContext('2d'); x.fillStyle = '#9fd0ea'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#b9d99a'; x.beginPath(); x.moveTo(30, 0); x.bezierCurveTo(120, 40, 60, 90, 130, 160); x.lineTo(256, 160); x.lineTo(256, 0); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.moveTo(90, 0); x.lineTo(190, 160); x.moveTo(256, 50); x.lineTo(110, 100); x.stroke(); x.strokeStyle = '#1f7fe0'; x.lineWidth = 6; x.beginPath(); x.moveTo(150, 90); x.lineTo(205, 68); x.lineTo(220, 30); x.stroke(); x.fillStyle = '#e4392e'; x.beginPath(); x.arc(150, 78, 14, 0, 7); x.fill(); x.beginPath(); x.moveTo(138, 84); x.lineTo(162, 84); x.lineTo(150, 106); x.fill(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; g.add(rbox(.78, .035, .5, 0xc9d1d8, [0, .03, .1], { r: .015, metal: .4 }), boxM(.66, .006, .28, 0x39434d, [0, .05, .06])); const sc = new THREE.Group(); sc.add(rbox(.78, .5, .03, 0x2b3640, [0, .25, 0], { r: .015 })); const pl = new THREE.Mesh(new THREE.PlaneGeometry(.72, .44), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); pl.position.set(0, .25, .017); sc.add(pl); sc.position.set(0, .05, -.15); sc.rotation.x = -.22; g.add(sc); }
      else if (id === 'vt') { const s = satellite({ s: .62 }); s.position.y = .62; s.rotation.set(.35, 0, .2); g.add(s); const b = mesh(new THREE.ConeGeometry(.3, .5, 28, 1, true), 0x7ee0a8, [0, .28, 0], { basic: true }); b.material = new THREE.MeshBasicMaterial({ color: 0x7ee0a8, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false }); g.add(b); }
      else if (id === 'gv') { g.add(rbox(.82, .5, .04, 0x9c6b3f, [0, .55, -.12], { r: .015 }), boxM(.74, .42, .02, 0x23614a, [0, .55, -.095]), cylM(.012, .012, .34, 0x9c6b3f, [-.34, .16, -.12]), cylM(.012, .012, .34, 0x9c6b3f, [.34, .16, -.12])); const gl = mesh(new THREE.SphereGeometry(.1, 24, 16), 0x3f9fe0, [.24, .2, .16], { rough: .3 }); g.add(gl, cylM(.05, .06, .03, 0x6d4a2b, [.24, .06, .16])); const p = person({ color: 0x2f7fc0 }); p.scale.setScalar(1.15); p.position.set(-.16, 0, .1); g.add(p); }
      return g;
    };
    const st = []; const seenCat = collector(api, '_', 99);
    JOBS.forEach(([id, name, grp, like, desc], i) => {
      const a = i / JOBS.length * Math.PI * 2; const R = 3.9;
      const g = new THREE.Group(); g.position.set(Math.cos(a) * R, -.6 + Math.sin(i * 1.7) * .25, Math.sin(a) * R); scene.add(g);
      const base = cylM(.56, .6, .12, 0xf1ede2, [0, 0, 0], { seg: 56 }); g.add(base);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.565, .035, 12, 72), mat(GROUP[grp][1], { basic: true, unique: true })); rim.rotation.x = Math.PI / 2; rim.position.y = .07; g.add(rim);
      const ic = icon(id); ic.position.y = .06; g.add(ic);
      const info = { title: name, html: `<span style="color:#9fb">${GROUP[grp][0]}</span><br>${desc}`, id, onPick: () => { api.done(grp === 'cn' ? (id === 'vt' ? 'cn' : '') : grp); seenCat(id); } };
      api.hotspot(g, info);
      const l = api.label(name, { cls: 'sm ' + GROUP[grp][2], pos: vec(0, 1.6, 0), parent: g, onClick: info });
      st.push({ g, rim, like, l, ic });
    });
    api.onTick((dt, t) => st.forEach((s, i) => { s.ic.rotation.y = Math.sin(t * .6 + i) * .4; const k = s.on ? 1 + .12 * Math.sin(t * 5) : 1; s.g.scale.setScalar(k); }));
    state.highlight = like => st.forEach(s => { s.on = like && s.like === like; s.rim.material.color.setHex(like && !s.on ? 0x34475a : (s.on ? 0xfff07a : GROUP[JOBS[st.indexOf(s)][2]][1])); });
    api.legend([{ c: '#4fb3ff', t: 'Địa lí tự nhiên' }, { c: '#ffa24f', t: 'Địa lí kinh tế – xã hội' }, { c: '#7ee0a8', t: 'Công nghệ địa không gian' }]);
    api.heading('Định hướng');
    api.choice('like', 'Em thích làm việc với…', [{ v: 'none', t: 'Tất cả' }, { v: 'nature', t: 'Thiên nhiên' }, { v: 'people', t: 'Con người' }, { v: 'tech', t: 'Công nghệ' }], 'none', v => {
      state.highlight(v === 'none' ? null : v);
      if (v !== 'none' && state.ready) { api.done('pick'); const n = JOBS.filter(j => j[3] === v).map(j => j[1]); api.readout(`<b>Gợi ý nghề phù hợp</b><br>${n.join('<br>')}`); } else api.readout(null);
    });
    api.toggle('spin', 'Xoay quả địa cầu', true, v => E.setSpin(v));
    state.ready = true;
  },
};
