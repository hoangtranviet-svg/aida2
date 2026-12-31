// Sân khấu 3D: dựng và điều khiển mọi mô hình (three.js r160)
const Stage = (() => {
  const V3 = THREE.Vector3, D = Math.PI / 180, C = x => new THREE.Color(x);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const small = Math.min(innerWidth, innerHeight) < 600, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let renderer, scene, camera, box, labelBox, cur = null, T = 0, onPick = () => {}, onHover = () => {};
  const cache = {}, tex = {}, img = {}, state = {};
  const cam = { lat: 10, lon: 20, dist: 4, tgt: new V3() }, goal = { lat: 10, lon: 20, dist: 4, tgt: new V3() };
  let tripOn = false, tripV = null; const off = { lat: 0, lon: 0 };
  let mode = 'rotate', onView = () => {};
  let lim = { lat: [-80, 80], dist: [1.5, 8] }, free = { x: 0, y: 0, w: 1, h: 1 }, idle = 0, zoomF = 1;

  // vĩ độ, kinh độ -> toạ độ trên quả cầu
  const ll = (lat, lon, r = 1) => { const p = (90 - lat) * D, t = (lon + 180) * D; return new V3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); };
  const toLL = v => { const n = v.clone().normalize(); let lon = Math.atan2(n.z, -n.x) / D - 180; if (lon < -180) lon += 360; return [90 - Math.acos(clamp(n.y, -1, 1)) / D, lon]; };

  // số ngẫu nhiên cố định để mô hình luôn giống nhau
  const rng = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
  const fbm = (x, y, n = 4) => { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a *= .5; } return s; };

  // ---------- tải ảnh ----------
  async function load(progress) {
    const list = [['earth', 'img/earth.jpg', 1301256], ['topo', 'img/topo.png', 337634], ['water', 'img/water.png', 106595], ['clouds', 'img/clouds.png', 277666], ['na', 'img/bacmi.jpg', 380437]];
    const total = list.reduce((s, l) => s + l[2], 0); let got = 0;
    await Promise.all(list.map(async ([k, url]) => {
      const r = await fetch(url); if (!r.ok) throw new Error(url);
      const rd = r.body.getReader(), parts = [];
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; progress(Math.min(1, got / total)); }
      const u = URL.createObjectURL(new Blob(parts, { type: url.endsWith('jpg') ? 'image/jpeg' : 'image/png' }));
      const im = new Image(); im.src = u; await im.decode(); img[k] = im;
      const t = tex[k] = new THREE.Texture(im); t.needsUpdate = true; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping;
      if (k === 'na') { t.wrapS = THREE.ClampToEdgeWrapping; t.anisotropy = 16; } if (k !== 'topo' && k !== 'water') t.colorSpace = THREE.SRGBColorSpace;
    }));
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img.topo, 0, 0, 2048, 1024); const d = g.getImageData(0, 0, 2048, 1024).data;
    const h = new Uint8Array(2048 * 1024); for (let i = 0; i < h.length; i++) h[i] = d[i * 4];
    state.elev = (lat, lon) => { const x = (lon + 180) / 360 * 2048 - .5, y = (90 - lat) / 180 * 1024 - .5, i = Math.floor(x), j = Math.floor(y), a = (p, q) => h[clamp(q, 0, 1023) * 2048 + ((p % 2048) + 2048) % 2048]; return mix(mix(a(i, j), a(i + 1, j), x - i), mix(a(i, j + 1), a(i + 1, j + 1), x - i), y - j); };
  }

  // ---------- khởi tạo ----------
  function init(el, labels) {
    box = el; labelBox = labels;
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 2)); renderer.shadowMap.enabled = !small; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    el.appendChild(renderer.domElement); scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(38, 1, .05, 200);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: C('#030612') }, b: { value: C('#0b1a3c') }, k: { value: 0 }, ca: { value: C('#7fb4da') }, cb: { value: C('#eef4f3') } },
      vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;uniform vec3 a,b,ca,cb;uniform float k;void main(){float t=smoothstep(-.7,.8,p.y);vec3 n=mix(b,a,t);vec3 d=mix(cb,ca,smoothstep(-.15,.7,p.y));gl_FragColor=vec4(pow(mix(n,d,k),vec3(1./2.2)),1.);}' }));
    scene.add(sky); state.sky = sky;
    const r = rng(7), n = 1800, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = new V3(r() - .5, r() - .5, r() - .5).normalize().multiplyScalar(80); p.set([v.x, v.y, v.z], i * 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3));
    state.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: .7 })); scene.add(state.stars);
    drag(el); requestAnimationFrame(loop);
  }

  // ---------- vật liệu dùng chung ----------
  function globe({ clouds = true, seg = 96 } = {}) {
    const g = new THREE.Group();
    const e = new THREE.Mesh(new THREE.SphereGeometry(1, seg, seg / 2 | 0), new THREE.MeshPhongMaterial({ map: tex.earth, bumpMap: tex.topo, bumpScale: small ? .6 : 1.2, specularMap: tex.water, specular: C('#3b4a5c'), shininess: 18 }));
    e.material.color.setScalar(1.15); g.add(e); g.earth = e;
    if (clouds) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.008, 72, 36), new THREE.MeshLambertMaterial({ map: tex.clouds, transparent: true, opacity: .75, depthWrite: false })); g.add(c); g.clouds = c; }
    g.add(halo()); return g;
  }
  const halo = (r = 1.16, col = '#5aa8ff') => new THREE.Mesh(new THREE.SphereGeometry(r, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: C(col) } },
    vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 n,v;uniform vec3 c;void main(){float f=pow(clamp(-dot(n,v)*1.75,0.,1.),3.2);gl_FragColor=vec4(c,f*.75);}' }));
  const lights = (g, day = false) => { g.add(new THREE.HemisphereLight(0xffffff, day ? 0x9aa58c : 0x8fa6c8, day ? 1.5 : 2.1)); const s = new THREE.DirectionalLight(0xfff2dd, day ? 2.6 : 1.3); s.position.set(-4, 6, 5); g.add(s); return s; };
  // lớp tô màu theo vĩ độ, ranh giới uốn lượn
  function bandShell(bands, { wob = 0, op = .62, r = 1.012 } = {}) {
    const N = 14, lo = [], hi = [], col = [], id = [];
    for (let i = 0; i < N; i++) { const b = bands[i] || [200, 201, '#000', -1]; lo.push(b[0]); hi.push(b[1]); col.push(C(b[2])); id.push(b[3]); }
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { lo: { value: lo }, hi: { value: hi }, col: { value: col }, id: { value: id }, sel: { value: -1 }, wob: { value: wob }, op: { value: op } },
      vertexShader: 'varying vec3 o,n;void main(){o=normalize(position);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 o,n;uniform float lo[${N}],hi[${N}],id[${N}];uniform vec3 col[${N}];uniform float sel,wob,op;
      void main(){float lat=degrees(asin(clamp(o.y,-1.,1.)));float l=atan(o.z,-o.x);float w=(sin(l*2.+.7)*.5+sin(l*3.+2.1)*.32+sin(l*7.+lat*.05)*.18)*wob*smoothstep(4.,28.,abs(lat))*(1.-smoothstep(76.,88.,abs(lat)));
      lat+=w;vec4 c=vec4(0.);for(int i=0;i<${N};i++){if(lat>=lo[i]&&lat<hi[i]){float e=min(lat-lo[i],hi[i]-lat);float k=op;if(sel>=0.)k=abs(id[i]-sel)<.5?min(.92,op+.22):op*.3;vec3 q=mix(vec3(1.),col[i],smoothstep(.25,.6,e));c=vec4(q,mix(.85,k,smoothstep(.25,.6,e)));}}
      float s=.62+.5*max(0.,dot(n,normalize(vec3(-.35,.55,.75))));gl_FragColor=vec4(pow(c.rgb*s,vec3(1./1.5)),c.a);}` });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 48), m); mesh.wobble = lat => 0; return mesh;
  }
  const ring = (lat, r = 1.014, col = '#ffffff', op = .7) => { const p = []; for (let i = 0; i <= 128; i++) p.push(ll(lat, i / 128 * 360 - 180, r)); return new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); };
  const tube = (pts, r, col, closed = false, op = 1) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), 72, r, 8, closed), new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op }));
  const cone = (r, h, col) => new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), new THREE.MeshBasicMaterial({ color: col }));
  const aim = (o, dir) => o.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir.clone().normalize());
  // mũi tên cong: thân ống và đầu nhọn
  function arrow(pts, r, col) { const g = new THREE.Group(), cv = new THREE.CatmullRomCurve3(pts), end = cv.getPoint(1), d = cv.getTangent(1); g.add(tube(pts, r, col)); const h = cone(r * 3.2, r * 8, col); h.position.copy(end); aim(h, d); g.add(h); return g; }

  // ---------- cây cối: gộp các khối đơn giản, tô màu theo đỉnh ----------
  function merge(parts) {
    const pos = [], nor = [], col = [];
    for (const [geo, color, m] of parts) { let g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m); g.computeVertexNormals(); const c = C(color); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return b;
  }
  const M = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, x * 9 + z * 5, rz)), new V3(sx, sy, sz));
  const ico = d => new THREE.IcosahedronGeometry(1, d), cyl = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n);
  const PLANTS = {
    rain: () => [[cyl(.035, .06, 1), '#6b5138', M(0, .5, 0)], [ico(1), '#1f6d34', M(0, 1.02, 0, .34, .2, .34)], [ico(1), '#2c8442', M(.2, .86, .08, .24, .16, .24)], [ico(1), '#175a2a', M(-.2, .8, -.06, .24, .15, .24)]],
    palm: () => [[cyl(.02, .035, .7), '#8a6b45', M(0, .35, 0)], ...[0, 1, 2, 3, 4, 5].map(i => [new THREE.ConeGeometry(.05, .4, 4), i % 2 ? '#3c9a4a' : '#2f8440', new THREE.Matrix4().makeTranslation(0, .7, 0).multiply(new THREE.Matrix4().makeRotationY(i * 1.047)).multiply(new THREE.Matrix4().makeRotationZ(-1.75)).multiply(new THREE.Matrix4().makeTranslation(0, .2, 0))])],
    acacia: () => [[cyl(.022, .04, .5), '#6a4d33', M(0, .25, 0)], [cyl(.015, .02, .28), '#6a4d33', M(.09, .5, 0, 1, 1, 1, 0, -.7)], [ico(1), '#7d8f35', M(0, .6, 0, .4, .07, .4)], [ico(1), '#91a13d', M(.18, .66, .05, .24, .05, .24)]],
    grassTall: () => [0, 1, 2, 3, 4, 5, 6].map(i => [new THREE.ConeGeometry(.022, .26 + (i % 3) * .05, 3), ['#c9b04a', '#b79d3d', '#d8c26a'][i % 3], M(Math.cos(i * 2.4) * .06, .13, Math.sin(i * 2.4) * .06, 1, 1, 1, Math.sin(i) * .25, Math.cos(i * 3) * .25)]),
    grass: () => [0, 1, 2, 3, 4].map(i => [new THREE.ConeGeometry(.02, .13, 3), ['#93b04a', '#a8bd55', '#7f9c40'][i % 3], M(Math.cos(i * 2.4) * .05, .06, Math.sin(i * 2.4) * .05, 1, 1, 1, Math.sin(i) * .3, Math.cos(i * 3) * .3)]),
    cactus: () => [[cyl(.05, .055, .5, 8), '#4f7d4a', M(0, .25, 0)], [cyl(.03, .03, .16, 7), '#4f7d4a', M(.1, .24, 0, 1, 1, 1, 0, -1.57)], [cyl(.032, .032, .2, 7), '#5b8b55', M(.17, .33, 0)], [cyl(.028, .028, .14, 7), '#4f7d4a', M(-.09, .32, 0, 1, 1, 1, 0, 1.57)], [cyl(.03, .03, .16, 7), '#5b8b55', M(-.15, .39, 0)]],
    rock: () => [[ico(0), '#b99873', M(0, .05, 0, .12, .08, .1)], [ico(0), '#a5835f', M(.12, .03, .05, .07, .05, .06)]],
    grey: () => [[ico(0), '#8d8a85', M(0, .05, 0, .12, .09, .1)], [ico(0), '#76736f', M(.12, .03, .05, .07, .06, .06)]],
    shrub: () => [[ico(1), '#6f7f3a', M(0, .1, 0, .15, .11, .15)], [ico(1), '#82924a', M(.12, .07, .05, .1, .08, .1)]],
    olive: () => [[cyl(.03, .045, .26), '#7a6248', M(0, .13, 0)], [ico(1), '#7c8f55', M(0, .38, 0, .2, .17, .2)], [ico(1), '#69803f', M(.12, .32, .04, .13, .11, .13)]],
    ever: () => [[cyl(.03, .05, .5), '#60492f', M(0, .25, 0)], [ico(1), '#2f7f3f', M(0, .66, 0, .26, .27, .26)], [ico(1), '#3f9450', M(.13, .55, .07, .19, .17, .19)]],
    leaf: () => [[cyl(.03, .045, .45), '#5d4630', M(0, .22, 0)], [ico(1), '#ffffff', M(0, .62, 0, .25, .27, .25)], [ico(1), '#dddddd', M(-.13, .52, .07, .18, .16, .18)]],
    conifer: () => [[cyl(.025, .04, .25), '#4d3a28', M(0, .12, 0)], [new THREE.ConeGeometry(.2, .4, 7), '#1d5140', M(0, .38, 0)], [new THREE.ConeGeometry(.155, .34, 7), '#246350', M(0, .6, 0)], [new THREE.ConeGeometry(.1, .28, 7), '#2e735e', M(0, .81, 0)]],
    moss: () => [[ico(1), '#8a9a62', M(0, .015, 0, .12, .035, .1)], [ico(1), '#b07d55', M(.12, .012, .04, .07, .025, .07)], [ico(1), '#c8c79a', M(-.09, .012, .07, .06, .022, .05)]],
    ice: () => [[ico(0), '#e9f5ff', M(0, .08, 0, .2, .16, .15)], [ico(0), '#cfe6f8', M(.17, .04, .06, .11, .09, .1)]],
    groundsel: () => [[cyl(.03, .04, .3), '#6b5a45', M(0, .15, 0)], [ico(1), '#7f9c5a', M(0, .34, 0, .1, .08, .1)], [new THREE.ConeGeometry(.035, .22, 6), '#a9b88c', M(.15, .11, .06)]]
  };
  const plantGeo = {}, plantMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  // rải cây: list = [{t, x, y, z, s, c?}]
  function plant(g, list) {
    const by = {}; list.forEach(p => (by[p.t] ||= []).push(p)); const o = new THREE.Object3D();
    for (const t in by) { const geo = plantGeo[t] ||= merge(PLANTS[t]()), im = new THREE.InstancedMesh(geo, plantMat, by[t].length); im.castShadow = !small; by[t].forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(0, (p.x * 37 + p.z * 91) % 6.28, 0); o.scale.setScalar(p.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, C(p.c || '#ffffff').multiplyScalar(.88 + hash(p.x, p.z) * .24)); }); im.frustumCulled = false; g.add(im); }
  }

  // ---------- nhãn ----------
  function label(s, text, pos, o = {}) { const el = document.createElement(o.id ? 'button' : 'span'); el.className = 'lb' + (o.id ? ' hot' : '') + (o.cls ? ' ' + o.cls : ''); el.textContent = text; if (o.color) el.style.setProperty('--c', o.color); if (o.id) { el.dataset.id = o.id; el.addEventListener('click', () => onPick(o.id)); } const l = { el, pos, par: o.par || s.group, sphere: o.sphere, on: true, fix: o.fix || o.cls === 'tick', text: '' }; s.labels.push(l); return l; }
  const setText = (l, t) => { if (l.el.textContent !== t) l.el.textContent = t; };
  function drawLabels() {
    const w = box.clientWidth, h = box.clientHeight, v = new V3(), camP = camera.position, placed = [];
    const L = cur.labels.map(l => { v.copy(l.pos); l.par.updateWorldMatrix(true, false); v.applyMatrix4(l.par.matrixWorld); let vis = l.on && !tripOn; if (l.sphere) { const n = v.clone().normalize(); if (tripOn) vis = false; if (n.dot(camP.clone().sub(v).normalize()) < .12) vis = false; } const d = v.distanceTo(camP); v.project(camera); if (v.z > 1) vis = false; return { l, x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, vis, d }; });
    // nhãn được chọn trước, rồi nhãn bấm được, rồi nhãn phụ: tránh đè lên nhau
    L.sort((a, b) => (b.l.el.classList.contains('on') - a.l.el.classList.contains('on')) || (b.l.el.classList.contains('hot') - a.l.el.classList.contains('hot')) || a.d - b.d);
    for (const q of L) {
      const e = q.l.el; if (!q.l.w || q.l.text !== e.textContent) { q.l.w = e.offsetWidth; q.l.h = e.offsetHeight; q.l.text = e.textContent; }
      const W = q.l.w, H = q.l.h, x = clamp(q.x, free.x + W / 2 + 4, Math.max(free.x + W / 2 + 4, free.x + free.w - W / 2 - 4)); let y = q.y, ok = q.vis && q.x > free.x - 40 && q.x < free.x + free.w + 40 && y > free.y - 10 && y < free.y + free.h + 10;
      if (ok) { let tries = 0; while (tries++ < 7) { const hit = placed.find(p => Math.abs(p.x - x) < (p.w + W) / 2 + 4 && Math.abs(p.y - y) < (p.h + H) / 2 + 3); if (!hit) break; if (q.l.fix) { ok = false; break; } y = q.y + (tries % 2 ? -1 : 1) * Math.ceil(tries / 2) * (H + 4); if (tries === 7) ok = false; } }
      if (ok) { y = clamp(y, free.y + H / 2, free.y + free.h - H / 2); placed.push({ x, y, w: W, h: H }); }
      e.style.transform = `translate(${(x - W / 2).toFixed(1)}px,${(y - H / 2).toFixed(1)}px)`; e.style.visibility = ok ? 'visible' : 'hidden';
    }
  }

  // ================= CÁC MÔ HÌNH =================
  const BUILD = {
    'goc-nhap-xa'(s) {
      const g = s.group, tilt = new THREE.Group(), e = globe(); tilt.add(e); g.add(tilt);
      g.add(new THREE.AmbientLight(0x8fb0e8, .85)); const sun = new THREE.DirectionalLight(0xfff4e0, 3.4); sun.position.set(10, 0, 0); g.add(sun);
      const ax = tube([new V3(0, -1.35, 0), new V3(0, 1.35, 0)], .006, '#ffffff'); tilt.add(ax); tilt.add(ring(0, 1.012, '#ff5a4f', .95)); [23.44, -23.44, 66.56, -66.56].forEach(a => tilt.add(ring(a, 1.012, '#ffffff', .4)));
      const S = new THREE.Mesh(new THREE.SphereGeometry(.42, 48, 24), new THREE.MeshBasicMaterial({ color: '#ffe9a6', toneMapped: false })); S.position.x = 3.1; g.add(S); const h1 = halo(.6, '#ff9a2c'); h1.position.x = 3.1; g.add(h1);
      // tia sáng song song
      const rays = []; for (let i = -4; i <= 4; i++) { const y = i * .22, x1 = Math.sqrt(1 - y * y) + .02, ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(2.55, y, 0), new V3(x1, y, 0)]), new THREE.LineBasicMaterial({ color: '#ffd977', transparent: true, opacity: .45 })); g.add(ln); for (let k = 0; k < 3; k++) { const c = cone(.016, .07, '#ffe39a'); c.rotation.z = Math.PI / 2; c.position.y = y; g.add(c); rays.push({ c, x1, k: k / 3 }); } }
      const W = .1, N = 40, beam = col => { const b = {}; b.body = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false })); b.spot = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: .95 })); g.add(b.body, b.spot);
        b.set = a => { const on = Math.abs(a) < 89; b.body.visible = b.spot.visible = on; if (!on) return; const y0 = Math.sin(a * D), hit = (y, z, r) => { const q = r * r - y * y - z * z; return new V3(q > 0 ? Math.sqrt(q) : 0, y, z); }, bp = [], sp = []; const c0 = hit(y0, 0, 1.013);
          for (let i = 0; i < N; i++) { const p = [i, i + 1].map(k => [y0 + W * Math.cos(k / N * 6.2832), W * Math.sin(k / N * 6.2832)]), A = hit(...p[0], 1.013), B = hit(...p[1], 1.013); bp.push(A, B, new V3(2.6, ...p[1]), A, new V3(2.6, ...p[1]), new V3(2.6, ...p[0])); for (let r = 0; r < 6; r++) { const f = k => { const u = r / 6, v = (r + 1) / 6; return [u, v].map(t => hit(y0 + (p[k][0] - y0) * t, p[k][1] * t, 1.013)); }, [a1, a2] = f(0), [b1, b2] = f(1); sp.push(a1, a2, b2, a1, b2, b1); } } b.body.geometry.setFromPoints(bp); b.spot.geometry.setFromPoints(sp); b.body.geometry.attributes.position.needsUpdate = b.spot.geometry.attributes.position.needsUpdate = true; b.body.geometry.computeBoundingSphere(); b.spot.geometry.computeBoundingSphere(); return c0; }; return b; };
      const ref = beam('#ffd34d'), cho = beam('#ff4238'), ang = new THREE.Group(); g.add(ang);
      const la = label(s, '', new V3(), { cls: 'big' }), lb = label(s, 'Tia vuông góc: 90°', new V3()); label(s, 'Mặt Trời', new V3(3.1, -.62, 0)); label(s, 'Trục Trái Đất', new V3(0, 1.45, 0), { par: tilt }); label(s, 'Xích đạo', ll(0, -100, 1.05), { par: tilt, sphere: 1 });
      s.set = st => { const d = +st.day, phi = +st.phi, a = phi - d, h = 90 - Math.abs(a); tilt.rotation.z = -d * D; ref.set(0); lb.pos.set(1.55, 0, 0); lb.on = Math.abs(a) > 18; cho.set(a);
        ang.clear(); la.on = true; const n = new V3(Math.cos(a * D), Math.sin(a * D), 0); if (h > 0) { const t = a >= 0 ? new V3(Math.sin(a * D), -Math.cos(a * D), 0) : new V3(-Math.sin(-a * D) * -1, Math.cos(a * D), 0); t.set(Math.abs(Math.sin(a * D)), -Math.sign(a || 1) * Math.cos(a * D), 0); const p = n.clone().multiplyScalar(1.013); ang.add(tube([p.clone().addScaledVector(t, -.45), p.clone().addScaledVector(t, .5)], .006, '#ffffff')); const pts = [], a0 = Math.atan2(t.y, t.x); for (let i = 0; i <= 20; i++) { const q = a0 * (1 - i / 20); pts.push(p.clone().add(new V3(Math.cos(q) * .3, Math.sin(q) * .3, 0))); } if (h > 2) ang.add(tube(pts, .008, '#ffffff')); setText(la, `Góc nhập xạ ${fmt(h)}°`); la.pos.copy(p).add(new V3(.42, Math.sign(a || 1) * .2, 0)); } else { setText(la, 'Không có nắng lúc giữa trưa'); la.pos.copy(n).multiplyScalar(1.2); } };
      s.tick = (t, dt) => { e.rotation.y += dt * .12; rays.forEach(r => { const u = (t * .28 + r.k) % 1; r.c.position.x = mix(2.5, r.x1 + .05, u); }); };
      s.view = { lat: 8, lon: -84, dist: 6.1, tgt: [.95, 0, 0] }; s.lim = { lat: [-60, 75], dist: [3, 10] }; s.fit = 4.6;
    },

    'vong-dai-nhiet'(s) { bandGlobe(s, [[-30, 30, 0], [30, 60, 1], [-60, -30, 1], [60, 76, 2], [-76, -60, 2], [76, 91, 3], [-91, -76, 3]], 5, true); },

    'dai-khi-ap'(s) {
      bandGlobe(s, [[-6, 6, 0], [25, 35, 1], [-35, -25, 1], [55, 65, 2], [-65, -55, 2], [80, 91, 3], [-91, -80, 3]], 0, true, .8);
      const cells = new THREE.Group(); s.group.add(cells); const run = [], H = [.36, .29, .22], col = ['#ff8a4c', '#63d98d', '#74c9ff'];
      const P = (lat, r, sd) => new V3(Math.cos(lat * D) * r * sd, Math.sin(lat * D) * r, 0);
      for (const sd of [1, -1]) for (const hs of [1, -1]) for (let k = 0; k < 3; k++) {
        const a = k * 30 + 3, b = k * 30 + 27, p = []; for (let i = 0; i <= 4; i++) p.push(P(mix(a, b, i / 4) * hs, 1.045, sd)); for (let i = 0; i <= 4; i++) p.push(P(mix(b, a, i / 4) * hs, 1.03 + H[k], sd));
        const cv = new THREE.CatmullRomCurve3(p, true, 'centripetal'); cells.add(tube(p, .0065, col[k], true, .9));
        const sh = new THREE.Shape(cv.getPoints(60).map(v => new THREE.Vector2(v.x, v.y))); cells.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col[k], transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false })));
        // Hát-lây và Cực: mặt đất gió về phía vĩ độ thấp; Phe-ren: ngược lại
        for (let i = 0; i < 5; i++) { const c = cone(.024, .075, col[k]); cells.add(c); run.push({ c, cv, u: i / 5, dir: k === 1 ? 1 : -1 }); }
      }
      const names = [['Vòng Hát-lây', 15, H[0]], ['Vòng Phe-ren', 45, H[1]], ['Vòng Cực', 75, H[2]]].map(([n, lat, h]) => label(s, n, P(lat, 1.12 + h, 1), { par: cells }));
      s.set = st => { cells.visible = st.cells === '1'; names.forEach(n => n.on = cells.visible); };
      const base = s.tick; s.tick = (t, dt) => { base(t, dt); const q = (cam.lon + 180) * D; cells.rotation.y = Math.atan2(-Math.cos(q), Math.sin(q)); run.forEach(r => { const u = (((r.u + r.dir * t * .055) % 1) + 1) % 1; r.cv.getPointAt(u, r.c.position); aim(r.c, r.cv.getTangentAt(u).multiplyScalar(r.dir)); }); };
      s.view = { lat: 6, lon: 0, dist: 4.9, tgt: [0, 0, 0] }; s.fit = 2.95;
    },

    'doi-gio'(s) {
      const g = s.group, e = globe({ clouds: false }), cols = s.def.items.map(i => C(i.color)); g.add(e); lights(g); e.earth.material.color.setScalar(.8);
      [[0, '#5fa8ff'], [30, '#ff6a60'], [-30, '#ff6a60'], [60, '#5fa8ff'], [-60, '#5fa8ff']].forEach(([a, c]) => g.add(ring(a, 1.01, c, .95)));
      let cor = 1, sel = -1; const wind = lat => { const a = Math.abs(lat), h = lat >= 0 ? 1 : -1; if (a < 30) return [0, -.95 * cor, -h * .62]; if (a < 60) return [1, 1.0 * cor, h * .55]; return [2, -.8 * cor, -h * .5]; };
      const N = small ? 520 : 950, K = 9, pos = new Float32Array(N * K * 6), col = new Float32Array(N * K * 6), P = [], r = Math.random;
      const born = p => { const a = r() * 3 | 0, hs = r() < .5 ? -1 : 1; p.lat = hs * ([3, 32, 62][a] + r() * [27, 26, 24][a]); p.lon = r() * 360 - 180; p.age = 0; p.max = 1.6 + r() * 2.2; p.tr = []; return p; };
      for (let i = 0; i < N; i++) { const p = born({}); p.age = r() * p.max; P.push(p); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const seg = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); seg.frustumCulled = false; g.add(seg);
      const big = new THREE.Group(); g.add(big);
      const arrows = () => { big.clear(); for (const [la0, la1] of [[28, 6], [33, 56], [84, 63]]) for (const hs of [1, -1]) for (let lo = 0; lo < 360; lo += 45) { const pts = []; let lat = la0 * hs, lon = lo + (la0 === 33 ? 0 : 20), stop = la1; for (let i = 0; i < 60; i++) { if (i % 5 === 0) pts.push(ll(lat, lon, 1.035)); const [k, u, v] = wind(lat + (la1 > la0 ? .01 : -.01) * hs); lat += v * .9; lon += u * .9 / Math.cos(lat * D); if (Math.abs(Math.abs(lat) - stop) < 1.2) break; } pts.push(ll(lat, lon, 1.035)); const b = Math.abs(la0) < 30 ? 0 : la0 === 33 ? 1 : 2; if (pts.length > 2) { const a = arrow(pts, .009, s.def.items[b].color); a.belt = b; big.add(a); } } shade(); };
      const shade = () => big.children.forEach(a => a.children.forEach(m => { m.material.transparent = true; m.material.opacity = sel < 0 || a.belt === sel ? 1 : .15; }));
      const it = s.def.items; it.forEach((x, i) => { label(s, x.name, ll(...x.at, 1.05), { id: x.id, color: x.color, sphere: 1 }); label(s, x.name, ll(-x.at[0], x.at[1] + 60, 1.05), { id: x.id, color: x.color, sphere: 1 }); });
      label(s, 'Áp thấp xích đạo', ll(0, 15, 1.03), { sphere: 1 }); label(s, 'Áp cao cận chí tuyến', ll(30, 15, 1.03), { sphere: 1 }); label(s, 'Áp thấp ôn đới', ll(60, 15, 1.03), { sphere: 1 }); label(s, 'Áp cao cận chí tuyến', ll(-30, 15, 1.03), { sphere: 1 });
      s.set = st => { const c = +st.cor; if (c !== cor || !big.children.length) { cor = c; P.forEach(born); arrows(); } }; s.select = id => { sel = it.findIndex(i => i.id === id); shade(); };
      s.hit = (lat) => it[wind(lat)[0]].id; s.earth = e.earth;
      s.tick = (t, dt) => { let o = 0; const d = Math.min(dt, .05); for (const p of P) { const [k, u, v] = wind(p.lat), sp = 13; const a0 = Math.abs(p.lat); p.lat += v * sp * d; p.lon += u * sp * d / Math.max(.2, Math.cos(p.lat * D)); p.age += d; const a = Math.abs(p.lat); if (p.age > p.max || a < 2 || a > 88 || (a0 < 30) !== (a < 30) || (a0 < 60) !== (a < 60)) born(p); p.tr.unshift(ll(p.lat, p.lon, 1.022)); if (p.tr.length > K + 1) p.tr.pop(); const c = cols[k], f = sel < 0 || sel === k ? 1 : .12; for (let i = 0; i < K; i++) { const A = p.tr[Math.min(i, p.tr.length - 1)], B = p.tr[Math.min(i + 1, p.tr.length - 1)], q = (1 - i / K) * f * Math.min(1, p.age * 2) * 1.3; pos[o] = A.x; pos[o + 1] = A.y; pos[o + 2] = A.z; pos[o + 3] = B.x; pos[o + 4] = B.y; pos[o + 5] = B.z; for (let m = 0; m < 6; m += 3) { col[o + m] = c.r * q; col[o + m + 1] = c.g * q; col[o + m + 2] = c.b * q; } o += 6; } } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; };
      s.view = { lat: 18, lon: -20, dist: 4, tgt: [0, 0, 0] }; s.fit = 2.45;
    },

    'doi-khi-hau'(s) { const b = [0, 5, 10, 23.5, 40, 66.5, 74.5, 91], bands = [[-5, 5, 0]]; for (let i = 1; i < 7; i++) { bands.push([b[i], b[i + 1], i], [-b[i + 1], -b[i], i]); } bandGlobe(s, bands, 0, true, .7); s.view.lat = 22; },

    'tham-thuc-vat-va-dat'(s) {
      const g = s.group, it = s.def.items, W = 1.7, Z = 2.1, sunL = lights(g, true), r = rng(42), list = [], X0 = -W * it.length / 2; s.day = 1;
      const soils = [ // [màu, bề dày] từ trên xuống
        [['#5a3a22', .05], ['#c2542c', .5], ['#d77a45', .35]], [['#7a4a2a', .1], ['#a8482a', .45], ['#c26a43', .35]], [['#d9bf95', .05], ['#cdb089', .4], ['#b7a288', .45]], [['#6b4a30', .1], ['#8f4a2c', .4], ['#b88a62', .4]], [['#5e4028', .08], ['#c96a35', .45], ['#dda15c', .37]],
        [['#1f1a17', .45], ['#4b3a2b', .2], ['#b59a72', .25]], [['#3e2d20', .15], ['#7d5a3c', .35], ['#a08262', .4]], [['#3a3029', .09], ['#cfcac0', .2], ['#8c5530', .25], ['#a98f6e', .36]], [['#4a4238', .12], ['#7a7f80', .25], ['#c3dbe8', .53]], [['#f2f9ff', .3], ['#d3e8f6', .3], ['#b4d5ea', .3]]
      ];
      const tops = ['#3f7a3a', '#c2a54a', '#e2c58d', '#a3a05a', '#5d9a4d', '#b6bd58', '#8f8a45', '#4f7152', '#9ba783', '#f3f9ff'], blocks = [];
      const mixP = [['rain', 46, .85, 1.25], ['palm', 14, .8, 1.1], ['shrub', 22, .7, 1.1]], P = [mixP, [['acacia', 9, .9, 1.25], ['grassTall', 130, .7, 1.1]], [['cactus', 7, .7, 1.1], ['rock', 16, .7, 1.5], ['shrub', 5, .5, .7]], [['olive', 17, .8, 1.15], ['shrub', 40, .7, 1.15], ['rock', 5, .6, .9]], [['ever', 38, .85, 1.2], ['palm', 5, .7, .9], ['shrub', 18, .7, 1]], [['grassTall', 120, .6, .9], ['grass', 120, .9, 1.4]], [['leaf', 30, .9, 1.25], ['conifer', 6, .8, 1.1], ['grass', 40, .8, 1.1]], [['conifer', 58, .8, 1.35], ['grass', 14, .7, 1]], [['moss', 95, .7, 1.4], ['grey', 10, .5, 1]], [['ice', 20, .6, 1.7]]];
      it.forEach((x, i) => { const cx = X0 + W * (i + .5), b = new THREE.Group(); g.add(b); let y = 0; const top = new THREE.Mesh(new THREE.BoxGeometry(W, .04, Z), new THREE.MeshLambertMaterial({ color: tops[i] })); top.position.set(cx, -.02, 0); top.receiveShadow = true; b.add(top); y = -.04;
        soils[i].forEach(([c, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W - .02, h, Z), new THREE.MeshLambertMaterial({ color: c })); m.position.set(cx, y - h / 2, 0); b.add(m); y -= h; }); blocks.push(b);
        // rễ và sỏi trên mặt cắt đất
        for (let k = 0; k < 26; k++) { const m = new THREE.Mesh(ico(0), new THREE.MeshLambertMaterial({ color: C(soils[i][soils[i].length - 1][0]).multiplyScalar(.75) })), q = .012 + r() * .022; m.scale.set(q, q * .7, .008); m.position.set(cx + (r() - .5) * (W - .1), -.35 - r() * .52, Z / 2); b.add(m); }
        const leafC = ['#c9582a', '#d98a2b', '#8f9a3a', '#b83f28', '#7c9443']; P[i].forEach(([t, n, a, z]) => { const ps = []; for (let k = 0; k < (small ? n * .6 : n); k++) { let px, pz, tr = 0; do { px = cx + (r() - .5) * (W - .22); pz = (r() - .5) * (Z - .2); } while (tr++ < 8 && n < 70 && ps.some(q => Math.hypot(q[0] - px, q[1] - pz) < .2)); ps.push([px, pz]); list.push({ t, x: px, y: 0, z: pz, s: mix(a, z, r()), c: t === 'leaf' ? leafC[r() * 5 | 0] : t === 'conifer' && i === 7 ? '#dff0ea' : undefined }); } });
        label(s, x.name, new V3(cx, i === 0 ? 1.62 : i === 8 || i === 9 || i === 2 ? .8 : 1.3, 0), { id: x.id, color: x.color }); label(s, x.soil, new V3(cx, -.98, Z / 2), { cls: 'soil' });
      });
      plant(g, list); shadow(sunL, 9); const mark = new THREE.Mesh(new THREE.BoxGeometry(W + .04, 1.02, Z + .06), new THREE.MeshBasicMaterial({ color: '#e60028', wireframe: false, transparent: true, opacity: 0 })); const ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W + .03, .97, Z + .04)), new THREE.LineBasicMaterial({ color: '#e60028' })); ed.position.y = -.47; g.add(ed);
      const X = u => X0 + W * (u + .5); s.set = (st, from) => { if (from === 'go' || zoomF <= 1.3) goal.tgt.x = X(+st.go); ed.position.x = X(Math.round(+st.go)); if (from === 'go') { const id = it[Math.round(+st.go)].id; if (s.sel !== id) onPick(id, true); } }; s.select = (id, from) => { const i = it.findIndex(q => q.id === id); if (i < 0) return; ed.position.x = X(i); if (!from) { s.st.go = i; goal.tgt.x = X(i); } };
      s.view = { lat: 20, lon: -90, dist: 6, tgt: [X(0), .22, 0] }; s.lim = { lat: [4, 89], dist: [1, 24] }; s.move = 'pan'; s.zmax = 6; s.bounds = [[X0, -X0], [-.9, 1.4], [-Z / 2, Z / 2]]; s.floor = (x, z) => Math.abs(z) < Z / 2 && Math.abs(x) < -X0 ? 0 : -1; s.focus = id => flyTo([X(it.findIndex(q => q.id === id)), -.02, 0], 3.3, 17); s.fit = innerWidth < 900 ? 3.4 : 6; s.fitH = 3; s.first = 'v0'; s.tgtCtl = true;
    },

    'nguyen-nhan-phi-dia-doi'(s) {
      const g = s.group; const sun = lights(g); sun.intensity = 2.4; const n = small ? [256, 128] : [512, 256], geo = new THREE.SphereGeometry(1, ...n);
      const m = new THREE.MeshStandardMaterial({ map: tex.earth, displacementMap: tex.topo, displacementScale: .06, bumpMap: tex.topo, bumpScale: 2.5, roughness: .85 }); m.color.setScalar(1.25); const e = new THREE.Mesh(geo, m); g.add(e, halo());
      const o = new THREE.Mesh(new THREE.SphereGeometry(1.004, 96, 48), new THREE.MeshLambertMaterial({ color: '#1b66d6', alphaMap: tex.water, transparent: true, opacity: .85, depthWrite: false })); g.add(o);
      const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#d79a4e', displacementMap: tex.topo, displacementScale: .06, displacementBias: .001, bumpMap: tex.topo, bumpScale: 3, roughness: .9 })); g.add(land);
      g.add(ring(30, 1.03, '#ff4238', 1)); label(s, 'Vĩ tuyến 30°B', ll(30, 62, 1.05), { sphere: 1 });
      const pins = s.def.items.map(x => { const p = new THREE.Group(), st = tube([ll(...x.at, 1), ll(...x.at, 1.16)], .004, '#ffffff'), b = new THREE.Mesh(new THREE.SphereGeometry(.017, 16, 12), new THREE.MeshBasicMaterial({ color: x.color })); b.position.copy(ll(...x.at, 1.16)); p.add(st, b); g.add(p); label(s, x.name, ll(...x.at, 1.21), { id: x.id, color: x.color, sphere: 1 }); return b; });
      s.set = st => { const q = st.ex / 100 * .13; m.displacementScale = land.material.displacementScale = q; o.visible = land.visible = st.lo === '1'; e.visible = st.lo !== '1'; }; s.select = id => fly(s, id); s.earth = e; s.spin = .03;
      s.view = { lat: 24, lon: 75, dist: 3.7, tgt: [0, 0, 0] }; s.fit = 2.5; s.lim = { lat: [-85, 85], dist: [1.28, 7] }; s.zmax = 6; s.focus = id => { fly(s, id); zoomF = 2.1; };
    },

    'dia-o'(s) {
      const g = s.group, it = s.def.items, sunL = lights(g, true); s.day = 1; const LO = [-129, -70], LA = [40, 50.5], X = lon => (lon + 99.5) * .2, Zz = lat => -(lat - 40) * .26, EH = .0098, Es = (lat, lon) => (state.elev(lat, lon) * 2 + state.elev(lat, lon - .16) + state.elev(lat, lon + .16) + state.elev(lat + .14, lon) + state.elev(lat - .14, lon)) / 6, Hh = (lat, lon) => { const e = Es(lat, lon); if (e < 2) return e * EH * 1.08; const E = (a, b) => state.elev(lat + a, lon + b), q = [E(0, .8), E(0, -.8), E(.6, 0), E(-.6, 0), e], w = clamp((Math.max(...q) - Math.min(...q) - 5) / 30, .03, 1); return e * EH * 1.08 + ((fbm(lon * 3.1 + 400, lat * 4.1, 4) - .47) * .4 + (fbm(lon * 13 + 90, lat * 17, 2) - .37) * .07) * w; }, nx = small ? 260 : 460, nz = small ? 60 : 100;
      const pos = [], uv = [], idx = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const lon = mix(...LO, i / nx), lat = mix(...LA, j / nz); pos.push(X(lon), Hh(lat, lon), Zz(lat)); uv.push(i / nx, j / nz); if (i < nx && j < nz) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); const mt = new THREE.MeshStandardMaterial({ map: tex.na, roughness: .95 }); mt.color.setScalar(1.35); const ter = new THREE.Mesh(geo, mt); ter.receiveShadow = true; g.add(ter);
      // mặt cắt dọc vĩ tuyến 40°B
      const wall = (f, c, bot) => { const p = [], id = []; const n = nx; for (let i = 0; i <= n; i++) { const lon = mix(...LO, i / n); p.push(X(lon), f(lon), 0, X(lon), bot(lon), 0); if (i < n) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(id); q.computeVertexNormals(); const w = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); w.position.z = .001; g.add(w); };
      const h0 = lon => Hh(40, lon); wall(h0, '#7a4b2c', l => -.16); wall(l => -.16, '#a77a52', () => -.36); wall(l => -.36, '#6d6a68', () => -.62);
      // vách phía bắc và hai đầu, để xoay ra sau vẫn thấy khối đất đầy đủ
      { const side = (P, n) => { const p = [], id = []; for (let i = 0; i <= n; i++) { const [x, y, z] = P(i / n); p.push(x, y, z, x, -.62, z); if (i < n) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(id); q.computeVertexNormals(); g.add(new THREE.Mesh(q, new THREE.MeshLambertMaterial({ color: '#7a4b2c', side: THREE.DoubleSide }))); };
        side(u => { const l = mix(...LO, u); return [X(l), Hh(LA[1], l), Zz(LA[1])]; }, nx); for (const l of LO) side(u => { const b = mix(...LA, u); return [X(l), Hh(b, l), Zz(b)]; }, nz); }
      for (const lon of []) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.73, .62), new THREE.MeshLambertMaterial({ color: '#6b5544', side: THREE.DoubleSide })); sh.rotation.y = Math.PI / 2; sh.position.set(X(lon), -.31, -1.365); g.add(sh); }
      const ln = []; for (let i = 0; i <= nx; i++) { const l = mix(...LO, i / nx); ln.push(new V3(X(l), h0(l) + .012, .004)); } const thick = tube(ln, .011, '#e60028'), thin = tube(ln, .0026, '#e60028'); for (const [m, r] of [[thick, .011], [thin, .0026]]) { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ln, false, 'centripetal'), 1100, r, 5); } g.add(thick, thin);
      const r = rng(9), list = [], put = (k, t, n, a, b, cs) => { for (let i = 0; i < (small ? n * .55 : n); i++) { const lon = mix(it[k].lon[0] + .25, it[k].lon[1] - .25, r()), lat = 40.15 + r() * r() * 4.5; const h = state.elev(lat, lon); if (k === 0 && (h < 2 || lon < -124.1)) continue; list.push({ t, x: X(lon), y: Hh(lat, lon) - .008, z: Zz(lat), s: mix(a, b, r()), c: cs && cs[r() * cs.length | 0] }); } };
      put(0, 'conifer', 90, .26, .4); put(1, 'shrub', 60, .3, .5); put(1, 'rock', 40, .4, .7); put(1, 'cactus', 0, .3, .4); put(2, 'conifer', 90, .22, .34); put(3, 'grass', 240, .5, .8); put(4, 'grassTall', 280, .42, .62); put(5, 'leaf', 230, .28, .42, ['#c9582a', '#d98a2b', '#8f9a3a', '#b83f28', '#6f9440']); plant(g, list); shadow(sunL, 7);
      it.forEach(x => { const l = (x.lon[0] + x.lon[1]) / 2; label(s, x.name, new V3(X(l), h0(l) + (x.id === 'o2' ? 1.0 : x.id === 'o1' ? .72 : .62), 0), { id: x.id, color: x.color }); }); label(s, 'Thái Bình Dương', new V3(X(-126.5), -.45, .02)); label(s, 'Đại Tây Dương', new V3(X(-72), -.3, .02)); label(s, 'Vĩ tuyến 40°B', new V3(X(-104), -.48, .02));
      // gió ẩm, mây và mưa
      const wv = arrow([new V3(X(-128.5), .35, -.35), new V3(X(-125.5), .42, -.35), new V3(X(-122.5), .82, -.35), new V3(X(-119.5), 1.0, -.35)], .022, '#2f86e8'), we = arrow([new V3(X(-79), .5, .55), new V3(X(-85), .46, .6), new V3(X(-91), .5, .55), new V3(X(-96), .56, .4)], .022, '#2f86e8'); g.add(wv, we); label(s, 'Gió ẩm từ Thái Bình Dương', new V3(X(-124), -.12, .02)); label(s, 'Ẩm từ vịnh Mê-hi-cô, Đại Tây Dương', new V3(X(-86), .06, .75)); label(s, 'Bóng mưa', new V3(X(-116), .95, -.7));
      const cl = [], cm = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .93 }), rain = []; it.forEach(x => { const n = Math.round(x.mm / 1000 * (x.lon[1] - x.lon[0]) * .75); for (let i = 0; i < n; i++) { const c = new THREE.Group(), l = mix(x.lon[0] + .6, x.lon[1] - .6, (i + .5) / n); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(ico(2), cm); b.position.set((k - 2) * .1, Math.sin(k * 1.4) * .03, (r() - .5) * .12); b.scale.set(.12 + r() * .05, .07 + r() * .03, .1); c.add(b); } c.position.set(X(l), Math.max(1.12, h0(l) + .5) + r() * .12, -1.1 - r() * 1); g.add(c); cl.push(c); for (let k = 0; k < x.mm / 90; k++) rain.push({ x: X(l) + (r() - .5) * .5, z: c.position.z + (r() - .5) * .25, top: c.position.y - .05, u: r(), g: 0 }); } });
      const rp = new Float32Array(rain.length * 6), rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3)); const rl = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#2f7fe0', transparent: true, opacity: .8 })); rl.frustumCulled = false; g.add(rl);
      const pr = new THREE.Group(), pole = tube([new V3(0, 0, 0), new V3(0, .42, 0)], .009, '#e60028'), ball = new THREE.Mesh(new THREE.SphereGeometry(.045, 20, 14), new THREE.MeshBasicMaterial({ color: '#e60028' })); ball.position.y = .42; pr.add(pole, ball); g.add(pr);
      s.set = (st, from) => { const l = +st.lon; pr.position.set(X(l), h0(l), .02); if (from === 'lon' && zoomF > 1.3) goal.tgt.x = X(l); else if (zoomF <= 1.3) goal.tgt.x = X(l) * (innerWidth < 900 ? 1 : .32); const x = it.find(q => l >= q.lon[0] && l < q.lon[1]) || it[5]; if (from === 'lon' && s.sel !== x.id) onPick(x.id, true); }; s.select = (id, from) => { if (from) return; const x = it.find(q => q.id === id); s.st.lon = Math.round((x.lon[0] + x.lon[1])) / 2; s.set(s.st); };
      // hành trình dọc vĩ tuyến 40°B
      const car = traveller('car'); car.visible = false; g.add(car); const hs = lon => { let v = 0, m = 0; for (let k = -8; k <= 8; k++) { const h = h0(clamp(lon + k * .16, -124.1, -74.2)); v += h; if (Math.abs(k) < 2) m = Math.max(m, h); } return Math.max(v / 17, m * .97); };
      s.trip = { bounds: [-124.2, ...it.slice(1).map(x => x.lon[0]), -75], elev: lon => Hh(40.1, lon), on(v) { car.visible = v; pr.visible = wv.visible = we.visible = !v; }, at(l) { const y = Math.max(.005, hs(l)); car.position.set(X(l), y + .015, .045); car.rotation.z = clamp(Math.atan2(hs(l + .6) - hs(l - .6), X(l + .6) - X(l - .6)), -.42, .42); return { lat: 17, lon: -114, dist: 2.55, tgt: [X(l) + .3, y + .2, -.12] }; } };
      s.tick = (t, dt) => { cl.forEach((c, i) => c.position.y += Math.sin(t * .8 + i) * .0003); rain.forEach((d, i) => { d.u = (d.u + dt * 1.1) % 1; const y = mix(d.top, .1, d.u); rp.set([d.x, y, d.z, d.x + .006, y - .055, d.z], i * 6); }); rg.attributes.position.needsUpdate = true; };
      s.view = { lat: 31, lon: -90, dist: 9.4, tgt: [0, .12, -.7] }; s.lim = { lat: [6, 89], dist: [.75, 16] }; s.move = 'pan'; s.zmax = 11; s.bounds = [[X(LO[0]), X(LO[1])], [-.3, 1.2], [Zz(LA[1]), .4]]; s.floor = (x, z) => z > .02 || z < Zz(LA[1]) || x < X(LO[0]) || x > X(LO[1]) ? -.5 : Hh(40 - z / .26, x / .2 - 99.5);
      s.focus = id => { const x = it.find(q => q.id === id), l = (x.lon[0] + x.lon[1]) / 2, w = (x.lon[1] - x.lon[0]) * .2; flyTo([X(l), h0(l) + .12, -.45], Math.max(2, w * 1.35), 24); }; s.zoomed = z => { thick.visible = z < 1.7; thin.visible = !thick.visible; pr.scale.setScalar(1 / Math.pow(Math.max(1, z), .65)); cm.opacity = z > 2 ? Math.max(.12, .93 - (z - 2) * .5) : .93; }; s.fit = innerWidth < 900 ? 5.4 : 9.3; s.fitH = 4; s.first = 'o1'; s.tgtCtl = true;
    },

    'dai-cao'(s) {
      const g = s.group, sunL = lights(g, true); s.day = 1; shadow(sunL, 5); const mg = new THREE.Group(), side = new THREE.Group(); g.add(mg, side); const HT = 2.35, R0 = 2.7; let now = null, lab = [], tall, contour, fine; s.zoomed = z => { if (contour && !tripOn) { contour.visible = z < 1.6; fine.visible = !contour.visible; } }; const clip = new THREE.Plane(new V3(0, 0, 1), 0); renderer.localClippingEnabled = true;
      const make = k => { const m = MOUNTAINS[k]; now = m; mg.clear(); s.labels.splice(0).forEach(l => l.el.remove()); side.clear();
        const [ex, am, fq] = m.shape, sd = k.length * 3.7, raw = (x, z) => { const r = Math.hypot(x, z) / R0; if (r >= 1) return 0; const a = Math.atan2(z, x), q = 1 - r, rid = Math.abs(noise(Math.cos(a) * fq * .5 + sd, Math.sin(a) * fq * .5 + r * 2) * 2 - 1), n = fbm(x * 2.2 + sd, z * 2.2 - sd) - .47; let h = Math.pow(q, ex); if (k === 'kili') h = h * 1.32 / (1 + .32 * h * h) ; return Math.max(0, h * (1 - am * rid * Math.sin(Math.min(1, r * 1.3) * Math.PI)) + n * .3 * am * Math.sin(r * Math.PI) * 1.2); };
        const top = k === 'kili' ? Math.min(raw(0, 0), 1.0) : raw(0, 0), H = (x, z) => Math.min(raw(x, z), k === 'kili' ? top : 9) / top; now.H = H; const alt = h => m.base + (m.top - m.base) * h, bi = a => m.belts.findIndex(b => a <= b.to);
        const n = small ? 130 : 210, pos = [], col = [], idx = []; let mx = 0; const hs = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const h = H((i / n * 2 - 1) * R0, (j / n * 2 - 1) * R0); hs.push(h); mx = Math.max(mx, h); } now.k = 1 / mx; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n * 2 - 1) * R0, z = (j / n * 2 - 1) * R0, h = hs[j * (n + 1) + i] / mx, A = alt(h) + (noise(x * 7, z * 7) - .5) * (m.top - m.base) * .035, c = C(m.belts[Math.max(0, bi(A))].c); c.multiplyScalar(.86 + noise(x * 14, z * 14) * .28); pos.push(x, h * HT, z); col.push(c.r, c.g, c.b); if (i < n && j < n) { const a = j * (n + 1) + i, inside = [a, a + 1, a + n + 1, a + n + 2].some(q => hs[q] > 0); if (inside) idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const mm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: false })); mm.receiveShadow = mm.castShadow = !small; mg.add(mm);
        const bs = new THREE.Mesh(new THREE.CylinderGeometry(R0 + .12, R0 + .02, .22, 72), new THREE.MeshLambertMaterial({ color: '#6d5138' })); bs.position.y = -.115; bs.receiveShadow = true; mg.add(bs); const gr = new THREE.Mesh(new THREE.CircleGeometry(R0 + .12, 72), new THREE.MeshLambertMaterial({ color: m.belts[0].c })); gr.rotation.x = -Math.PI / 2; gr.position.y = -.003; gr.receiveShadow = true; mg.add(gr);
        const hh = (x, z) => H(x, z) / mx, r = rng(33), list = [], V = { broad: [['olive', .8], ['shrub', .7], ['ever', .5]], mixed: [['leaf', .62], ['conifer', .58], ['ever', .62]], conifer: [['conifer', .62]], subtrop: [['ever', .62], ['ever', .5], ['rain', .42], ['conifer', .5]], grass: [['grass', .9]], lichen: [['moss', .7], ['grey', .5]], tropic: [['rain', .5], ['ever', .6], ['palm', .5]], savanna: [['acacia', .62], ['grassTall', .7], ['grassTall', .7]], moor: [['groundsel', .62], ['grass', .8], ['shrub', .5]], none: [] }, lc = ['#c9582a', '#d98a2b', '#8f9a3a', '#b86a28', '#7c9443'];
        for (let i = 0; i < (small ? 900 : 2300); i++) { const a = r() * 6.283, q = Math.sqrt(r()) * R0, x = Math.cos(a) * q, z = Math.sin(a) * q, h = hh(x, z), v = V[m.belts[Math.max(0, bi(alt(h)))].veg]; if (!v.length) continue; const [t, sc] = v[r() * v.length | 0]; list.push({ t, x, y: h * HT - .012, z, s: sc * (.34 + r() * .16), c: t === 'leaf' ? lc[r() * 5 | 0] : undefined }); } plant(mg, list);
        // thước độ cao
        const rx = -R0 - .35; side.add(tube([new V3(rx, 0, 0), new V3(rx, HT, 0)], .012, '#1c2230')); const stp = m.top > 4000 ? 1000 : 500; for (let a = Math.ceil(m.base / stp) * stp; a <= m.top; a += stp) { const y = (a - m.base) / (m.top - m.base) * HT; side.add(tube([new V3(rx - .07, y, 0), new V3(rx + .07, y, 0)], .008, '#1c2230')); label(s, a.toLocaleString('vi-VN') + ' m', new V3(rx - .3, y, 0), { par: side, cls: 'tick' }); }
        let lo = m.base, ly = -.2; s.def.items = m.belts.map((b, i) => { const hi = Math.min(b.to, m.top), mid = (lo + hi) / 2, y = (mid - m.base) / (m.top - m.base) * HT, x = { id: 'b' + i, name: b.name, color: b.c, mid, info: `${lo === m.base && m.base === 0 ? 'Từ chân núi' : 'Từ ' + lo.toLocaleString('vi-VN') + ' m'} đến ${hi === m.top ? 'đỉnh' : hi.toLocaleString('vi-VN') + ' m'}.`, soil: b.soil }; let q = R0; while (q > 0 && hh(q * .8, q * .6) * HT < y) q -= .04; ly = Math.max(y, ly + .3); label(s, b.name, new V3(q * .85 + .75, ly, .35), { par: side, id: x.id, color: b.c, fix: 1 }); lo = b.to; return x; }); s.src = m.src;
        tall = label(s, '', new V3(), { par: side, cls: 'big' }); s.H = hh; };
      s.set = (st, from) => { if (!now || now !== MOUNTAINS[st.mt]) { make(st.mt); if (from) s.changed(); } const m = now, f = st.alt / 100, y = f * HT, A = m.base + (m.top - m.base) * f; if (contour) { mg.remove(contour); contour.geometry.dispose(); }
        const p = []; for (let i = 0; i <= 180; i++) { const a = i / 180 * 6.2832; let q = R0; while (q > .02 && s.H(Math.cos(a) * q, Math.sin(a) * q) < Math.min(f, .985)) q -= .02; p.push(new V3(Math.cos(a) * q, y + .02, Math.sin(a) * q)); } contour = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false), 260, .017, 6), new THREE.MeshBasicMaterial({ color: '#e60028', depthTest: false, clippingPlanes: [clip] })); contour.renderOrder = 5; mg.add(contour); fine?.geometry.dispose(); if (fine) mg.remove(fine); fine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false), 260, .006, 5), contour.material); fine.renderOrder = 5; mg.add(fine);
        setText(tall, `${Math.round(A).toLocaleString('vi-VN')} m · ${fmt(m.t0 - (A - m.base) * .006)} °C`); tall.pos.set(-R0 * (1 - f) * .8 - .1, y, .3); const i = m.belts.findIndex(b => A <= b.to); if (from && s.sel !== 'b' + i) onPick('b' + i, true); };
      s.select = (id, from) => { if (from) return; const x = s.def.items.find(q => q.id === id); if (x) { s.st.alt = Math.round((x.mid - now.base) / (now.top - now.base) * 200) / 2; s.set(s.st); } };
      // hành trình leo núi theo đường xoắn quanh sườn
      const man = traveller('man'); man.visible = false; g.add(man); let road = null, way = [];
      s.trip = { get bounds() { return [now.base, ...now.belts.slice(0, -1).map(b => b.to), now.top]; }, elev: a => a, on(v) { man.visible = v; if (contour) contour.visible = fine.visible = !v; side.visible = !v; if (road) { g.remove(road); road.geometry.dispose(); road = null; } if (!v) return; way = []; for (let i = 0; i <= 300; i++) { const f = i / 300 * .985, a = .35 + f * 5.6; let q = R0; while (q > .01 && s.H(Math.cos(a) * q, Math.sin(a) * q) < f) q -= .01; way.push([a, q, f]); } for (let k = 0; k < 5; k++) for (let i = 1; i < 300; i++) way[i][1] = (way[i - 1][1] + way[i][1] * 2 + way[i + 1][1]) / 4; way = way.map(([a, q, f]) => { const x = Math.cos(a) * q, z = Math.sin(a) * q; return new V3(x, Math.max(f, s.H(x, z)) * HT + .02, z); }); road = tube(way, .011, '#ffffff'); road.geometry.dispose(); road.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(way), 500, .011, 6); road.material.color.set('#fff3d6'); g.add(road); },
        at(A) { const f = clamp((A - now.base) / (now.top - now.base), 0, 1) * 300, i = Math.min(299, Math.floor(f)), p = way[i].clone().lerp(way[i + 1], f - i), n = way[Math.min(300, i + 4)]; man.position.copy(p); man.rotation.y = -Math.atan2(n.z - p.z, n.x - p.x); const a = .35 + f / 300 * .985 * 5.6; return { lat: 20, lon: -a / D + 16, dist: 3.1, tgt: [p.x * .96, p.y + .12, p.z * .96] }; } };
      const snow = rng(5), sp = new Float32Array(700 * 3), sg = new THREE.BufferGeometry(); for (let i = 0; i < sp.length; i += 3) { sp[i] = (snow() - .5) * 2.2; sp[i + 1] = HT * (.72 + snow() * .5); sp[i + 2] = (snow() - .5) * 2.2; } sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const flakes = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: small ? 2 : 3, sizeAttenuation: false, transparent: true, opacity: .95 })); g.add(flakes);
      s.tick = (t, dt) => { flakes.visible = tripOn && s.st.mt !== 'hls'; if (flakes.visible) { for (let i = 1; i < sp.length; i += 3) { sp[i] -= dt * .16; sp[i - 1] += Math.sin(t + i) * dt * .03; if (sp[i] < HT * .72) sp[i] = HT * 1.22; } sg.attributes.position.needsUpdate = true; } const q = (cam.lon + 180) * D; clip.normal.set(-Math.cos(q), 0, Math.sin(q)); side.rotation.y = Math.atan2(-Math.cos(q), Math.sin(q)); }; s.first = 'b2'; s.spin = .05;
      s.view = { lat: 17, lon: -90, dist: 8, tgt: [0, 1.05, 0] }; s.lim = { lat: [3, 89], dist: [.8, 16] }; s.move = 'rotate'; s.zmax = 8; s.bounds = [[-R0, R0], [-.1, HT + .3], [-R0, R0]]; s.floor = (x, z) => s.H && Math.hypot(x, z) < R0 ? s.H(x, z) * HT : -.4;
      s.focus = id => { const x = s.def.items.find(q => q.id === id); if (!x) return; const f = (x.mid - now.base) / (now.top - now.base), v = ll(0, goal.lon), a = Math.atan2(v.z, v.x); let q = R0; while (q > .02 && s.H(Math.cos(a) * q, Math.sin(a) * q) < f) q -= .02; flyTo([Math.cos(a) * q, f * HT + .1, Math.sin(a) * q], 2.5, 22); }; s.fit = 7.4; s.fitH = 3.9;
    },

    'viet-nam'(s) {
      const g = s.group; const sun = lights(g); sun.intensity = 1.8; const m = new THREE.MeshStandardMaterial({ map: tex.earth, displacementMap: tex.topo, displacementScale: .035, bumpMap: tex.topo, bumpScale: 2, roughness: .9 }); m.color.setScalar(1.3); const e = new THREE.Mesh(new THREE.SphereGeometry(1, small ? 256 : 512, small ? 128 : 256), m); g.add(e, halo());
      g.add(ring(0, 1.02, '#ffd34d', .9), ring(23.44, 1.02, '#ffd34d', .7)); label(s, 'Xích đạo', ll(0, 118, 1.03), { sphere: 1 }); label(s, 'Chí tuyến Bắc', ll(23.44, 121, 1.03), { sphere: 1 });
      const path = (a, r = 1.045) => new THREE.CatmullRomCurve3(a.map(p => ll(...p, r))), P = [path([[50, 104], [42, 108], [33, 111], [26, 110], [21.5, 106.5]]), path([[50, 108], [43, 118], [34, 124], [26, 119], [20.5, 108]])], run = [];
      P.forEach((cv, i) => { const col = i ? '#8fd0ff' : '#4aa8ff'; g.add(arrow(cv.getPoints(24), .008, col)); for (let k = 0; k < 7; k++) { const c = cone(.016, .045, '#ffffff'); g.add(c); run.push({ c, cv, u: k / 7 }); } });
      label(s, 'Áp cao Xi-bia', ll(51, 104, 1.06), { sphere: 1 }); label(s, 'Đầu đông: qua lục địa, lạnh khô', ll(35, 109, 1.06), { sphere: 1 }); label(s, 'Cuối đông: qua biển, lạnh ẩm', ll(33, 126, 1.06), { sphere: 1 });
      s.def.items.forEach(x => { const b = new THREE.Mesh(new THREE.SphereGeometry(.009, 14, 10), new THREE.MeshBasicMaterial({ color: x.color })); b.position.copy(ll(...x.at, 1.028)); g.add(b); label(s, x.name, ll(x.at[0], x.at[1] + ({ hn: 5, hcm: 6, fan: -6, ts: -6 })[x.id], 1.04), { id: x.id, color: x.color, sphere: 1 }); });
      s.tick = t => run.forEach(r => { const u = (r.u + t * .09) % 1; r.cv.getPointAt(u, r.c.position); aim(r.c, r.cv.getTangentAt(u)); }); s.earth = e;
      s.view = { lat: 27, lon: 109, dist: 2.7, tgt: [0, 0, 0] }; s.fit = 1.62; s.lim = { lat: [-80, 85], dist: [1.22, 6] }; s.zmax = 5; s.focus = id => { fly(s, id); zoomF = 2.2; };
    },

    'thu-thach'(s) { const e = globe(); s.group.add(e); lights(s.group); s.earth = e.earth; s.spin = .12; s.view = { lat: 14, lon: 105, dist: 4, tgt: [0, 0, 0] }; s.fit = 2.7; }
  };
  // người đi: ô tô địa hình hoặc người leo núi, có kim đỏ phía trên cho dễ thấy
  function traveller(kind) {
    const b = (x, y, z, w, h, d, c, rz = 0) => [new THREE.BoxGeometry(w, h, d), c, new THREE.Matrix4().makeRotationZ(rz).setPosition(x, y, z)], cy = (x, y, z, r, h, c, rx = 0) => [new THREE.CylinderGeometry(r, r, h, 14), c, new THREE.Matrix4().makeRotationX(rx).setPosition(x, y, z)], sp = (x, y, z, r, c) => [new THREE.IcosahedronGeometry(r, 2), c, new THREE.Matrix4().makeTranslation(x, y, z)];
    const parts = kind === 'car' ? [b(0, .05, 0, .2, .05, .1, '#e60028'), b(-.02, .092, 0, .12, .045, .092, '#ffffff'), b(-.02, .092, 0, .122, .028, .094, '#22314f'), b(.103, .045, 0, .012, .02, .09, '#d8dce6'), b(-.02, .12, 0, .1, .008, .08, '#3a3f4d'), ...[-.062, .062].flatMap(x => [-.052, .052].map(z => cy(x, .027, z, .027, .02, '#1b1d24', Math.PI / 2)))]
      : [b(-.004, .03, -.012, .018, .06, .016, '#26324f', .12), b(.004, .03, .012, .018, .06, .016, '#26324f', -.12), b(0, .088, 0, .036, .062, .05, '#e60028'), b(-.03, .092, 0, .03, .055, .042, '#f2b530'), sp(.004, .138, 0, .021, '#e8b48c'), cy(.004, .152, 0, .027, .008, '#ffffff'), b(.034, .075, .032, .006, .13, .006, '#6b4a2c', -.12), b(.018, .095, .028, .04, .012, .012, '#e60028', -.4)];
    const g = new THREE.Group(), m = new THREE.Mesh(merge(parts), new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = !small; m.scale.setScalar(kind === 'car' ? 1.12 : 1.6); g.add(m);
    const pin = new THREE.Mesh(new THREE.ConeGeometry(.032, .08, 16), new THREE.MeshBasicMaterial({ color: '#e60028', depthTest: false })); pin.rotation.x = Math.PI; pin.position.y = .36; pin.renderOrder = 9; g.add(pin); g.pin = pin; return g;
  }
  const fmt = x => (Math.round(x * 10) / 10).toString().replace('.', ',').replace('-', '−');
  const shadow = (l, r) => { if (small) return; l.castShadow = true; l.position.set(-5, 9, 6); l.shadow.mapSize.set(2048, 2048); const c = l.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.far = 30; l.shadow.bias = -.0006; l.shadow.normalBias = .03; };
  function fly(s, id) { const x = s.def.items.find(q => q.id === id); if (x) { goal.lat = clamp(x.at[0] + 6, -70, 70); let d = x.at[1] - goal.lon; d = ((d + 540) % 360) - 180; goal.lon += d; idle = 0; } }
  // quả cầu phủ các đới theo vĩ độ
  function bandGlobe(s, bands, wob, spin, op) {
    const it = s.def.items, e = globe({ clouds: false }); s.group.add(e); lights(s.group); const sh = bandShell(bands.map(b => [b[0], b[1], it[b[2]].color, b[2]]), { wob, op }); s.group.add(sh);
    it.forEach(x => { label(s, x.name, ll(...x.at, 1.03), { id: x.id, color: x.color, sphere: 1 }); if (Math.abs(x.at[0]) > 12) label(s, x.name, ll(-x.at[0], x.at[1] + 6, 1.03), { id: x.id, color: x.color, sphere: 1 }); if (it.length < 7) { label(s, x.name, ll(x.at[0], x.at[1] + 125, 1.03), { id: x.id, color: x.color, sphere: 1 }); label(s, x.name, ll(x.at[0], x.at[1] - 120, 1.03), { id: x.id, color: x.color, sphere: 1 }); } });
    s.select = id => { sh.material.uniforms.sel.value = it.findIndex(i => i.id === id); };
    s.hit = (lat, lon) => { const l = (lon + 180) * D, a = Math.abs(lat), ss = (p, q, x) => { const t = clamp((x - p) / (q - p), 0, 1); return t * t * (3 - 2 * t); }; const la = lat + (Math.sin(l * 2 + .7) * .5 + Math.sin(l * 3 + 2.1) * .32 + Math.sin(l * 7 + lat * .05) * .18) * wob * ss(4, 28, a) * (1 - ss(76, 88, a)); const b = bands.find(q => la >= q[0] && la < q[1]); return b ? it[b[2]].id : null; };
    s.lim = { lat: [-85, 85], dist: [1.3, 8] }; s.zmax = 5; s.focus = id => { const x = it.find(q => q.id === id); goal.lat = clamp(x.at[0], -62, 62); zoomF = 1.45; }; s.earth = e.earth; s.tick = () => {}; s.spin = .05; s.view = { lat: 14, lon: 20, dist: 4, tgt: [0, 0, 0] }; s.fit = 2.5;
  }

  // ---------- chuyển bước ----------
  function show(id, st) {
    if (tripOn) tripStop();
    if (cur) { cur.group.visible = false; cur.labels.forEach(l => l.el.style.visibility = 'hidden'); cur.box.hidden = true; scene.remove(cur.group); }
    let s = cache[id]; const def = STEPS.find(q => q.id === id);
    if (!s) { s = cache[id] = { id, def, group: new THREE.Group(), labels: [], st, tick: () => {}, set: () => {}, select: () => {}, box: document.createElement('div'), changed: () => {} }; labelBox.append(s.box); BUILD[id](s); }
    s.st = st; s.box.hidden = false; s.group.visible = true; scene.add(s.group); cur = s; lim = Object.assign({ lat: [-80, 80], dist: [1.6, 8] }, s.lim); mode = s.move || 'rotate'; reset(true); onView(1); s.set(st); mount(); return s;
  }
  const mount = () => cur.labels.forEach(l => { if (l.el.parentNode !== cur.box) cur.box.append(l.el); });
  const fitDist = () => { const a = free.w / free.h, hv = 2 * Math.tan(camera.fov / 2 * D) * free.h / box.clientHeight, need = Math.max((cur.fit || 2.5) / (hv * a), (cur.fitH || Math.min(cur.fit || 2.5, 2.9)) / hv); return need; };
  function reset(jump) { const v = cur.view; goal.lat = v.lat; goal.lon = v.lon; goal.tgt.set(...v.tgt); zoomF = 1; idle = 0; if (!jump) { let d = ((goal.lon - cam.lon + 540) % 360 + 360) % 360 - 180; goal.lon = cam.lon + d; } if (jump) { cam.lat = v.lat - 14; cam.lon = v.lon - (cur.day ? 14 : 40); cam.tgt.copy(goal.tgt); cam.dist = fitDist() * 1.5; } }
  function layout(f) { free = f; const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.setViewOffset(w, h, w / 2 - (f.x + f.w / 2), h / 2 - (f.y + f.h / 2), w, h); camera.updateProjectionMatrix(); }
  function rotate(dx, dy) { if (tripOn) { off.lon -= dx * .22; off.lat = clamp(off.lat + dy * .18, -14, 50); return; } const k = cur.day ? .3 : .28 * Math.min(1, Math.max(.05, (cam.dist - 1) / 2.6)); goal.lon -= dx * k; goal.lat = clamp(goal.lat + dy * k * .8, ...lim.lat); if (lim.lon) goal.lon = clamp(goal.lon, ...lim.lon); idle = 0; }
  const ray = new THREE.Raycaster(), hold = () => { if (cur?.bounds) ['x', 'y', 'z'].forEach((a, i) => goal.tgt[a] = clamp(goal.tgt[a], ...cur.bounds[i])); };
  // kéo để di chuyển: điểm đang giữ đi theo con trỏ
  function pan(dx, dy) {
    if (tripOn || !cur?.bounds) return rotate(dx, dy); idle = 0; const un = 2 * Math.tan(camera.fov / 2 * D) * cam.dist / box.clientHeight, f = ll(0, cam.lon).multiplyScalar(-1), r = new V3(-f.z, 0, f.x);
    goal.tgt.addScaledVector(r, -dx * un); if (cur.move === 'pan') goal.tgt.addScaledVector(f, dy * un / Math.max(.34, Math.sin(cam.lat * D))); else { goal.tgt.y += dy * un * Math.cos(cam.lat * D); goal.tgt.addScaledVector(f, dy * un * Math.sin(cam.lat * D)); }
    hold(); if (cur.move === 'pan') settle(); cam.tgt.lerp(goal.tgt, .55);
  }
  // tâm nhìn bám theo mặt đất khi đã phóng gần
  const settle = () => { if (cur.move === 'pan' && cur.floor) { const y = Math.max(0, cur.floor(goal.tgt.x, Math.min(goal.tgt.z, 0))) + .1; goal.tgt.y = mix(cur.view.tgt[1], y, clamp((zoomF - 1.2) / 1.5, 0, 1)); } };
  // phóng to quanh điểm dưới con trỏ (px, py); không có điểm thì phóng quanh tâm
  function zoom(k, px, py) {
    idle = 0; const z0 = zoomF, mx = tripOn ? 3 : cur?.zmax || 3.4; zoomF = clamp(zoomF * k, .55, mx); k = zoomF / z0; if (tripOn || !cur || k === 1) return onView(zoomF);
    if (k < 1 && zoomF < 1.6) { const t = clamp((1 - k) * 2.2, 0, 1); goal.tgt.lerp(new V3(...cur.view.tgt), t); }
    else if (px !== undefined && k > 1) {
      if (cur.bounds) { const p = under(px, py); if (p) { goal.tgt.sub(p).multiplyScalar(1 / k).add(p); hold(); } }
      else { const p = at(px, py); if (p) { goal.lat = clamp(goal.lat + (p[0] - goal.lat) * (1 - 1 / k), ...lim.lat); const d = ((p[1] - goal.lon + 540) % 360 + 360) % 360 - 180; goal.lon += d * (1 - 1 / k); } }
    }
    settle(); onView(zoomF);
  }
  // điểm trong mô hình nằm dưới con trỏ
  function under(px, py) {
    const b = box.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((px - b.left) / b.width * 2 - 1, 1 - (py - b.top) / b.height * 2), camera); const o = ray.ray.origin, d = ray.ray.direction, p = new V3();
    if (cur.floor) { const far = cam.dist * 2.2; for (let t = .1; t < far; t += far / 160) { p.copy(o).addScaledVector(d, t); if (p.y < cur.floor(p.x, p.z)) return p; } }
    if (cur.move !== 'pan') return null; const t = (goal.tgt.y - o.y) / d.y; return t > 0 && t < cam.dist * 4 ? p.copy(o).addScaledVector(d, t) : null;
  }
  // bay tới một khu vực, w = bề rộng muốn thấy
  function flyTo(t, w, lat) { goal.tgt.set(...t); hold(); const a = free.w / free.h, hv = 2 * Math.tan(camera.fov / 2 * D) * free.h / box.clientHeight; zoomF = clamp(fitDist() / Math.max(w / (hv * Math.min(a, 1.9)), .9), 1, cur.zmax || 3.4); goal.lat = lat; idle = 0; onView(zoomF); }
  const move = (dx, dy) => mode === 'pan' ? pan(dx, dy) : rotate(dx, dy);
  const setMode = m => { mode = m; };

  function tripStart() { if (!cur?.trip) return false; tripOn = true; off.lat = off.lon = 0; zoomF = 1; cur.trip.on(true); return true; }
  function tripStop() { if (!tripOn) return; tripOn = false; tripV = null; zoomF = 1; cur.trip.on(false); reset(false); onView(1); }
  const tripSet = v => { if (tripOn) tripV = cur.trip.at(v); };
  const tripCut = () => { if (!tripV) return; cam.lat = tripV.lat + 12; cam.lon = tripV.lon - 24; cam.tgt.set(...tripV.tgt); cam.dist = tripV.dist * 1.8; };

  function at(px, py) { if (!cur?.earth) return null; const r = box.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((px - r.left) / r.width * 2 - 1, 1 - (py - r.top) / r.height * 2), camera); const o = ray.ray, b = o.origin.dot(o.direction), c = o.origin.lengthSq() - 1.0, q = b * b - c; if (q < 0) return null; return toLL(o.origin.clone().addScaledVector(o.direction, -b - Math.sqrt(q))); }
  function pick(px, py) { const p = at(px, py); if (p && cur.hit) { const id = cur.hit(...p); if (id) onPick(id); return true; } return false; }

  function drag(el) {
    const pts = new Map(); let moved = 0, gap = 0, mid = null, other = false; el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture?.(e.pointerId); moved = 0; mid = null; other = e.button > 0 || e.shiftKey; });
    el.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') onHover(at(e.clientX, e.clientY)); return; } if (pts.size === 1) { const f = other ? (mode === 'pan' ? rotate : pan) : move; f(e.clientX - p[0], e.clientY - p[1]); moved += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]); } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (gap) { zoom(d / gap, ...m); if (mid && cur?.bounds) pan(m[0] - mid[0], m[1] - mid[1]); } gap = d; mid = m; moved = 99; } });
    const up = e => { if (pts.delete(e.pointerId) && moved < 6 && e.type === 'pointerup') pick(e.clientX, e.clientY); gap = 0; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * (e.ctrlKey ? .009 : .0016)), e.clientX, e.clientY); }, { passive: false });
    el.addEventListener('dblclick', e => zoom(1.9, e.clientX, e.clientY));
  }

  let last = 0;
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; if (!cur) return; if (!calm || true) T += calm ? dt * .35 : dt; idle += dt;
    if (cur.spin && !calm && idle > 6 && !cur.sel || (cur.id === 'thu-thach' && !calm)) goal.lon += cur.spin * dt * 57;
    let k = 1 - Math.exp(-dt * 5.5); const want = clamp(fitDist() / zoomF, ...lim.dist.map((v, i) => i ? 60 : v)); goal.dist = cur.earth && !cur.bounds ? 1 + (fitDist() - 1) / zoomF : want;
    if (tripOn && tripV) { goal.lat = tripV.lat + off.lat; goal.lon = tripV.lon + off.lon; goal.tgt.set(...tripV.tgt); goal.dist = tripV.dist / zoomF * Math.max(1, 1.05 / (free.w / free.h)); k = 1 - Math.exp(-dt * 3); }
    cam.lat += (goal.lat - cam.lat) * k; cam.lon += (goal.lon - cam.lon) * k; cam.dist += (goal.dist - cam.dist) * k; cam.tgt.lerp(goal.tgt, k);
    camera.position.copy(ll(cam.lat, cam.lon, cam.dist)).add(cam.tgt); if (cur.floor) { const y = cur.floor(camera.position.x, camera.position.z) + .14; if (camera.position.y < y) camera.position.y = y; } camera.lookAt(cam.tgt); camera.updateMatrixWorld(); cur.zoomed?.(tripOn ? 1 : zoomF);
    const sk = state.sky.material.uniforms.k; sk.value += ((cur.day ? 1 : 0) - sk.value) * k; state.stars.material.opacity = .7 * (1 - sk.value); state.sky.position.copy(camera.position); state.stars.position.copy(camera.position);
    cur.tick(T, dt); renderer.render(scene, camera); drawLabels();
  }
  let paused = false, slow = 0, seen = 0, lvl = 0;
  // máy yếu: tự giảm độ nét rồi tắt bóng đổ để giữ mượt
  const adapt = ms => { if (ms > 500 || !cur) return; seen++; slow += ms; if (seen < 50) return; if (slow / seen > 38 && lvl < 2) { lvl++; if (lvl === 1) renderer.setPixelRatio(1); else { renderer.shadowMap.autoUpdate = false; renderer.setPixelRatio(.8); } layout(free); } seen = slow = 0; };
  const loop = t => { if (!paused) { adapt(t - last); frame(t); } requestAnimationFrame(loop); };

  return { load, init, show, layout, rotate, zoom, pick, at, reset: () => { off.lat = off.lon = 0; zoomF = 1; if (!tripOn) reset(false); onView(1); }, focus: id => { if (!tripOn && cur.focus) { cur.focus(id); onView(zoomF); } }, pan, move, setMode, get mode() { return mode; }, get canPan() { return !!cur?.bounds; }, set onView(f) { onView = f; }, tripStart, tripStop, tripSet, tripCut, get tripOn() { return tripOn; }, mount, frame, fmt,
    pause: v => paused = v, get cur() { return cur; }, set onPick(f) { onPick = f; }, set onHover(f) { onHover = f; },
    select(id, from) { cur.sel = id; cur.select(id, from); idle = 0; cur.labels.forEach(l => l.el.classList.toggle('on', !!id && l.el.dataset.id === id)); } };
})();
