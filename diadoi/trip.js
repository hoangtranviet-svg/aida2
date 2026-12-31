// Chế độ Hành trình: đi từ biển vào đất liền, leo từ chân núi lên đỉnh.
// Bên trái là mô hình 3D có người đi, bên phải là ảnh thực địa có chuyển động, phía dưới là mặt cắt.
const Trip = (() => {
  const $ = id => document.getElementById(id), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), vn = x => Math.round(x).toLocaleString('vi-VN');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let api, on = false, key = '', T = null, B = [], N = 0, u = 0, to = null, play = false, mode = 'xem', zone = -1, gate = false, ask = null, pts = 0, asked = 0, walkTo = null, last = 0, seen = new Set();

  // ---------- ảnh có chuyển động (WebGL): cỏ cây lay, mây trôi, máy quay nhích nhẹ ----------
  const Photo = (() => {
    let gl, prog, loc, cv, over, g2, cur = null, prev = null, mixT = 1, t = 0, ps = [];
    const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec4 fa,fb;uniform vec4 ma,mb;uniform float t,k,za,zb;
    vec3 pic(sampler2D s,vec4 f,vec4 m,float z){vec2 q=(v-.5)*f.xy/z+f.zw;
      float ground=1.-smoothstep(m.x-.16,m.x+.02,q.y);float near=ground*(1.-q.y/max(m.x,.01)*.55);
      q.x+=m.y*near*(sin(q.x*38.+t*1.9+q.y*21.)+.55*sin(q.x*83.-t*2.9)+.3*sin(t*.7+q.x*7.));q.y+=m.y*.35*near*sin(q.x*51.+t*2.3);
      vec3 c=texture2D(s,q).rgb;float sky=smoothstep(m.z,m.z+.12,q.y)*m.w;
      if(sky>.001){float a=fract(t*.045),b=fract(t*.045+.5);vec2 d=vec2(.075,.004);float w=abs(a*2.-1.);vec3 c1=texture2D(s,q-d*(a-.5)).rgb,c2=texture2D(s,q-d*(b-.5)).rgb;c=mix(c,mix(c1,c2,w),sky);}
      return c;}
    void main(){vec3 a=pic(A,fa,ma,za),b=pic(B,fb,mb,zb);gl_FragColor=vec4(mix(a,b,smoothstep(0.,1.,k)),1.);}`;
    const cache = {};
    function init(canvas, overlay) {
      cv = canvas; over = overlay; g2 = over.getContext('2d'); gl = cv.getContext('webgl', { antialias: false }); if (!gl) return;
      const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      loc = n => gl.getUniformLocation(prog, n); const L = {}; ['A', 'B', 'fa', 'fb', 'ma', 'mb', 't', 'k', 'za', 'zb'].forEach(n => L[n] = loc(n)); loc = L;
    }
    function load(ph) {
      return cache[ph.src] ||= (async () => {
        const r = await fetch(ph.src); if (!r.ok) throw new Error(ph.src); const im = new Image(); im.src = URL.createObjectURL(await r.blob()); await im.decode(); if (!gl) return { im, w: im.width, h: im.height };
        const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
        return { tx, w: im.width, h: im.height };
      })().catch(e => { delete cache[ph.src]; throw e; });
    }
    let want = 0; async function show(ph) { const id = ++want; if (!ph) { cur = prev = null; return false; } const im = await load(ph); if (id !== want) return true; prev = cur; cur = { ph, im, t0: t }; mixT = prev ? 0 : 1; seed(ph.fx); return true; }
    const R = Math.random; function seed(fx) { const n = { rain: 130, snow: 150, leaves: 26, dust: 60, fog: 9, seeds: 40 }[fx] || 0; ps = Array.from({ length: n }, () => ({ x: R(), y: R(), z: .4 + R() * .6, p: R() * 6.28, c: R() })); }
    function frame(dt) {
      if (!cur || !cv.clientWidth) return; t += calm ? 0 : dt; mixT = Math.min(1, mixT + dt / 1.1); const d = Math.min(devicePixelRatio, 1.5), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d); if (cv.width !== W || cv.height !== H) { cv.width = over.width = W; cv.height = over.height = H; }
      if (gl) {
        gl.viewport(0, 0, W, H); const fit = c => { const a = W / H, b = c.im.w / c.im.h, f = c.ph.focus || [.5, .5]; let sx = 1, sy = 1; if (a > b) sy = b / a; else sx = a / b; sx *= .95; sy *= .95; return [sx, sy, clamp(f[0], sx / 2 + .02, 1 - sx / 2 - .02), clamp(f[1], sy / 2 + .02, 1 - sy / 2 - .02)]; }, a = prev || cur, b = cur;
        const mv = c => [c.ph.ground ?? 0, c.ph.sway ?? 0, c.ph.sky ?? 1, c.ph.sky === undefined ? 0 : 1], z = c => 1 + .07 * (1 - Math.exp(-(t - c.t0) * .09));
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.im.tx); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.im.tx); gl.uniform1i(loc.A, 0); gl.uniform1i(loc.B, 1); gl.uniform4fv(loc.fa, fit(a)); gl.uniform4fv(loc.fb, fit(b)); gl.uniform4fv(loc.ma, mv(a)); gl.uniform4fv(loc.mb, mv(b)); gl.uniform1f(loc.t, t); gl.uniform1f(loc.k, mixT); gl.uniform1f(loc.za, z(a)); gl.uniform1f(loc.zb, z(b)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
      }
      g2.clearRect(0, 0, W, H); if (calm) return; const fx = cur.ph.fx, s = H / 500;
      for (const p of ps) {
        if (fx === 'rain') { p.y += dt * 1.9 * p.z; p.x -= dt * .12 * p.z; g2.strokeStyle = `rgba(225,238,255,${.42 * p.z})`; g2.lineWidth = 1.3 * s * p.z; g2.beginPath(); g2.moveTo(p.x * W, p.y * H); g2.lineTo((p.x + .006) * W, (p.y - .055 * p.z) * H); g2.stroke(); }
        else if (fx === 'snow') { p.y += dt * .1 * p.z; p.x += Math.sin(t * .9 + p.p) * dt * .03 + dt * .035; g2.fillStyle = `rgba(255,255,255,${.85 * p.z})`; g2.beginPath(); g2.arc(p.x * W, p.y * H, 2.6 * s * p.z, 0, 7); g2.fill(); }
        else if (fx === 'leaves') { p.y += dt * .085 * p.z; p.x += Math.sin(t * 1.3 + p.p) * dt * .09; g2.save(); g2.translate(p.x * W, p.y * H); g2.rotate(t * 1.4 + p.p); g2.scale(1, Math.cos(t * 2.2 + p.p)); g2.fillStyle = ['#d9662b', '#e8a03a', '#b8402a'][p.c * 3 | 0]; g2.beginPath(); g2.ellipse(0, 0, 8 * s * p.z, 4.4 * s * p.z, 0, 0, 7); g2.fill(); g2.restore(); }
        else if (fx === 'dust' || fx === 'seeds') { p.x += dt * .07 * p.z; p.y += Math.sin(t + p.p) * dt * .015; g2.fillStyle = fx === 'dust' ? `rgba(240,220,180,${.4 * p.z})` : `rgba(255,252,235,${.7 * p.z})`; g2.beginPath(); g2.arc(p.x * W, (.45 + p.y * .55) * H, (fx === 'dust' ? 2.2 : 1.8) * s * p.z, 0, 7); g2.fill(); }
        else if (fx === 'fog') { p.x += dt * .018 * p.z; const X = ((p.x + .4) % 1.8 - .4) * W, Y = (.15 + p.y * .75) * H, r = (.32 + p.z * .22) * W, q = g2.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(240,245,248,${.12 * p.z})`); q.addColorStop(1, 'rgba(240,245,248,0)'); g2.fillStyle = q; g2.fillRect(X - r, Y - r, 2 * r, 2 * r); continue; }
        if (p.y > 1.06) { p.y = -.05; p.x = R(); } if (p.x > 1.05) p.x = -.04; if (p.x < -.05) p.x = 1.04;
      }
    }
    return { init, show, frame, load };
  })();

  // ---------- dữ liệu của hành trình đang mở ----------
  const isSea = () => key === 'dia-o', def = () => STEPS.find(s => s.id === key), items = () => def().items;
  const val = q => { const i = clamp(Math.floor(q), 0, N - 1); return B[i] + (B[i + 1] - B[i]) * (q - i); };
  const unval = v => { for (let i = 0; i < N; i++) if (v <= B[i + 1] || i === N - 1) return i + clamp((v - B[i]) / (B[i + 1] - B[i]), 0, 1); };
  const tkey = () => isSea() ? 'sea' : api.vals('dai-cao').mt, info = i => TRIPS[tkey()].zones[i];

  function facts() {
    const v = val(u);
    if (isSea()) { const km = Math.max(0, (v + 124.2) * 85.3); return [[vn(Math.round(km / 10) * 10) + ' km', 'Cách Thái Bình Dương'], [vn(items()[zone].mm) + ' mm', 'Mưa mỗi năm (khái quát)'], [Math.abs(v).toFixed(0) + '°T', 'Kinh độ, trên vĩ tuyến 40°B']]; }
    const m = MOUNTAINS[tkey()]; return [[vn(v) + ' m', 'Độ cao'], [Stage.fmt(m.t0 - (v - m.base) * .006) + ' °C', 'Nhiệt độ ước tính'], ['−' + Stage.fmt((v - m.base) * .006) + ' °C', 'So với chân núi']];
  }

  function draw() {
    if (!on || gate) return; const z = clamp(Math.floor(u), 0, N - 1); if (z !== zone) enter(z);
    const f = facts(); f.forEach((x, i) => { const e = $('tf' + i); if (e.firstChild.textContent !== x[0]) e.firstChild.textContent = x[0]; e.lastChild.textContent = x[1]; });
    const w = $('tProf').clientWidth, d = $('tDot'); d.style.left = u / N * 100 + '%'; d.style.top = profY(u) + '%'; $('tSl').value = u; $('tSl').setAttribute('aria-valuetext', items()[z].name);
  }
  let prof = []; const profY = q => { const x = q / N * (prof.length - 1), i = Math.floor(x); return prof[i] + ((prof[i + 1] ?? prof[i]) - prof[i]) * (x - i); };

  function enter(z) {
    zone = z; seen.add(z); const it = items()[z], d = info(z), ph = d.photo; api.mark(key, it.id);
    $('tNo').textContent = z + 1; $('tNo').style.background = it.color; $('tNo').style.color = lum(it.color) > .55 ? '#141a33' : '#fff'; $('tName').textContent = it.name;
    $('tRows').innerHTML = d.rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('');
    $('tCap').textContent = ph ? ph.cap : ''; $('tCred').textContent = ph ? ph.credit + ', đã cắt khung. Ảnh chụp thật; chuyển động là hiệu ứng thêm vào.' : ''; $('tPic').classList.toggle('none', !ph); $('tNone').hidden = !!ph;
    Photo.show(ph).catch(() => { if (zone !== z || !on) return; $('tPic').classList.add('none'); $('tNone').hidden = false; $('tNone').textContent = 'Không tải được ảnh của khu vực này. Hãy kiểm tra mạng.'; });
    if (TRIPS[tkey()].zones[z + 1]?.photo) Photo.load(TRIPS[tkey()].zones[z + 1].photo).catch(() => {});
    document.querySelectorAll('#tZones button').forEach((b, i) => { b.setAttribute('aria-current', i === z); b.classList.toggle('seen', seen.has(i)); });
  }
  const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };

  function profile() {
    const n = 160, ys = []; for (let i = 0; i <= n; i++) ys.push(T.elev(val(i / n * N))); const mx = Math.max(...ys), mn = Math.min(...ys); prof = ys.map(y => 88 - (y - mn) / (mx - mn || 1) * 66);
    const it = items(); $('tSvg').innerHTML = it.map((x, k) => { const a = Math.round(k / N * n), b = Math.round((k + 1) / N * n), p = []; for (let i = a; i <= b; i++) p.push(`${(i / n * 1000).toFixed(1)},${prof[i].toFixed(2)}`); return `<polygon points="${a / n * 1000},100 ${p.join(' ')} ${b / n * 1000},100" fill="${x.color}"/>`; }).join('') + `<polyline points="${prof.map((y, i) => `${i / n * 1000},${y.toFixed(2)}`).join(' ')}" fill="none" stroke="#141a33" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
    $('tZones').style.gridTemplateColumns = `repeat(${N},minmax(0,1fr))`; $('tZones').innerHTML = it.map((x, i) => `<button data-z="${i}" style="--c:${x.color}"><b>${i + 1}</b><span>${esc(x.name)}</span></button>`).join(''); $('tZones').querySelectorAll('button').forEach(b => b.onclick = () => jump(+b.dataset.z)); $('tSl').max = N;
  }

  // ---------- điều khiển ----------
  const setPlay = v => { play = v; $('tPlay').textContent = v ? 'Tạm dừng' : u > N - .02 ? 'Đi lại từ đầu' : 'Đi tiếp'; };
  function jump(z, keep) { if (gate || !on) return; closeAsk(); if (z < 0 || z >= N) return; to = z + .5; if (!keep) setPlay(false); }
  function toggle() { if (gate || ask) return; if (!play && u > N - .02) { u = 0; seen.clear(); pts = asked = 0; $('tScore').hidden = true; } to = null; setPlay(!play); if (mode === 'di') setMode('xem'); }
  function setMode(m) { mode = m; Hand.walking = on && m === 'di'; $('tWalk').setAttribute('aria-pressed', m === 'di'); $('tHint').textContent = m === 'di' ? (isSea() ? 'Giơ một bàn tay và bước ngang trước camera: từ trái sang phải là từ biển vào đất liền.' : 'Giơ một bàn tay: hạ thấp là chân núi, nâng dần lên là leo lên đỉnh.') : Hand.on ? `1 đến ${N} ngón: chọn khu vực. Nắm tay: dừng hoặc đi tiếp. 10 ngón: thoát.` : 'Bấm số khu vực, kéo thanh trượt hoặc dùng phím cách để dừng và đi tiếp.'; if (m === 'di') { setPlay(false); closeAsk(); to = null; walkTo = u; } }

  function openAsk(z) { // dự đoán trước khi sang khu vực z
    const it = items(); let q, a, ok; if (isSea()) { const up = it[z].mm > it[z - 1].mm; q = 'Đi tiếp về phía đông, lượng mưa sẽ thay đổi thế nào?'; a = ['Tăng lên', 'Giảm đi']; ok = up ? 0 : 1; }
    else { q = 'Leo cao hơn nữa, chúng ta sẽ gặp cảnh quan nào?'; const others = it.map((x, i) => i).filter(i => i !== z && i !== z - 1), pick = [z]; while (pick.length < Math.min(3, others.length + 1)) { const k = others.splice(Math.random() * others.length | 0, 1)[0]; pick.push(k); } if (pick.length < 2) return false; pick.sort(() => Math.random() - .5); a = pick.map(i => it[i].name); ok = pick.indexOf(z); }
    ask = { z, ok, done: false }; setPlay(false); $('tAsk').hidden = false; $('tAskQ').textContent = q; $('tAskA').innerHTML = a.map((x, i) => `<button data-k="${i}"><b>${i + 1}</b>${esc(x)}</button>`).join(''); $('tAskA').querySelectorAll('button').forEach(b => b.onclick = () => answer(+b.dataset.k)); $('tAskR').textContent = 'Cả lớp giơ số ngón tay ứng với phương án của mình.'; return true;
  }
  function answer(k) { if (!ask || ask.done || k >= $('tAskA').children.length) return; ask.done = true; asked++; const good = k === ask.ok; if (good) pts++; [...$('tAskA').children].forEach((b, i) => b.className = i === ask.ok ? 'ok' : i === k ? 'no' : ''); const z = ask.z, it = items(); $('tAskR').textContent = (good ? 'Chính xác. ' : 'Chưa đúng. ') + (isSea() ? `${it[z].name}: ${it[z].rain} mỗi năm.` : `Tiếp theo là ${it[z].name.toLowerCase()}.`); $('tScore').hidden = false; $('tScore').textContent = `Dự đoán đúng ${pts}/${asked}`; setTimeout(() => { if (!ask || ask.z !== z) return; closeAsk(); u = z + .01; setPlay(true); }, 2600); }
  const closeAsk = () => { ask = null; $('tAsk').hidden = true; };

  // ---------- màn hình chọn ----------
  function openGate() {
    gate = true; $('tGate').hidden = false; const c = key ? [['Xem liền mạch', 'Hành trình tự chạy từ đầu đến cuối.'], ['Vừa đi vừa dự đoán', 'Dừng trước mỗi khu vực để cả lớp đoán bằng ngón tay.'], ['Đi bộ trong lớp', isSea() ? 'Một bạn bước ngang trước camera, mô hình đi theo.' : 'Một bạn nâng dần bàn tay, người leo núi lên theo.']] : [['Từ biển vào đất liền', 'Bắc Mĩ, dọc vĩ tuyến 40°B: quy luật địa ô.'], ['Từ chân núi lên đỉnh', 'Cáp-ca, Hoàng Liên Sơn hoặc Ki-li-man-gia-rô: quy luật đai cao.']];
    $('tGateT').textContent = key ? TRIPS[tkey()].title : 'Chọn hành trình'; $('tGateA').innerHTML = c.map((x, i) => `<button data-g="${i}">${Hand.countSvg(i + 1)}<span><b>${esc(x[0])}</b>${esc(x[1])}</span></button>`).join(''); $('tGateA').querySelectorAll('button').forEach(b => b.onclick = () => gatePick(+b.dataset.g));
  }
  function gatePick(i) { if (!key) { if (i > 1) return; key = i ? 'dai-cao' : 'dia-o'; api.go(key); openGate(); return; } if (i > 2) return; if (i === 2 && !Hand.on) { api.needCam(); return; } gate = false; $('tGate').hidden = true; begin(['xem', 'doan', 'di'][i]); }
  function begin(m) { T = Stage.cur.trip; B = T.bounds; N = B.length - 1; u = 0; zone = -1; to = null; ask = null; seen.clear(); pts = asked = 0; $('tScore').hidden = true; document.body.classList.add('trip'); $('trip').hidden = $('tBar').hidden = false; $('tTitle').textContent = TRIPS[tkey()].title; api.size(); profile(); Stage.tripStart(); Stage.tripSet(val(0)); Stage.tripCut(); setPlay(m !== 'di'); setMode(m); draw(); }

  function open() { if (on) return; on = true; key = ['dia-o', 'dai-cao'].includes(api.step()) ? api.step() : ''; openGate(); }
  function close() { if (!on) return; const v = N ? val(u) : null; on = gate = false; Hand.walking = false; closeAsk(); $('tGate').hidden = true; document.body.classList.remove('trip'); $('trip').hidden = $('tBar').hidden = true; if (Stage.tripOn) { Stage.tripStop(); api.leave(key, v); } play = false; N = 0; Photo.show(null); }

  function tick(now) {
    requestAnimationFrame(tick); const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; if (!on || gate || !N) return;
    if (mode === 'di' && walkTo !== null) u += (walkTo - u) * (1 - Math.exp(-dt * 3)); else if (to !== null) { u += (to - u) * (1 - Math.exp(-dt * 2.6)); if (Math.abs(to - u) < .01) { u = to; to = null; } }
    else if (play) { const z0 = Math.floor(u), n = u + dt / (calm ? 14 : 11); if (mode === 'doan' && Math.floor(n) > z0 && Math.floor(n) < N && openAsk(Math.floor(n))) u = z0 + .995; else u = n; if (u >= N - .015) { u = N - .015; setPlay(false); } }
    u = clamp(u, 0, N - .001); Stage.tripSet(val(u)); draw(); Photo.frame(dt);
  }

  function init(a) {
    api = a; Photo.init($('tCv'), $('tFx')); $('tPlay').onclick = toggle; $('tX').onclick = $('tGateX').onclick = close; $('tWalk').onclick = () => { if (mode !== 'di' && !Hand.on) return api.needCam(); setMode(mode === 'di' ? 'xem' : 'di'); };
    $('tSl').addEventListener('input', e => { to = null; closeAsk(); if (mode === 'di') setMode('xem'); setPlay(false); u = clamp(+e.target.value, 0, N - .001); }); requestAnimationFrame(tick);
  }
  // số ngón tay đã giữ yên
  function count(n) { if (n === 10) { on ? close() : open(); return; } if (!on) return; if (gate) gatePick(n - 1); else if (ask) answer(n - 1); else if (mode !== 'di') jump(n - 1); }
  return { init, open, close, count, toggle, fist: toggle, next: () => { if (!gate && mode !== 'di') jump(clamp(Math.floor(to ?? u) + 1, 0, N - 1)); }, prev: () => { if (!gate && mode !== 'di') jump(clamp(Math.floor(to ?? u) - 1, 0, N - 1)); }, walk: (x, y) => { if (on && !gate && mode === 'di') walkTo = clamp(isSea() ? (x - .14) / .72 : (.86 - y) / .62, 0, .999) * N; }, step: tick, get on() { return on; }, get gate() { return gate; }, get state() { return { u, zone, N, play, mode, key, ask: !!ask }; }, set u(v) { u = v; } };
})();
