// 3D-11 · Bài 11 – Thuỷ quyển, nước trên lục địa
import { THREE } from '../core.js?v=20261225b';
import { FAM11 } from './fam11.js?v=20261225b';
import { v3, fbm, ridge, noise, smooth, clamp, lerp, mixC, terrain, waterBlock, waterMat, plant, scatter, river, sky, sunlight, sunBall, cloud, precip, vapor, ribbon } from '../gfx.js?v=20261225b';

const W = 18, Dz = 8;
// địa hình: biển phía tây (x < −3), đồng bằng, núi cao phía đông
function h(x, z) {
  const coast = THREE.MathUtils.smoothstep(x, -4, -1.5);
  let y = -1.2 * (1 - coast) + .25 * coast;
  { const m = 3.9 * Math.exp(-(((x - 5.7) ** 2) / 5.5 + ((z + .6) ** 2) / 9)); y += m * (.5 + .78 * ridge(x * .5 + 3, z * .5 + 6, 6)); }
  y += 1.3 * Math.exp(-(((x - 7.4) ** 2) / 3 + ((z - 2.6) ** 2) / 4)) * (.5 + .8 * ridge(x * .6, z * .6)) + .12 * fbm(x * .8, z * .8) * coast;
  // thung lũng sông
  const rz = .6 * Math.sin(x * .45) - .2; y -= .3 * Math.exp(-((z - rz) ** 2) / .16) * coast * (1 - THREE.MathUtils.smoothstep(x, 4.6, 5.4));
  // hồ
  { const k = Math.exp(-((((x - .8) / 1.5) ** 4) + (((z + 2.5) / .95) ** 4))); y = y * (1 - k) + k * (-.25); }
  return y;
}
const riverZ = x => .6 * Math.sin(x * .45) - .2;

export default {
  id: '3D-11', lab: '11', family: FAM11, code: 'DL10.B11', title: 'Vòng tuần hoàn nước, nước trên lục địa',
  objectives: [
    { c: 'DL10.05.01', t: 'Khái niệm thuỷ quyển' },
    { c: 'DL10.05.02', t: 'Các nhân tố ảnh hưởng tới chế độ nước sông' },
    { c: 'DL10.05.05', t: 'Nước băng tuyết và nước ngầm' },
    { c: 'DL10.05.06', t: 'Giải pháp bảo vệ nguồn nước ngọt' },
  ],
  sources: [
    { t: 'USGS Water Science School – The Water Cycle (bản tiếng Việt có trên trang USGS)', u: 'https://www.usgs.gov/special-topics/water-science-school/science/water-cycle' },
    { t: 'NASA Earth Observatory – The Water Cycle', u: 'https://earthobservatory.nasa.gov/features/Water' },
    { t: 'SGK Địa lí 10 – KNTT, Bài 11', u: 'https://hanhtrangso.nxbgd.vn/' },
  ],
  view: { pos: [-4.6, 7.6, 15.6], target: [.2, .4, 0] },
  steps: [
    { title: 'Thuỷ quyển', html: '<p><b>Thuỷ quyển</b> là lớp nước trên Trái Đất, gồm nước trong biển và đại dương, nước trên lục địa (sông, hồ, băng tuyết, nước ngầm) và hơi nước trong khí quyển.</p><p>Nước biển và đại dương chiếm khoảng <b>97,5%</b>; nước ngọt chỉ khoảng <b>2,5%</b>, phần lớn ở dạng băng.</p>',
      enter: a => { a.state.cycle('big'); a.fly([-4.8, 8.6, 16.6], [.1, 1.3, 0]); } },
    { title: 'Vòng tuần hoàn nhỏ và lớn', html: '<ul><li><b>Vòng tuần hoàn nhỏ</b>: nước biển bốc hơi → mây → mưa rơi xuống ngay trên biển.</li><li><b>Vòng tuần hoàn lớn</b>: hơi nước từ biển được gió đưa vào lục địa → mưa, tuyết → nước chảy trên mặt, thấm xuống đất thành nước ngầm → theo sông chảy ra biển.</li></ul><div class="tip">Chuyển giữa hai vòng tuần hoàn và bấm vào tên các quá trình.</div>',
      enter: a => { a.fly([-6, 7.4, 16], [-.2, 1.7, 0]); } },
    { title: 'Các nguồn cấp nước cho sông', html: '<p>Chế độ nước sông phụ thuộc vào nguồn cấp nước:</p><ul><li><b>Nước mưa</b>: ở vùng nhiệt đới, mùa lũ trùng mùa mưa.</li><li><b>Băng tuyết tan</b>: ở vùng ôn đới lạnh, núi cao; lũ vào mùa xuân – hạ.</li><li><b>Nước ngầm</b>: điều hoà dòng chảy, giúp sông có nước cả mùa khô.</li></ul><p>Ngoài ra còn có địa hình, thực vật, hồ đầm tác động đến dòng chảy.</p>',
      enter: a => { a.state.cycle('big'); a.fly([-1.6, 7.2, 13.2], [2.4, 1.2, 0]); } },
    { title: 'Nước ngầm và hồ', html: '<p><b>Nước ngầm</b> nằm trong các lớp đất đá thấm nước dưới mặt đất, được cung cấp từ nước mưa, nước sông hồ thấm xuống. Hãy quan sát mặt cắt phía trước khối địa hình.</p><p><b>Hồ</b> là vùng trũng chứa nước trên lục địa; theo nguồn gốc có hồ móng ngựa, hồ kiến tạo, hồ núi lửa, hồ băng hà, hồ nhân tạo (hồ thuỷ điện).</p>',
      enter: a => { a.fly([.4, 2.6, 13.6], [.8, -.7, 2]); } },
    { title: 'Bảo vệ nguồn nước ngọt', html: '<ul><li>Sử dụng nước tiết kiệm, hợp lí.</li><li>Xử lí nước thải trước khi thải ra môi trường; không xả rác xuống sông, hồ.</li><li>Trồng và bảo vệ rừng đầu nguồn để giữ nước, điều hoà dòng chảy.</li><li>Khai thác nước ngầm hợp lí, tránh cạn kiệt, sụt lún.</li></ul>',
      enter: a => { a.fly([-4.8, 8.6, 16.6], [.1, 1.3, 0]); } },
  ],
  tasks: [
    { id: 'small', text: 'Chuyển sang <b>vòng tuần hoàn nhỏ</b> và quan sát mưa rơi ở đâu.' },
    { id: 'src3', text: 'Bấm vào <b>3 nguồn cấp nước cho sông</b>: mưa, băng tuyết tan, nước ngầm.' },
    { id: 'evap', text: 'Bấm vào quá trình <b>bốc hơi</b>.' },
    { id: 'lake', text: 'Tìm và bấm vào <b>hồ</b>.' },
  ],

  async setup(api) {
    const { scene, state } = api;
    sky(api, { sun: [-8, 7, -9], glow: .8 }); sunlight(api, { pos: [-7, 11, 9], power: 2.7 });
    const sunM = sunBall(api, .62); sunM.position.set(-8.2, 7, -3.6); scene.add(sunM);
    // khối địa hình cắt đứng: đất – tầng thấm nước – tầng chứa nước ngầm – đá không thấm nước
    const wt = (x, z) => lerp(-1.5, -.55, smooth(-3, 2, x)) + .5 * smooth(2.5, 5.5, x) + .06 * Math.sin(x * 1.3); // mực nước ngầm
    const land = terrain({ w: W, d: Dz, nx: api.small ? 130 : 210, nz: api.small ? 60 : 96, h, scale: 1.5, amp: .32,
      color: (x, z, y, s) => { if (y < 0 && x < -1.2) return mixC([.5, .46, .37], [.9, .83, .64], smooth(-.6, 0, y)); if (y < .16 && x < -1.6) return [.92, .85, .67]; if (y > 2.45 + .35 * noise(x * 3, z * 3) - s * .12) return [.95, .97, 1]; const g = mixC([.45, .62, .32], [.32, .5, .26], fbm(x * 1.5, z * 1.5)); return mixC(g, [.53, .5, .46], Math.max(smooth(1.5, 2.3, y), smooth(1.1, 1.8, s))); },
      layers: [{ c: 0x86613a, kind: 'soil', scale: 1.7, y: (x, z, t) => t - .32 }, { c: 0xd8b678, kind: 'soil', scale: 1.9, amp: .34, y: (x, z, t) => Math.min(t - .32, wt(x, z)) }, { c: 0x5fa3cc, kind: 'soil', scale: 2, amp: .3, y: (x, z, t) => Math.min(t - .34, -2.25 + .08 * Math.sin(x)) }, { c: 0x6d6e75, kind: 'rock', scale: .9, amp: .3, y: () => -3.1 }] }); scene.add(land);
    const sea = waterBlock(api, 6.9, Dz - .02, 1.25, { color: 0x2f86c6, deep: 0x135a92, opacity: .86, sides: 'sw' }); sea.position.set(-W / 2 + 3.46, -.02, 0); scene.add(sea);
    const lakeM = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), waterMat(api, { color: 0x3b95cf, deep: 0x1d6aa3, opacity: .95 })); lakeM.scale.set(1.75, 1, 1.15); lakeM.position.set(.8, .06, -2.5); scene.add(lakeM);
    const rp = []; for (let x = 4.9; x >= -3.3; x -= .3) rp.push([x, riverZ(x), lerp(.42, .14, smooth(-3, 4.8, x))]); const rv = river(api, rp, .3, h, { lift: .07, opts: { color: 0x3f9ad6, flow: [-1, 0], foam: .35 } }); scene.add(rv);
    const L0 = scatter(330, { x0: -1.6, x1: 8.6, z0: -Dz / 2 + .15, z1: Dz / 2 - .15, h, ok: (x, z) => { const y = h(x, z); return y > .1 && y < 2.1 && (z < riverZ(x) - .5 || z > riverZ(x) + 1.15 + .5 * noise(x, 3)) && Math.hypot((x - .8) / 2, (z + 1.6) / 2.2) > 1 && fbm(x * .7 + 5, z * .7) > .4; }, gap: .27, s: [.36, .56], seed: 5 });
    scene.add(plant('broad', L0.filter(p => p.y < .75)), plant('conifer', L0.filter(p => p.y >= .75)));
    // nước ngầm chảy về biển; nước thấm xuống
    const Zf = Dz / 2 + .04; const gw = [v3(7.6, -1.35, Zf), v3(4, -1.6, Zf), v3(.5, -1.75, Zf), v3(-2.4, -1.75, Zf), v3(-4, -1.45, Zf)]; ribbon(api, new THREE.CatmullRomCurve3(gw), { color: 0xd8f2ff, width: .24, speed: .35, up: v3(0, 0, 1), opacity: .9, parent: scene });
    [1.2, 3, 4.8].forEach(x => ribbon(api, new THREE.CatmullRomCurve3([v3(x, h(x, Dz / 2) - .1, Zf), v3(x + .05, (h(x, Dz / 2) + wt(x, 4)) / 2, Zf), v3(x, wt(x, 4) - .12, Zf)]), { color: 0xffffff, width: .15, speed: .35, up: v3(0, 0, 1), opacity: .85, parent: scene }));
    for (let i = 0; i < 46; i++) { const f = u => { const x = lerp(-1.9, 8.9, u); return v3(x, wt(x, 4), Zf); }; scene.add(api.tube([f(i / 46), f((i + .3) / 46), f((i + .6) / 46)], .018, 0xffffff, { seg: 3 })); }
    const T = (t, x, y) => api.label(t, { cls: 'sm plain', pos: v3(x, y, Zf + .05) }); T('Tầng đất, đá thấm nước', 6.2, -.05); T('Tầng chứa nước ngầm', 5.2, -2); T('Tầng đá không thấm nước', 1, -2.75); T('Mực nước ngầm', -.6, wt(-.6, 4) + .2);
    const gwHot = new THREE.Mesh(new THREE.BoxGeometry(11, 1.3, .1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); gwHot.position.set(2.6, -1.6, Dz / 2 + .05); scene.add(gwHot);
    // mây, mưa, tuyết, bốc hơi
    const clouds = [0, 1, 2].map(i => { const g = cloud({ w: 3.1, h: 1, d: 1.7, n: api.small ? 20 : 30, seed: i + 3 }); const r = precip(api, { w: 2.5, d: 1.5, h: 5, n: 120, floor: () => 0 }); r.position.y = -4.9; const c = new THREE.Group(); c.add(g, r); scene.add(c); return { c, g, r, t: i / 3, i }; });
    const vSea = vapor(api, { w: 5.2, d: 6.4, h: 4.4, n: 54, size: .5, opacity: .5, speed: .16, parent: scene }); vSea.position.set(-6.1, .1, 0);
    const vLand = vapor(api, { w: 5, d: 5, h: 2.8, n: 26, size: .38, opacity: .42, speed: .16, parent: scene, base: (x, z) => Math.max(0, h(x + 2.8, z + .8)) + .4 }); vLand.position.set(2.8, 0, .8);
    const snow = precip(api, { w: 2.6, d: 2.6, h: 2.2, n: 110, kind: 'snow' }); snow.position.set(5.7, 3.1, -.6); scene.add(snow);
    const up = [[-6.8, 1.6], [-5, 2.2]].map(([x, z]) => ribbon(api, new THREE.CatmullRomCurve3([v3(x, .3, z), v3(x + .15, 1.9, z), v3(x - .05, 3.9, z)]), { color: 0xffffff, width: .34, speed: .6, up: v3(0, 0, 1), opacity: .8, parent: scene }));
    const wind = ribbon(api, new THREE.CatmullRomCurve3([v3(-4.6, 6.9, -.6), v3(-1, 7.3, -.6), v3(3, 7, -.6)]), { color: 0xfff3c4, width: .42, speed: .8, up: v3(0, 0, 1), opacity: .85, parent: scene });
    state.big = true;
    api.onTick((dt, t) => {
      clouds.forEach(o => { o.t = (o.t + dt * .022) % 1; const big = state.big; const x = big ? lerp(-7.2, 6.2, o.t) : lerp(-8, -4.6, .5 + .5 * Math.sin(o.t * 12 + o.i)); o.c.position.set(x, 5.5 + Math.sin(t * .6 + o.i) * .1, -2 + o.i * 1.8); const k = big ? smooth(0, .14, o.t) * (1 - smooth(.94, 1, o.t)) : 1; o.g.userData.setOpacity(k); const rain = big ? smooth(-.4, 1.2, x) * (1 - smooth(4, 5, x)) : 1; o.g.userData.setDark(rain * .75); o.r.visible = rain > .02; o.r.userData.rate(rain * k); });
      vLand.visible = snow.visible = wind.visible = state.big;
    });
    // nhãn quá trình
    const L = (t, p, info, cls = '', o = {}) => api.label(t, { cls, pos: p, onClick: info, ...o });
    L('Bốc hơi', v3(-5.8, 2.9, 2), { title: 'Bốc hơi', html: 'Nước ở biển, sông, hồ, đất ẩm nhận nhiệt từ Mặt Trời, chuyển thành hơi nước bay lên. Đại dương cung cấp phần lớn hơi nước cho khí quyển.', id: 'evap', onPick: () => api.done('evap') }, 'cold');
    L('Ngưng tụ → mây', v3(-4.4, 6.5, 0), { title: 'Ngưng tụ', html: 'Hơi nước bốc lên cao, gặp lạnh ngưng tụ thành các hạt nước nhỏ, tạo thành mây.' });
    L('Gió đưa hơi nước vào đất liền ➜', v3(-.6, 7.75, -.6), { title: 'Vận chuyển hơi nước', html: 'Gió mang mây và hơi nước từ biển vào lục địa – khâu quan trọng của vòng tuần hoàn lớn.' });
    L('Thoát hơi nước (thực vật)', v3(3.4, 1.9, 3.2), { title: 'Thoát hơi nước', html: 'Thực vật hút nước từ đất và thải hơi nước qua lá, góp phần đưa hơi nước trở lại khí quyển.' });
    L('Hồ', v3(.3, 1.5, -2.6), { title: 'Hồ', html: 'Vùng trũng chứa nước trên lục địa. Hồ điều hoà dòng chảy, cung cấp nước, nuôi trồng thuỷ sản, du lịch… Theo nguồn gốc: hồ móng ngựa, hồ kiến tạo, hồ núi lửa, hồ băng hà, hồ nhân tạo.', id: 'lake', onPick: () => api.done('lake') }, 'cold', { from: v3(.5, .1, -2.3) });
    L('Sông chảy ra biển', v3(-2.4, 1.1, 1.4), { title: 'Dòng chảy mặt', html: 'Nước mưa, nước băng tuyết tan chảy trên bề mặt, tập trung vào sông suối rồi đổ ra biển, khép kín vòng tuần hoàn lớn.' }, '', { from: v3(-1.4, .15, riverZ(-1.4)) });
    const SRCSEEN = new Set(); const pick = id => () => { SRCSEEN.add(id); if (SRCSEEN.size >= 3) api.done('src3'); };
    const SRC = {
      mua: { title: 'Nguồn cấp: nước mưa', html: 'Ở vùng nhiệt đới như Việt Nam, sông chủ yếu được cấp nước bởi mưa → <b>mùa lũ trùng với mùa mưa</b>, mùa cạn trùng mùa khô.', id: 'src-mua', onPick: pick('mua') },
      bang: { title: 'Nguồn cấp: băng tuyết tan', html: 'Sông bắt nguồn từ núi cao hoặc vùng ôn đới lạnh có lũ vào <b>mùa xuân – hạ</b> khi nhiệt độ tăng, băng tuyết tan.', id: 'src-bang', onPick: pick('bang') },
      ngam: { title: 'Nguồn cấp: nước ngầm', html: 'Nước ngầm thấm ra sông quanh năm, giúp <b>điều hoà dòng chảy</b>, sông vẫn có nước vào mùa khô. Nơi có nhiều đá vôi, nước ngầm cấp cho sông rất lớn.', id: 'src-ngam', onPick: pick('ngam') },
    };
    api.hotspot(gwHot, SRC.ngam); api.hotspot(land.userData.strips[2], SRC.ngam);
    L('Mưa', v3(2.4, 4.4, .4), SRC.mua, 'cold', { prio: 3 }); L('Băng tuyết tan', v3(6.9, 4.6, .2), SRC.bang, '', { from: v3(5.9, 3, -.2), prio: 3 }); L('Thấm → nước ngầm', v3(2.1, -.75, Dz / 2 + .2), SRC.ngam, 'cold', { prio: 3 });
    api.label('Biển', { cls: 'big cold', pos: v3(-7.2, .35, 2.8) });
    state.cycle = v => { state.big = v === 'big'; api.set('cyc', v); };
    api.heading('Vòng tuần hoàn');
    api.choice('cyc', '', [{ v: 'small', t: 'Vòng nhỏ' }, { v: 'big', t: 'Vòng lớn' }], 'big', v => { state.big = v === 'big'; if (v === 'small') api.done('small'); });
  },
};
