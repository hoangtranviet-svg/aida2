// AIDA 2.0 – Phòng thí nghiệm 3D: bộ khung dùng chung cho mọi module
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DEEP } from './deep.js?v=20261225e';
import { sky, arrow3, puffTex } from './gfx.js?v=20261225e';
export { THREE };

// Nhãn HTML gắn vào vật thể 3D (tự viết, thay cho CSS2DRenderer)
class Label2D extends THREE.Object3D {
  constructor(element) { super(); this.element = element; this.isLabel2D = true; }
}

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, html = '') => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
  }
  if (html) e.innerHTML = html;
  return e;
};
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const DEG = Math.PI / 180;
export function latLonToVec3(lat, lon, r = 1) {
  const phi = (90 - lat) * DEG, th = (lon + 180) * DEG;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

// nguồn khoa học, giáo dục quốc tế dùng để dựng lại hình khối, bề mặt Trái Đất và quá trình trong mô hình
const EDU = id => { const n = parseInt(String(id).replace(/\D*(\d+)\D*$/, '$1').slice(-2), 10) || parseInt(String(id).match(/3D-(\d+)/)?.[1], 10) || 0; const L = [['NASA Visible Earth – Blue Marble', 'https://visibleearth.nasa.gov/collection/1484/blue-marble', 'ảnh bề mặt Trái Đất từ vệ tinh'], ['Natural Earth', 'https://www.naturalearthdata.com/', 'đường bờ biển, biên giới, địa hình']]; const add = (...a) => a.forEach(x => L.push(x));
  if ([4, 6, 7, 8].includes(n)) add(['USGS – This Dynamic Earth', 'https://pubs.usgs.gov/gip/dynamic/dynamic.html', 'cấu trúc Trái Đất, kiến tạo mảng'], ['EarthScope Consortium (IRIS) – Animations', 'https://www.iris.edu/hq/inclass/animation', 'chuyển động mảng, núi lửa, động đất']);
  if ([5, 12].includes(n)) add(['NASA Scientific Visualization Studio', 'https://svs.gsfc.nasa.gov/', 'mùa, pha Mặt Trăng, thuỷ triều, dòng biển']);
  if ([9, 10, 12, 18].includes(n)) add(['NOAA SciJinks và NOAA Ocean Service', 'https://scijinks.gov/', 'khí quyển, gió, sóng, thuỷ triều'], ['Beck và cộng sự (2018) – bản đồ khí hậu Köppen – Geiger', 'https://www.gloh2o.org/koppen/', 'ranh giới đới, kiểu khí hậu']);
  if ([11, 13, 17].includes(n)) add(['USGS Water Science School', 'https://www.usgs.gov/special-topics/water-science-school', 'vòng tuần hoàn nước, nước ngầm, sông, hồ, băng']);
  if ([14, 15, 16].includes(n)) add(['FAO Soils Portal và NASA Earth Observatory – Biomes', 'https://earthobservatory.nasa.gov/biome', 'phẫu diện đất, các thảm thực vật']);
  if ([3, 35].includes(n)) add(['GPS.gov', 'https://www.gps.gov/systems/gps/space/', 'chòm vệ tinh GPS']);
  if (n >= 21) add(['KayKit City Builder Bits (CC0)', 'https://github.com/KayKit-Game-Assets/KayKit-City-Builder-Bits-1.0', 'xe, đèn đường']);
  return L.map(([t, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a> – ${d}</li>`).join(''); };
export async function runLab(def) {
  const params = new URLSearchParams(location.search);
  const embedded = window.parent !== window || params.has('embed');
  document.title = `${def.id} · ${def.title}`;

  // ---------- khung giao diện ----------
  $('#bar .code').textContent = `${def.code} · ${def.id}`;
  $('#bar h1').textContent = def.title;
  if (embedded) $('#bar .back').style.display = 'none';
  // các mô hình cùng một bài (VD: Bài 11 có mô hình tổng quan và các mô hình chuyên sâu)
  if (def.family?.length) {
    const fam = el('div', { class: 'fam' }, '<div class="fam-t">Mô hình trong bài</div>');
    const row = el('div', { class: 'fam-row' });
    def.family.forEach((f, i) => {
      const b = el('button', { type: 'button', class: f.id === def.lab ? 'on' : '', title: f.t }, `<b>${i + 1}</b><span>${f.t}</span>`);
      b.onclick = () => { if (f.id === def.lab) return; track('model_switch', { to: f.id }); const u = new URL(location.href); u.searchParams.set('m', f.id); u.hash = ''; location.href = u.toString(); };
      row.append(b);
    });
    fam.append(row); $('#panel .head').prepend(fam);
  }
  const objs = $('#objs');
  (def.objectives || []).forEach(o => objs.append(el('span', { class: 'obj', title: o.t || '' }, o.c || o)));

  const stage = $('#stage'), wrap = $('#canvas-wrap'), layer = $('#label-layer');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const small = Math.min(innerWidth, innerHeight) < 600;
  wrap.append(renderer.domElement);

  const state2d = { w: 1, h: 1 };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 5000);
  camera.position.set(0, 0, 4);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  scene.add(new THREE.AmbientLight(0xffffff, 0.12));
  // ánh sáng môi trường dịu (phản chiếu nhẹ trên nước, kim loại)
  { const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=n.y>0.?mix(vec3(.82,.9,.96),vec3(.36,.58,.86),smoothstep(0.,.8,n.y)):mix(vec3(.6,.6,.56),vec3(.3,.28,.24),smoothstep(0.,-.6,n.y));c+=vec3(3.2,2.9,2.4)*pow(max(dot(n,normalize(vec3(.6,.75,.5))),0.),60.);gl_FragColor=vec4(c,1.);}' })));
    scene.environment = pm.fromScene(es, .02).texture; scene.environmentIntensity = .42; pm.dispose(); }

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h); state2d.w = w; state2d.h = h;
    camera.aspect = w / Math.max(h, 1);
    // màn hình dọc (điện thoại): mở rộng góc nhìn để cảnh không bị cắt hai bên
    camera.fov = camera.aspect < 1 ? Math.min(80, 2 * Math.atan(Math.tan(22.5 * DEG) / Math.pow(camera.aspect, .75)) / DEG) : 45;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  // ---------- theo dõi hành vi (gửi về web chính) ----------
  const session = { start: Date.now(), events: 0 };
  function track(type, payload = {}) {
    session.events++;
    const msg = { source: 'aida-lab', module: def.code, lab: def.id, type, payload, ts: Date.now() };
    try { if (window.parent !== window) window.parent.postMessage(msg, '*'); } catch (e) { /* bỏ qua */ }
    window.dispatchEvent(new CustomEvent('aida', { detail: msg }));
  }

  // ---------- tiện ích ----------
  const tickers = [];
  const labels = [];
  let labelsOn = true;
  const api = {
    THREE, scene, camera, controls, renderer, small, state: {}, def, track, DEG, latLonToVec3,
    onTick(fn) { tickers.push(fn); return fn; },
    label(text, opts = {}) {
      const d = el('div', { class: 'lbl ' + (opts.cls || '') }, text);
      d.style.position = 'absolute'; d.style.left = '0'; d.style.top = '0'; layer.append(d);
      const o = new Label2D(d);
      if (opts.pos) o.position.copy(opts.pos);
      o.userData.globe = opts.globe || null; // {center, radius} để ẩn nhãn ở mặt sau quả cầu
      if (opts.prio) o.userData.prio = opts.prio;
      if (opts.from) o.userData.from = opts.from; // điểm neo: nhãn đặt ngoài vật thể, có đường dẫn về điểm này
      if (opts.onClick) {
        o.userData.click = true;
        d.style.pointerEvents = 'auto'; d.style.cursor = 'pointer'; d.classList.add('click');
        d.addEventListener('click', ev => {
          ev.stopPropagation();
          const info = typeof opts.onClick === 'function' ? opts.onClick() : opts.onClick;
          if (!info) return;
          api.showInfo(info.title, info.html || ''); track('hotspot', { id: info.id || info.title });
          info.onPick?.(api);
        });
      }
      (opts.parent || scene).add(o);
      labels.push(o);
      return o;
    },
    setLabelText(o, html) { o.element.innerHTML = html; },
    fly(pos, target, ms = 1200) {
      const p0 = camera.position.clone(), t0 = controls.target.clone();
      const p1 = pos.clone ? pos.clone() : new THREE.Vector3(...pos);
      const t1 = target ? (target.clone ? target.clone() : new THREE.Vector3(...target)) : t0.clone();
      flight = { p0, t0, p1, t1, ms, s: performance.now() };
    },
    hotspot(obj, info) { hotspots.push({ obj, info }); obj.userData.hotspot = info; },
    showInfo(title, html) {
      const box = $('#info'); box.innerHTML = `<button class="x" aria-label="Đóng">×</button><h3>${title}</h3><div>${html}</div>`;
      box.style.display = 'block'; $('.x', box).onclick = () => (box.style.display = 'none');
    },
    hideInfo() { $('#info').style.display = 'none'; },
    readout(html) { const r = $('#readout'); if (!html) { r.style.display = 'none'; return; } r.innerHTML = html; r.style.display = 'block'; },
    legend(items) {
      const L = $('#legend'); if (!items || !items.length) { L.style.display = 'none'; return; }
      L.innerHTML = items.map(i => `<div><i style="background:${i.c}"></i>${i.t}</div>`).join(''); L.style.display = 'block';
    },
    toast(t) { const T = $('#toast'); T.textContent = t; T.classList.add('show'); clearTimeout(T._t); T._t = setTimeout(() => T.classList.remove('show'), 2600); },
    // điều khiển
    controlsBox: null,
    toggle(id, text, value, cb) {
      const w = el('div', { class: 'ctl' });
      const lab = el('label', { class: 'sw' }); const inp = el('input', { type: 'checkbox' }); inp.checked = value;
      lab.append(inp, document.createTextNode(text)); w.append(lab); api.controlsBox.append(w);
      const set = (v, silent) => { inp.checked = v; cb(v); if (!silent) track('control', { id, value: v }); };
      inp.addEventListener('change', () => set(inp.checked));
      ctrls[id] = { set: v => set(v, true), get: () => inp.checked };
      cb(value); return ctrls[id];
    },
    slider(id, text, o, cb) {
      const w = el('div', { class: 'ctl' });
      const vEl = el('span'); const lab = el('label', {}, `<span>${text}</span>`); lab.append(vEl);
      const inp = el('input', { type: 'range', min: o.min, max: o.max, step: o.step || 1 }); inp.value = o.value;
      w.append(lab, inp); api.controlsBox.append(w);
      const fmt = o.format || (v => v);
      const apply = v => { vEl.textContent = fmt(+v); cb(+v); };
      let tm; inp.addEventListener('input', () => { apply(inp.value); clearTimeout(tm); tm = setTimeout(() => track('control', { id, value: +inp.value }), 400); });
      ctrls[id] = { set: v => { inp.value = v; apply(v); }, get: () => +inp.value, input: inp };
      apply(o.value); return ctrls[id];
    },
    choice(id, text, options, value, cb) {
      const w = el('div', { class: 'ctl' }); if (text) w.append(el('label', {}, `<span>${text}</span>`));
      const seg = el('div', { class: 'seg' });
      const btns = options.map(op => { const b = el('button', { type: 'button' }, op.t); b.dataset.v = op.v; seg.append(b); return b; });
      w.append(seg); api.controlsBox.append(w);
      const set = (v, silent) => { btns.forEach(b => b.classList.toggle('on', b.dataset.v == v)); cb(v); if (!silent) track('control', { id, value: v }); };
      btns.forEach(b => b.addEventListener('click', () => set(b.dataset.v)));
      ctrls[id] = { set: v => set(v, true), get: () => btns.find(b => b.classList.contains('on'))?.dataset.v };
      set(value, true); return ctrls[id];
    },
    heading(t) { api.controlsBox.append(el('h4', {}, t)); },
    set(id, v) { ctrls[id]?.set(v); },
    get(id) { return ctrls[id]?.get(); },
    done(taskId) {
      if (auto || !touched) return; // bước hướng dẫn tự đặt giá trị thì không tính là học sinh làm
      const t = tasks.find(x => x.id === taskId); if (!t || t.done) return;
      t.done = true; renderTasks(); api.toast('✓ Hoàn thành: ' + t.short);
      track('task_done', { task: taskId, ms: Date.now() - session.start });
      if (tasks.every(x => x.done)) { setTimeout(() => api.toast('🎉 Em đã hoàn thành tất cả nhiệm vụ của module!'), 2700); track(def.sub ? 'model_complete' : 'module_complete', { ms: Date.now() - session.start }); }
    },
    paused: false, speed: 1,
    // hình học dùng chung
    textSprite(text, { size = 0.2, color = '#fff', bg = null, font = 600 } = {}) {
      const c = document.createElement('canvas'); const ctx = c.getContext('2d');
      const fs = 64; ctx.font = `${font} ${fs}px 'Be Vietnam Pro',sans-serif`;
      const w = Math.ceil(ctx.measureText(text).width) + 32; c.width = w; c.height = fs + 32;
      ctx.font = `${font} ${fs}px 'Be Vietnam Pro',sans-serif`;
      if (bg) { ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(0, 0, w, c.height, 18); ctx.fill(); }
      ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(text, 16, c.height / 2 + 2);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
      s.scale.set(size * w / c.height, size, 1); return s;
    },
    arrow(from, to, color = 0xffffff, headLen = 0.12, headW = 0.06) {
      return arrow3(from, to, color, { r: Math.max(headW * .28, .004), head: headLen * 1.5, hr: 2.5, emissive: .45 });
    },
    tube(points, radius = 0.01, color = 0xffffff, opts = {}) {
      const curve = new THREE.CatmullRomCurve3(points, !!opts.closed);
      const g = new THREE.TubeGeometry(curve, opts.seg || Math.max(48, points.length * 10), radius, 12, !!opts.closed);
      const m = opts.lit ? new THREE.MeshStandardMaterial({ color, roughness: .5, transparent: !!opts.opacity, opacity: opts.opacity ?? 1 }) : new THREE.MeshBasicMaterial({ color, transparent: !!opts.opacity, opacity: opts.opacity ?? 1, toneMapped: false });
      const mesh = new THREE.Mesh(g, m); mesh.userData.curve = curve; mesh.userData.noShadow = true; return mesh;
    },
    glow(color = '#ffcc55', size = 6) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, color); g.addColorStop(.35, color + '88'); g.addColorStop(1, color + '00');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      s.scale.set(size, size, 1); return s;
    },
    // các hạt chạy dọc đường cong – dùng cho gió, dòng biển, dòng chảy
    flowAlong(curve, { count = 20, color = 0xffffff, size = 0.03, speed = 0.08, parent = scene } = {}) {
      const geo = new THREE.SphereGeometry(size, 12, 10); const mat = new THREE.MeshBasicMaterial({ color, toneMapped: false });
      const im = new THREE.InstancedMesh(geo, mat, count); im.frustumCulled = false; im.userData.noShadow = true; parent.add(im);
      const off = Array.from({ length: count }, (_, i) => i / count); const m4 = new THREE.Matrix4();
      api.onTick(dt => {
        if (!im.visible || !dt) { if (im.userData.init) return; } im.userData.init = 1;
        for (let i = 0; i < count; i++) {
          off[i] = (off[i] + dt * speed) % 1; const p = curve.getPointAt(off[i]);
          m4.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m4);
        }
        im.instanceMatrix.needsUpdate = true;
      });
      return im;
    },
  };
  const ctrls = {}; const hotspots = []; let flight = null, auto = true, touched = false;
  ['pointerdown', 'input', 'keydown'].forEach(e => document.querySelector('#app').addEventListener(e, ev => { if (!ev.target.closest?.('.nav,.steps-dots,.tabs,.fam,#bar')) touched = true; }, true));

  // ---------- bảng điều khiển ----------
  const steps = def.steps || [];
  const tasks = (def.tasks || []).map(t => ({ ...t, short: t.short || t.text.replace(/<[^>]+>/g, '').slice(0, 48), done: false }));
  const body = $('#panel .body');
  const paneExplore = el('div'); const paneTasks = el('div'); const paneSrc = el('div', { class: 'src' });
  body.append(paneExplore, paneTasks, paneSrc);
  const dots = el('div', { class: 'steps-dots' }); const stepBox = el('div', { class: 'step' });
  const nav = el('div', { class: 'nav' });
  const prev = el('button', { type: 'button' }, '← Trước'); const next = el('button', { type: 'button', class: 'primary' }, 'Tiếp →');
  nav.append(prev, next);
  const cbox = el('div', { class: 'controls' }); api.controlsBox = cbox;
  const deepBox = el('div', { class: 'deep' }); nav.classList.add('stick');
  paneExplore.append(dots, stepBox, cbox, deepBox, nav);
  const deepAll = DEEP[String(def.id).replace('3D-', '')] || [];
  const DK = { c: 'Cơ chế', s: 'Số liệu', v: 'Ví dụ', n: 'Việt Nam', l: 'Lưu ý', m: 'Mở rộng' };
  const seen = new Set(); let cur = -1, stepT = Date.now();
  steps.forEach((s, i) => { const b = el('button', { type: 'button', title: s.title }, String(i + 1)); b.onclick = () => go(i); dots.append(b); });
  function go(i) {
    if (i < 0 || i >= steps.length) return;
    if (cur >= 0) track('step_leave', { step: cur + 1, ms: Date.now() - stepT });
    cur = i; stepT = Date.now(); seen.add(i);
    [...dots.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('seen', seen.has(k)); });
    stepBox.innerHTML = `<h2>${i + 1}. ${steps[i].title}</h2>${steps[i].html || ''}${deepAll[i] ? '<button type="button" class="deep-go">Đọc chi tiết khoa học ↓</button>' : ''}`;
    deepBox.innerHTML = deepAll[i] ? `<h3>Chi tiết khoa học</h3>${deepAll[i].map(([k, t]) => `<div class="dp dp-${k}"><b class="dk">${DK[k]}</b><p>${t}</p></div>`).join('')}` : '';
    const dg = stepBox.querySelector('.deep-go'); if (dg) dg.onclick = () => { deepBox.scrollIntoView({ behavior: 'smooth', block: 'start' }); track('deep', { step: i + 1 }); };
    body.scrollTop = 0; prev.disabled = i === 0; next.textContent = i === steps.length - 1 ? 'Làm nhiệm vụ →' : 'Tiếp →';
    api.hideInfo();
    auto = true; touched = false; try { steps[i].enter?.(api); } catch (e) { console.error(e); } auto = false; polish();
    track('step', { step: i + 1, title: steps[i].title });
  }
  prev.onclick = () => go(cur - 1);
  next.onclick = () => { if (cur === steps.length - 1) showTab('tasks'); else go(cur + 1); };

  function renderTasks() {
    paneTasks.innerHTML = '<p style="font-size:13px;color:var(--muted);margin-top:0">Thao tác trực tiếp trên mô hình. Nhiệm vụ tự đánh dấu khi em làm đúng.</p>';
    tasks.forEach(t => paneTasks.append(el('div', { class: 'task' + (t.done ? ' done' : '') },
      `<div class="ck">${t.done ? '✓' : ''}</div><div><p>${t.text}</p>${t.hint ? `<small>Gợi ý: ${t.hint}</small>` : ''}</div>`)));
    const tb = $('#panel .tab[data-t="tasks"]'); if (tb) tb.textContent = `Nhiệm vụ (${tasks.filter(t => t.done).length}/${tasks.length})`;
  }
  paneSrc.innerHTML = `<p style="font-size:13px;color:var(--muted);margin-top:0">Mô hình do AIDA dựng lại bằng WebGL, Việt hoá và đối chiếu với SGK Địa lí 10 (Kết nối tri thức). Tư liệu gốc tham khảo:</p><ul>${(def.sources || []).map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${s.t}</a>${s.n ? ` – ${s.n}` : ''}</li>`).join('')}${EDU(def.id)}</ul>${def.note ? `<p style="font-size:12.5px;color:var(--muted)">${def.note}</p>` : ''}`;
  function showTab(t) {
    document.querySelectorAll('#panel .tab').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    paneExplore.style.display = t === 'explore' ? '' : 'none'; paneTasks.style.display = t === 'tasks' ? '' : 'none'; paneSrc.style.display = t === 'src' ? '' : 'none';
    track('tab', { tab: t });
  }
  document.querySelectorAll('#panel .tab').forEach(b => (b.onclick = () => showTab(b.dataset.t)));

  // ---------- HUD ----------
  const hud = $('#hud');
  const bPlay = el('button', { type: 'button' }, '⏸ Tạm dừng');
  bPlay.onclick = () => { api.paused = !api.paused; bPlay.textContent = api.paused ? '▶ Chạy' : '⏸ Tạm dừng'; track('control', { id: 'pause', value: api.paused }); };
  const bSpeed = el('button', { type: 'button' }, 'Tốc độ ×1');
  const speeds = [0.5, 1, 2, 4]; let si = 1;
  bSpeed.onclick = () => { si = (si + 1) % speeds.length; api.speed = speeds[si]; bSpeed.textContent = `Tốc độ ×${speeds[si]}`; };
  const bLbl = el('button', { type: 'button', class: 'on' }, 'Nhãn');
  bLbl.onclick = () => { labelsOn = !labelsOn; bLbl.classList.toggle('on', labelsOn); };
  const bReset = el('button', { type: 'button' }, '⟲ Góc nhìn');
  bReset.onclick = () => { if (steps[cur]?.enter) { auto = true; steps[cur].enter(api); auto = false; } else if (def.view) api.fly(def.view.pos, def.view.target); };
  hud.append(bPlay, bSpeed, bLbl, bReset);
  $('#bar .full').onclick = () => { const d = document.documentElement; document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen?.(); };

  // ---------- chọn đối tượng (hotspot) ----------
  const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2(); let downAt = null;
  function pick(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const objs = hotspots.filter(h => isVisible(h.obj)).map(h => h.obj);
    const hit = ray.intersectObjects(objs, true)[0];
    if (!hit) return null;
    let o = hit.object; while (o && !o.userData.hotspot) o = o.parent;
    return o ? { o, info: o.userData.hotspot, point: hit.point } : null;
  }
  function isVisible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  renderer.domElement.addEventListener('pointerdown', e => (downAt = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener('pointerup', e => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const h = pick(e); if (!h) return;
    const info = typeof h.info === 'function' ? h.info(h.point) : h.info;
    if (!info) return;
    api.showInfo(info.title, info.html || ''); track('hotspot', { id: info.id || info.title });
    info.onPick?.(api);
  });
  renderer.domElement.addEventListener('pointermove', e => {
    if (e.buttons) return; renderer.domElement.style.cursor = pick(e) ? 'pointer' : 'grab';
  });

  // ---------- dựng cảnh của module ----------
  // hoàn thiện cảnh: nền trời, bóng đổ
  let lit = null;
  function polish() {
    if (scene.background?.isColor && !api.keepBg) { const c = scene.background, l = c.r * .3 + c.g * .6 + c.b * .1; if (l > .16) sky(api); else scene.background = null; }
    if (api.noShadow || def.noShadow) return;
    if (!lit) { let best = null; scene.traverse(o => { if (o.isDirectionalLight && (!best || o.intensity > best.intensity)) best = o; }); if (!best) return; lit = best;
      lit.castShadow = true; lit.shadow.mapSize.setScalar(small ? 1024 : 2048); lit.shadow.bias = -.0004; lit.shadow.normalBias = .03; lit.shadow.radius = 5; scene.add(lit.target); lit.userData.dir = lit.position.clone().normalize(); }
    scene.traverse(o => { if (!o.isMesh || o.userData.shOk) return; o.userData.shOk = 1; let p = o, no = false; while (p) { if (p.userData.noShadow) no = true; p = p.parent; } if (no || !(o.material?.isMeshStandardMaterial)) return; o.receiveShadow = true; o.castShadow = !(o.material.transparent && o.material.opacity < .95) && !o.userData.noCast; });
  }
  // bảng số liệu cao, rộng: dời khung nhìn để cảnh không bị che
  let vo = 0, rk = 0; function makeRoom() { if (rk++ % 8 === 0) { const r = $('#readout'); makeRoom.t = state2d.w > 640 && r.offsetHeight > state2d.h * .36 ? (r.offsetWidth + 12) / 2 : 0; } if (Math.abs(makeRoom.t - vo) > .5) { vo += (makeRoom.t - vo) * .12; if (vo > 1) camera.setViewOffset(state2d.w, state2d.h, vo, 0, state2d.w, state2d.h); else camera.clearViewOffset(); } }
  function aimSun() { if (!lit?.castShadow) return; const R = clamp2(camera.position.distanceTo(controls.target) * .95, 1, api.shadowR || 60); const c = lit.shadow.camera; if (Math.abs((c.right || 0) - R) > R * .12) { c.left = c.bottom = -R; c.right = c.top = R; c.near = .1; c.far = R * 8; c.updateProjectionMatrix(); lit.shadow.normalBias = R * .004; } lit.target.position.copy(controls.target); lit.position.copy(controls.target).addScaledVector(lit.userData.dir, R * 3.5); }
  const clamp2 = (v, a, b) => Math.min(b, Math.max(a, v));
  await def.setup(api);
  if (def.view) { camera.position.set(...def.view.pos); controls.target.set(...def.view.target); }
  renderTasks(); showTab('explore'); go(0);
  $('#loading').style.display = 'none';
  track('open', { title: def.title });

  // ---------- xếp nhãn: không đè nhau, không đè bảng số liệu, có gạch dẫn khi phải dời ----------
  const NS = 'http://www.w3.org/2000/svg'; const lead = document.createElementNS(NS, 'svg'); lead.setAttribute('class', 'lead'); layer.prepend(lead);
  const OFF = [[0, 0], [0, -1], [0, 1], [0, -2], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, 2], [1, -2], [-1, -2], [0, -3], [1, 2], [-1, 2], [0, 3], [1.6, 0], [-1.6, 0], [1, -3], [-1, -3], [0, -4]]; let frameNo = 0;
  function layoutLabels() {
    frameNo++; const W = state2d.w, H = state2d.h; const boxes = [];
    const sr = (layoutLabels.sr && frameNo % 20) ? layoutLabels.sr : (layoutLabels.sr = stage.getBoundingClientRect());
    if (!layoutLabels.hud || frameNo % 10 === 1) layoutLabels.hud = ['#legend', '#readout', '#hud', '#info'].map(q => $(q)).filter(e => e && e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return [r.left - sr.left - 3, r.top - sr.top - 3, r.right - sr.left + 3, r.bottom - sr.top + 3]; });
    boxes.push(...layoutLabels.hud); const V = [];
    for (const o of labels) {
      let vis = labelsOn && isVisible(o);
      if (vis && o.userData.globe) { const g = o.userData.globe; o.getWorldPosition(tmp); const n = tmp.clone().sub(g.center).normalize(); camDir.copy(camera.position).sub(tmp).normalize(); vis = n.dot(camDir) > 0.12; }
      if (vis) { o.getWorldPosition(tmp); tmp.project(camera); const x = (tmp.x + 1) / 2 * W, y = (1 - tmp.y) / 2 * H; if (tmp.z > 1 || tmp.z < -1 || x < -30 || y < -30 || x > W + 30 || y > H + 30) vis = false; else { o._x = x; o._y = y; o._z = tmp.z; if (o.userData.from) { tmp.copy(o.userData.from); (o.parent || scene).localToWorld(tmp).project(camera); o._fx = (tmp.x + 1) / 2 * W; o._fy = (1 - tmp.y) / 2 * H; } } }
      if (!vis) { if (o._on !== false) { o.element.classList.add('hidden'); o._on = false; } o._k = 0; continue; }
      if (o._on !== true) { o.element.classList.remove('hidden'); o._on = true; o._w = 0; }
      if (!o._w || o._t !== o.element.innerHTML.length || frameNo % 60 === 0) { o._w = o.element.offsetWidth; o._h = o.element.offsetHeight; o._t = o.element.innerHTML.length; }
      const c = o.element.classList; o._p = (o.userData.prio || 0) + (c.contains('big') ? 3 : 0) + (c.contains('warm') || c.contains('cold') ? 1 : 0) - (c.contains('plain') ? 1 : 0); V.push(o);
    }
    V.sort((a, b) => b._p - a._p || a._z - b._z); let path = '';
    for (const o of V) {
      const w = o._w / 2 + 2, h = o._h / 2 + 1.5; const plain = o.element.classList.contains('plain');
      const test = k => { const [a, b] = OFF[k]; let x = o._x + a * (w + 10), y = o._y + b * (2 * h + 5); if (!plain) { x = Math.min(W - w - 3, Math.max(w + 3, x)); y = Math.min(H - h - 3, Math.max(h + 3, y)); } const r = [x - w, y - h, x + w, y + h]; for (const q of boxes) if (r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]) return null; return [x, y, r]; };
      let hit = test(o._k || 0), k = o._k || 0; if (hit && k && frameNo % 15 === 0) { const z = test(0); if (z) { hit = z; k = 0; } }
      if (!hit) for (let i = 0; i < (plain ? 3 : OFF.length); i++) { hit = test(i); if (hit) { k = i; break; } }
      if (!hit) { o.element.style.opacity = 0; o.element.style.pointerEvents = 'none'; o._vis = false; continue; }
      if (o._vis === false || o._vis == null) { o.element.style.opacity = 1; if (o.userData.click) o.element.style.pointerEvents = 'auto'; o._dx = hit[0] - o._x; o._dy = hit[1] - o._y; o._vis = true; }
      o._k = k; boxes.push(hit[2]); const tx = hit[0] - o._x, ty = hit[1] - o._y; o._dx += (tx - o._dx) * .3; o._dy += (ty - o._dy) * .3;
      o.element.style.transform = `translate(-50%,-50%) translate(${(o._x + o._dx).toFixed(1)}px,${(o._y + o._dy).toFixed(1)}px)`;
      if (o._fx != null) path += `M${o._fx.toFixed(1)} ${o._fy.toFixed(1)}L${(o._x + o._dx).toFixed(1)} ${(o._y + o._dy).toFixed(1)}M${(o._fx - 2.5).toFixed(1)} ${o._fy.toFixed(1)}a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0`;
      else if (!plain && Math.hypot(o._dx, o._dy) > h + 4) path += `M${o._x.toFixed(1)} ${o._y.toFixed(1)}L${(o._x + o._dx).toFixed(1)} ${(o._y + o._dy).toFixed(1)}`;
    }
    if (path !== lead._d) { lead._d = path; lead.innerHTML = path ? `<path d="${path}"/>` : ''; }
  }

  // ---------- vòng lặp ----------
  const clock = new THREE.Clock(); let elapsed = 0; const tmp = new THREE.Vector3(); const camDir = new THREE.Vector3();
  renderer.setAnimationLoop(() => {
    const raw = Math.min(clock.getDelta(), 0.05);
    const dt = api.paused ? 0 : raw * api.speed; elapsed += dt;
    if (flight) {
      const k = Math.min((performance.now() - flight.s) / flight.ms, 1), e = ease(k);
      camera.position.lerpVectors(flight.p0, flight.p1, e); controls.target.lerpVectors(flight.t0, flight.t1, e);
      if (k >= 1) flight = null;
    }
    for (const f of tickers) f(dt, elapsed, raw);
    controls.update(); aimSun(); makeRoom();
    { const d = camera.position.distanceTo(controls.target); const n = Math.min(1, Math.max(.004, d * .025)); if (Math.abs(n - camera.near) > n * .1) { camera.near = n; camera.far = 2400; camera.updateProjectionMatrix(); } }
    layoutLabels();
    renderer.render(scene, camera);
  });
  // lệnh từ web lớp học (VD: mở lại đúng bước khi học sinh trả lời sai)
  addEventListener('message', e => { const d = e.data || {}; if (d.aida === 'goStep' && d.step) { showTab('explore'); go(Math.min(d.step, steps.length) - 1); track('review_from_quiz', { step: d.step }); } });
  addEventListener('pagehide', () => track('close', { ms: Date.now() - session.start, steps_seen: seen.size, steps_total: steps.length, tasks_done: tasks.filter(t => t.done).length, tasks_total: tasks.length }));
  window.AIDA_LAB = api; // để kiểm thử
  return api;
}

// ---------- quả địa cầu dùng chung ----------
export function makeGlobe(api, { radius = 1, texture = null, color = 0x2a6fb0, grid = true, lines = [], gc = null, halo = true, clouds = null, night = null } = {}) {
  const g = new THREE.Group(); const hr = texture?.userData?.hr;
  const mat = texture ? new THREE.MeshStandardMaterial({ map: texture, roughness: 1, metalness: 0, roughnessMap: hr || null, bumpMap: hr || null, bumpScale: 1.6 }) : new THREE.MeshStandardMaterial({ color, roughness: .9 });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 128, 96), mat); mesh.userData.noCast = true; g.add(mesh); g.userData.mesh = mesh; g.userData.noShadow = true;
  if (night) { mat.emissiveMap = night; mat.emissive = new THREE.Color(0xffffff); mat.emissiveIntensity = 1.25; // ánh đèn đô thị chỉ hiện ở nửa tối
    mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\ntotalEmissiveRadiance*=1.-smoothstep(.0,.06,dot(reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.04)),vec3(.333)));'); }; }
  if (halo) g.add(atmosphere(radius));
  if (clouds) { const c = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.012, 96, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, alphaMap: clouds, transparent: true, opacity: .8, depthWrite: false, roughness: 1 })); g.add(c); g.userData.clouds = c; api.onTick(dt => { c.rotation.y += dt * .012; }); }
  if (grid) {
    const gm = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 });
    for (let lat = -60; lat <= 60; lat += 30) g.add(circleLat(lat, radius * 1.002, gm));
    for (let lon = 0; lon < 180; lon += 30) g.add(meridian(lon, radius * 1.002, gm));
  }
  const special = { 0: ['Xích đạo', 0xffd166], 23.45: ['Chí tuyến Bắc', 0xff9f6e], '-23.45': ['Chí tuyến Nam', 0xff9f6e], 66.55: ['Vòng cực Bắc', 0x8fd3ff], '-66.55': ['Vòng cực Nam', 0x8fd3ff] };
  lines.forEach(lat => {
    const [name, col] = special[lat] || [`${lat}°`, 0xffffff];
    const l = circleLat(+lat, radius * 1.004, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .85 })); g.add(l);
    (g.userData.lineLabels ||= []).push(api.label(name, { cls: 'sm', pos: latLonToVec3(+lat, -20, radius * 1.03), parent: g, globe: gc || { center: new THREE.Vector3(), radius } }));
  });
  return g;
}
// viền khí quyển xanh mờ quanh quả cầu
export function atmosphere(radius, { color = 0x8cc8ff, size = 1.085, power = 1 } = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius * size, 96, 64), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, k: { value: power }, e: { value: Math.sqrt(1 - 1 / (size * size)) } },
    vertexShader: 'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying vec3 n,p;uniform vec3 c;uniform float k,e;void main(){float d=abs(dot(normalize(n),normalize(-p)));float a=clamp(d/e,0.,1.);gl_FragColor=vec4(c,pow(a,2.2)*.5*k);}' }));
  m.userData.noShadow = true; m.renderOrder = -1; return m;
}
export function circleLat(lat, r, mat) {
  const pts = []; for (let i = 0; i <= 128; i++) pts.push(latLonToVec3(lat, -180 + i * 360 / 128, r));
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
}
export function meridian(lon, r, mat) {
  const pts = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * 360; const lat = a <= 180 ? 90 - a : a - 270; const ln = a <= 180 ? lon : lon + 180; pts.push(latLonToVec3(lat, ln, r)); }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
}
// đường cong trên mặt cầu nối các điểm (lat,lon)
export function geoCurve(pairs, r) {
  const pts = []; for (let i = 0; i < pairs.length - 1; i++) {
    const a = latLonToVec3(...pairs[i], 1), b = latLonToVec3(...pairs[i + 1], 1);
    for (let k = 0; k < 8; k++) pts.push(a.clone().lerp(b, k / 8).normalize().multiplyScalar(r));
  }
  pts.push(latLonToVec3(...pairs[pairs.length - 1], r));
  return new THREE.CatmullRomCurve3(pts);
}
// nền sao
export function starfield(scene, n = 2200, r = 900) {
  const g = new THREE.BufferGeometry(); const p = new Float32Array(n * 3), c = new Float32Array(n * 3); const k = new THREE.Color();
  for (let i = 0; i < n; i++) { const band = i % 3 === 0; const v = new THREE.Vector3().randomDirection(); if (band) { v.y *= .16; v.applyAxisAngle(new THREE.Vector3(1, 0, .4).normalize(), .9).normalize(); } v.multiplyScalar(r * (0.8 + Math.random() * 0.2)); p.set([v.x, v.y, v.z], i * 3); const b = Math.pow(Math.random(), 3) * .85 + (band ? .12 : .2); k.setHSL(Math.random() < .7 ? .6 : .09, .45, .75).multiplyScalar(b); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const s = new THREE.Points(g, new THREE.PointsMaterial({ map: puffTex(), size: 3.4, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  s.renderOrder = -50; s.frustumCulled = false; scene.add(s); return s;
}
