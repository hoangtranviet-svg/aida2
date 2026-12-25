// 3D-39 · Bài 39 – Môi trường và tài nguyên thiên nhiên
import { sunBall, plant, plantGeo } from '../gfx.js?v=20261225k';
import { THREE, vec, mat, boxM, cylM, mesh, tree, forest, house, building, water, stage, rng, fmtN, emitter, island, greenery, rbox, turbine } from '../kit.js?v=20261225k';

// tài nguyên để phân loại theo khả năng bị hao kiệt
const BINS = { non: ['Hữu hạn, không thể tái tạo', 0xc0392b], re: ['Hữu hạn, có thể tái tạo', 0x27ae60], inf: ['Vô hạn', 0xf1c40f] };
const ITEMS = [
  ['coal', 'Than đá', 'non', 'Khoáng sản hình thành qua hàng triệu năm; khai thác hết sẽ không phục hồi được trong thời gian lịch sử loài người.'],
  ['oil', 'Dầu mỏ', 'non', 'Nhiên liệu hoá thạch, trữ lượng có hạn.'],
  ['iron', 'Quặng sắt', 'non', 'Khoáng sản kim loại – tài nguyên không thể tái tạo (có thể tái chế kim loại để tiết kiệm).'],
  ['forest', 'Rừng', 're', 'Có thể tái sinh, trồng mới nếu khai thác hợp lí, không vượt quá khả năng phục hồi.'],
  ['soil', 'Đất trồng', 're', 'Có thể phục hồi độ phì nếu canh tác hợp lí, bón phân, chống xói mòn; nếu thoái hoá nặng thì rất khó phục hồi.'],
  ['fish', 'Cá biển', 're', 'Sinh sản, tăng đàn tự nhiên; khai thác quá mức làm cạn kiệt nguồn lợi.'],
  ['sun', 'Năng lượng Mặt Trời', 'inf', 'Tài nguyên vô hạn: tự tái tạo liên tục, dùng không cạn.'],
  ['wind', 'Năng lượng gió', 'inf', 'Tài nguyên vô hạn: sử dụng không làm giảm nguồn gió.'],
];

const shadeHex = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
export default {
  id: '3D-39', code: 'DL10.B39', title: 'Môi trường và tài nguyên thiên nhiên',
  objectives: [
    { c: 'DL10.13.01', t: 'Khái niệm, đặc điểm của môi trường và tài nguyên thiên nhiên' },
    { c: 'DL10.13.02', t: 'Vai trò của môi trường, tài nguyên thiên nhiên đối với xã hội loài người' },
  ],
  sources: [
    { t: 'Luật Bảo vệ môi trường 2020 (Luật số 72/2020/QH14), Điều 3', u: 'https://vanban.chinhphu.vn/' },
    { t: 'UNEP – Global Resources Outlook', u: 'https://www.unep.org/resources/Global-Resource-Outlook-2024' },
    { t: 'SGK Địa lí 10 – Kết nối tri thức, Bài 39', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  note: 'Mô phỏng trữ lượng tài nguyên là minh hoạ định tính (đơn vị quy ước).',
  view: { pos: [0, 8, 15], target: [0, 1, 0] },
  steps: [
    { title: 'Môi trường', html: '<p><b>Môi trường</b> bao gồm các yếu tố vật chất tự nhiên và nhân tạo quan hệ mật thiết với nhau, bao quanh con người, có ảnh hưởng đến đời sống, kinh tế, xã hội, sự tồn tại, phát triển của con người, sinh vật và tự nhiên (Luật Bảo vệ môi trường 2020).</p><ul><li><b>Môi trường tự nhiên</b>: đất, nước, không khí, sinh vật…</li><li><b>Môi trường xã hội</b>: quan hệ giữa người với người.</li><li><b>Môi trường nhân tạo</b>: nhà cửa, đường sá, nhà máy… do con người tạo ra.</li></ul>',
      enter: a => { a.fly([0, 8, 15], [0, 1, 0]); } },
    { title: 'Vai trò của môi trường', html: '<ul><li>Là <b>không gian sống</b> của con người.</li><li>Là nơi <b>cung cấp tài nguyên</b> cho sản xuất, đời sống.</li><li>Là nơi <b>chứa đựng, phân huỷ chất thải</b> do con người tạo ra.</li><li>Lưu trữ, cung cấp thông tin; bảo vệ con người trước các tác động bên ngoài (tầng ô-dôn…).</li></ul><p>Môi trường có vai trò rất quan trọng nhưng <b>không có vai trò quyết định</b> sự phát triển của xã hội loài người.</p>',
      enter: a => { a.fly([-5, 7, 12], [-3, 1, 0]); } },
    { title: 'Tài nguyên thiên nhiên', html: '<p>Là toàn bộ <b>giá trị vật chất có trong tự nhiên</b> mà con người có thể khai thác, chế biến, sử dụng để phục vụ cuộc sống. Phân bố không đều, rất đa dạng.</p><p>Phân loại theo <b>khả năng tái sinh</b> so với tốc độ tiêu thụ:</p><ul><li><b>Vô hạn</b>: tự tái tạo liên tục (mặt trời, gió, thuỷ triều, sóng biển, địa nhiệt).</li><li><b>Hữu hạn, có thể tái tạo</b>: tự duy trì, bổ sung nếu quản lí tốt (nước, đất, sinh vật).</li><li><b>Hữu hạn, không thể tái tạo</b>: tiêu thụ nhanh hơn phục hồi (than đá, sắt…).</li></ul><div class="tip">Chọn một nhóm ở mục điều khiển, rồi bấm vào tài nguyên thuộc nhóm đó.</div>',
      enter: a => { a.fly([0, 9, 11], [0, 0, 2]); } },
    { title: 'Khai thác và sử dụng hợp lí', html: '<p>Tài nguyên không thể tái tạo sẽ <b>cạn kiệt</b> theo thời gian khai thác; tài nguyên có thể tái tạo chỉ bền vững khi khai thác <b>không vượt quá khả năng phục hồi</b>.</p><div class="tip">Kéo thanh <b>Số năm khai thác</b> và chọn mức khai thác rừng.</div>',
      enter: a => { a.fly([13, 5, 9], [11.5, 1.5, -.5]); } },
  ],
  tasks: [
    { id: 'non', text: 'Xếp đúng <b>2 tài nguyên không thể tái tạo</b>.' },
    { id: 're', text: 'Xếp đúng <b>2 tài nguyên có thể tái tạo</b>.' },
    { id: 'inf', text: 'Xếp đúng <b>1 tài nguyên vô hạn</b>.' },
    { id: 'sus', text: 'Tìm mức khai thác rừng để trữ lượng rừng <b>không giảm</b> sau 50 năm.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    stage(api, { bg: 0xa8d4ef });
    { const q = island(32, 14, { color: 0x7fb25c, h: .8 }); q.position.set(2.4, -.03, -.6); scene.add(q); const gr = greenery(32, 14, { n: 90, y: -.01, s: [.6, 1], avoid: [[-11.6, 6.4, -5.4, 1.2], [-11.6, 6.8, 1, 5.4], [5.8, 12.4, -2.2, 2.6]] }); gr.position.set(2.4, 0, -.6); scene.add(gr); }
    // ba thùng phân loại
    const binPos = { non: [-5, 0, -4], re: [0, 0, -4.6], inf: [5, 0, -4] }; const cnt = { non: 0, re: 0, inf: 0 }; const need = { non: 2, re: 2, inf: 1 };
    Object.entries(BINS).forEach(([k, [n, c]]) => { const g = new THREE.Group(); g.position.set(...binPos[k]); scene.add(g); g.add(rbox(3.4, .16, 2.4, c, [0, .08, 0], { r: .05, rough: .5 }), rbox(3.1, .04, 2.1, new THREE.Color(c).lerp(new THREE.Color(0xffffff), .55).getHex(), [0, .17, 0], { r: .015 })); for (const x of [-1.6, 1.6]) for (const z of [-1.1, 1.1]) g.add(cylM(.035, .04, .5, 0xffffff, [x, .35, z]), mesh(new THREE.SphereGeometry(.055, 20, 14), c, [x, .62, z])); for (const y of [.32, .5]) g.add(boxM(3.2, .03, .03, 0xffffff, [0, y, -1.1]), boxM(.03, .03, 2.2, 0xffffff, [-1.6, y, 0]), boxM(.03, .03, 2.2, 0xffffff, [1.6, y, 0])); api.label(n, { cls: 'big', pos: vec(0, 1.3, -1), parent: g }); api.hotspot(g, { title: n, html: { non: 'Hình thành trong thời gian địa chất rất dài; dùng hết sẽ không phục hồi được (khoáng sản).', re: 'Có khả năng tái tạo, phục hồi nếu khai thác hợp lí (đất, sinh vật, nước…).', inf: 'Không bị hao kiệt khi sử dụng (năng lượng Mặt Trời, gió, thuỷ triều…).' }[k] }); });
    // các tài nguyên
    const make = id => {
      const g = new THREE.Group();
      const rock = (c, list, o = {}) => list.forEach(([x, y, z, k], i) => { const m = new THREE.Mesh(plantGeo('rock'), mat(c, { rough: .7, ...o })); m.scale.set(k, k * 1.25, k); m.rotation.y = i * 1.9; m.position.set(x, y, z); g.add(m); });
      if (id === 'coal') rock(0x23272c, [[0, 0, 0, 2.3], [.32, 0, .14, 1.7], [-.32, 0, .1, 1.8], [.08, 0, .34, 1.4], [.05, .2, .02, 1.6]], { rough: .45, metal: .15 });
      else if (id === 'oil') { for (const [x, y, z] of [[-.27, 0, 0], [.27, 0, .02], [0, 0, .42]]) { g.add(cylM(.23, .23, .66, 0x1f4f86, [x, y + .33, z], { seg: 40, rough: .4, metal: .3 })); for (const h of [.02, .24, .44, .65]) g.add(cylM(.24, .24, .025, 0x173d69, [x, y + h, z], { seg: 40 })); g.add(cylM(.04, .04, .03, 0xf0b030, [x + .1, y + .675, z])); } }
      else if (id === 'iron') rock(0x9a4a2c, [[0, 0, 0, 2.2], [.34, 0, .1, 1.7], [-.3, 0, .16, 1.6], [.04, .18, .04, 1.5]], { rough: .55, metal: .35 });
      else if (id === 'forest') { g.add(plant('broad', [{ x: -.3, y: 0, z: .1, s: 1 }, { x: .42, y: 0, z: .28, s: .8 }]), plant('conifer', [{ x: .14, y: 0, z: -.2, s: 1.15 }, { x: -.6, y: 0, z: -.2, s: .9 }])); }
      else if (id === 'soil') { g.add(rbox(1, .16, .9, 0xb98a55, [0, .08, 0], { r: .02 }), rbox(1, .16, .9, 0x7a4d2d, [0, .24, 0], { r: .02 }), rbox(1.01, .05, .91, 0x6fae4c, [0, .335, 0], { r: .015 })); const L = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) L.push({ x: -.4 + i * .16, y: .35, z: -.34 + j * .17, s: .6 }); g.add(plant('rice', L)); }
      else if (id === 'fish') { const sh = (c, x, y, z, k) => { const q = new THREE.SphereGeometry(.24, 32, 20); q.scale(1.6, .8, .5); const a = q.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i); if (X < -.1) a.setY(i, a.getY(i) * (1 - Math.min(1, (-X - .1) / .28) * .75)); } q.computeVertexNormals(); const f = new THREE.Group(); f.add(new THREE.Mesh(q, mat(c, { rough: .3, metal: .25 }))); const fin = p => new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(p.map(v => new THREE.Vector2(...v))), { depth: .02, bevelEnabled: false }).translate(0, 0, -.01), mat(shadeHex(c, .75), { rough: .5 })); f.add(fin([[-.34, 0], [-.6, .2], [-.53, 0], [-.6, -.2]]), fin([[.12, .17], [-.02, .31], [-.18, .15]])); for (const w of [-1, 1]) f.add(mesh(new THREE.SphereGeometry(.03, 14, 10), 0xffffff, [.27, .05, w * .085]), mesh(new THREE.SphereGeometry(.017, 12, 8), 0x101418, [.285, .05, w * .105])); f.position.set(x, y, z); f.scale.setScalar(k); g.add(f); }; g.add(cylM(.78, .8, .06, 0x5fc0e6, [0, .03, 0], { seg: 56, rough: .15 })); sh(0x4d9fd6, 0, .5, 0, 1.15); sh(0xf0a24a, .1, .24, .34, .62); }
      else if (id === 'sun') { const s = sunBall(api, .36, { glow: .6 }); s.position.y = .72; g.add(s); }
      else if (id === 'wind') { const t = turbine(api, { h: 1.7 }); t.scale.setScalar(.8); g.add(t); }
      return g;
    };
    const R = rng(5); const order = ITEMS.map((x, i) => [x, R()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    order.forEach(([id, n, cls, d], i) => {
      const g = make(id); const home = vec(-7 + i * 2, 0, 2.6); g.position.copy(home); scene.add(g); g.userData.home = home;
      const l = api.label(n, { cls: 'sm', pos: vec(0, 1.6, 0), parent: g });
      api.hotspot(g, () => {
        if (g.userData.done) return { title: n, html: `Đã xếp vào nhóm <b>${BINS[cls][0]}</b>. ${d}` };
        const pick = state.bin;
        if (!pick || pick === 'none') return { title: n, html: `Em hãy chọn một nhóm ở mục điều khiển trước khi bấm.<br>${d}` };
        if (pick === cls) { g.userData.done = true; const b = binPos[cls]; const k = cnt[cls]++; g.userData.to = vec(b[0] - .95 + (k % 3) * .95, .19, b[2] + .1); g.scale.setScalar(.62); if (cnt[cls] >= need[cls]) api.done(cls); return { title: `✓ ${n}`, html: `Đúng: thuộc nhóm <b>${BINS[cls][0]}</b>.<br>${d}` }; }
        api.track('control', { id: 'sort_wrong', value: id }); return { title: `✗ ${n}`, html: `Chưa đúng – ${n.toLowerCase()} không thuộc nhóm “${BINS[pick][0]}”. Hãy thử nhóm khác.` };
      });
    });
    api.onTick(dt => scene.children.forEach(o => { if (o.userData.to) { o.position.lerp(o.userData.to, Math.min(1, dt * 3)); } }));
    // mô phỏng trữ lượng
    const T = new THREE.Group(); T.position.set(11.5, 0, -.5); scene.add(T);
    const tank = (x, col, name) => { const g = new THREE.Group(); g.position.x = x; T.add(g); g.add(cylM(.9, .95, .12, 0xe9e4d8, [0, .03, 0], { seg: 56 }), cylM(.76, .76, 3, 0xcfe6f5, [0, 1.55, 0], { opacity: .24, seg: 56, rough: .08 }), cylM(.79, .79, .05, 0xffffff, [0, 3.06, 0], { seg: 56 })); const f = cylM(.7, .7, 1, col, [0, .5, 0], { unique: true, seg: 56 }); g.add(f); api.label(name, { cls: 'sm', pos: vec(0, x < 0 ? 3.5 : 3.95, 0), parent: g }); return f; };
    const fC = tank(-1.3, 0x333333, 'Than (không thể tái tạo)'), fF = tank(1.3, 0x2f7d3a, 'Rừng (có thể tái tạo)');
    const sim = () => {
      const y = state.y; const coal = Math.max(0, 100 - y * 2.2); let f = 100; const cut = state.rate === 'over' ? 6 : 3; for (let i = 0; i < y; i++) { f = f - cut + 3 * (f / 100); f = Math.max(0, Math.min(100, f)); }
      fC.scale.y = Math.max(.01, coal / 100 * 2.9); fC.position.y = .09 + fC.scale.y / 2; fF.scale.y = Math.max(.01, f / 100 * 2.9); fF.position.y = .09 + fF.scale.y / 2;
      api.readout(`<b>Sau ${y} năm khai thác</b><br>Than: còn ${fmtN(coal, 0)}% trữ lượng${coal <= 0 ? ' – <b>cạn kiệt</b>' : ''}<br>Rừng (${state.rate === 'over' ? 'khai thác quá mức' : 'khai thác hợp lí'}): còn ${fmtN(f, 0)}%`);
      if (state.ready && state.rate === 'ok' && y >= 50 && f >= 99) api.done('sus');
    };
    api.heading('Phân loại tài nguyên');
    api.choice('bin', 'Nhóm đang chọn', [{ v: 'non', t: 'Không thể tái tạo' }, { v: 're', t: 'Có thể tái tạo' }, { v: 'inf', t: 'Vô hạn' }], '', v => { state.bin = v; });
    api.heading('Trữ lượng theo thời gian');
    state.y = 0; state.rate = 'over';
    api.choice('rate', 'Khai thác rừng', [{ v: 'over', t: 'Quá mức' }, { v: 'ok', t: 'Hợp lí (≤ khả năng phục hồi)' }], 'over', v => { state.rate = v; sim(); });
    api.slider('y', 'Số năm khai thác', { min: 0, max: 60, step: 1, value: 0, format: v => v + ' năm' }, v => { state.y = v; sim(); });
    api.legend(Object.values(BINS).map(([t, c]) => ({ t, c: '#' + c.toString(16).padStart(6, '0') })));
    state.ready = true; sim();
  },
};
