// Điều khiển bằng cử chỉ tay. Nhận diện 21 điểm bàn tay: MediaPipe Hands (Google), chạy ngay trên máy.
const Hand = (() => {
  const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
  let hands, stream, video, ctx, api, running = false, busy = false, model;
  const now = () => performance.now();

  // ---------- phân loại cử chỉ ----------
  function read(p, was, asp = 4 / 3) {
    const d = (a, b) => Math.hypot((p[a].x - p[b].x) * asp, p[a].y - p[b].y), palm = d(0, 9) || 1e-3;
    const up = [[8, 6, 5], [12, 10, 9], [16, 14, 13], [20, 18, 17]].map(([t, q, m]) => d(t, 0) > d(q, 0) * 1.08 && d(t, m) > palm * .42), n = up.filter(Boolean).length;
    const gap = d(4, 8) / palm, fist = up.every(u => !u) && [8, 12, 16, 20].every(t => d(t, 0) < palm * 1.25);
    let g = 'none';
    if (gap < (was === 'pinch' ? .5 : .3) && !fist && (d(8, 0) > palm * 1.05)) g = 'pinch'; else if (n === 4) g = 'open'; else if (up[0] && !up[1] && !up[2] && !up[3]) g = 'point'; else if (fist) g = 'fist';
    // đếm số ngón đang giơ; ngón cái chỉ tính khi bốn ngón kia cùng giơ
    const thumb = d(4, 17) > d(5, 17) * 1.3 && d(4, 5) > palm * .42, cnt = g === 'pinch' ? -1 : n === 4 ? (thumb ? 5 : 4) : up[0] && up[1] && up[2] && !up[3] ? 3 : up[0] && up[1] && !up[2] && !up[3] ? 2 : g === 'point' ? 1 : g === 'fist' ? 0 : -1;
    const c = g === 'pinch' ? { x: (p[4].x + p[8].x) / 2, y: (p[4].y + p[8].y) / 2 } : p[8];
    return { g, cnt, x: 1 - c.x, y: c.y, px: 1 - (p[0].x + p[9].x) / 2, py: (p[0].y + p[9].y) / 2 };
  }

  // ---------- biến cử chỉ thành thao tác ----------
  const st = { g: 'none', cand: 'none', cnt: 0, x: 0, y: 0, seen: 0, dwellEl: null, dwell: 0, lock: 0, trail: [], swipe: 0, fist: 0, two: 0, drag: null, hov: null, cn: 0, ck: 0, cdone: 0, cx: 0, cy: 0 };
  let walking = false;
  const NAMES = { point: 'Đang chỉ: giữ yên để chọn', pinch: 'Đang chụm: kéo mô hình', open: 'Xoè tay: vuốt ngang để chuyển', fist: 'Nắm tay: giữ để về góc nhìn đầu', none: 'Đưa bàn tay vào khung hình', zoom: 'Hai tay chụm: phóng to và di chuyển', walk: 'Đi bộ trong lớp: mô hình đi theo bàn tay' };
  const target = (x, y) => { const e = document.elementFromPoint(x, y); return e ? e.closest('button,input[type=range],#gl,#panel') || null : null; };
  const hover = e => { if (st.hov === e) return; st.hov?.classList.remove('hov'); st.hov = e && e.matches('button,input') ? e : null; st.hov?.classList.add('hov'); };
  function setRange(el, x) { const r = el.getBoundingClientRect(), a = +el.min, b = +el.max, s = +el.step || 1, v = a + Math.min(1, Math.max(0, (x - r.left - 14) / (r.width - 28))) * (b - a); el.value = Math.round(v / s) * s; el.dispatchEvent(new Event('input', { bubbles: true })); }
  // giữ yên một số ngón tay trong khoảng 1 giây thì mới tính
  function counting(n, x, y, dt, t) {
    if (n < 1 || t < st.swipe) { if (st.cn) { st.cn = 0; st.ck = 0; api.showCount(0, 0); } if (n !== -1) st.cdone = 0; return; }
    if (n !== st.cn || Math.hypot(x - st.cx, y - st.cy) > .05) { if (n !== st.cn) st.cdone = 0; st.cn = n; st.ck = 0; st.cx = x; st.cy = y; }
    if (st.cdone === n) return api.showCount(0, 0); st.ck += dt / (n === 10 ? 1.1 : .95); api.showCount(n, Math.min(1, st.ck)); if (st.ck >= 1) { st.cdone = n; st.ck = 0; api.showCount(0, 0); api.count(n); }
  }
  function release() { if (st.drag) { const d = st.drag; st.drag = null; if (d.kind === 'gl' && d.move < 14 && now() - d.t < 450) api.pick(st.x, st.y); } }

  function feed(list, asp) {
    const t = now(), dt = Math.min(.12, (t - (st.last || t)) / 1000); st.last = t; const cur = api.cursor;
    if (!list || !list.length) { if (t - st.seen > 350) { release(); hover(null); cur.setAttribute('hidden', ''); st.g = st.cand = 'none'; st.trail = []; st.two = 0; st.cn = st.ck = st.cdone = 0; api.showCount(0, 0); api.say(NAMES.none); } return; }
    st.seen = t;
    if (list.length > 1) { const a = read(list[0], st.g2a, asp), b = read(list[1], st.g2b, asp); st.g2a = a.g; st.g2b = b.g; if (a.g === 'pinch' && b.g === 'pinch') { st.drag = null; hover(null); const gap = Math.hypot(a.x - b.x, a.y - b.y); const mx = Math.min(1, Math.max(0, ((a.x + b.x) / 2 - .15) / .7)) * innerWidth, my = Math.min(1, Math.max(0, ((a.y + b.y) / 2 - .14) / .66)) * innerHeight; if (st.two) { api.zoom(Math.min(1.12, Math.max(.89, Math.pow(gap / st.two, 1.3))), mx, my); api.pan((mx - st.mx) * .6, (my - st.my) * .6); } st.two = gap; st.mx = mx; st.my = my; cur.setAttribute('hidden', ''); st.g = 'zoom'; api.say(NAMES.zoom); return; }
      // hai tay: cộng số ngón (6 đến 10)
      const sum = a.cnt + b.cnt; if ((a.cnt === 5 || b.cnt === 5) && a.cnt > 0 && b.cnt > 0) { st.two = 0; release(); hover(null); cur.setAttribute('hidden', ''); st.g = st.cand = 'none'; st.trail = []; api.say(`Hai tay: ${sum} ngón`); if (!walking || sum === 10) counting(sum, (a.px + b.px) / 2, (a.py + b.py) / 2, dt, t); st.bi = t; return; } }
    if (t - (st.bi || 0) < 450) return;
    st.two = 0;
    // chọn bàn tay gần vị trí cũ nhất
    let h = read(list[0], st.g, asp); if (list.length > 1) { const k = read(list[1], st.g, asp), far = q => Math.hypot(q.px - st.hx, q.py - st.hy); if (st.hx !== undefined && far(k) < far(h)) h = k; } st.hx = h.px; st.hy = h.py;
    // chống nhấp nháy: cử chỉ mới phải giữ 2-3 khung hình
    if (h.g === st.cand) st.cnt++; else { st.cand = h.g; st.cnt = 1; } const old = st.g; if (h.g !== st.g && st.cnt >= (h.g === 'pinch' ? 2 : 3)) { st.g = h.g; if (old === 'pinch') { release(); st.lock = t + 350; } st.trail = []; st.fist = 0; st.dwell = 0; st.dwellEl = null; }
    api.say(walking && st.g !== 'point' ? NAMES.walk : h.cnt > 1 && st.g !== 'pinch' ? `${h.cnt} ngón: giữ yên để chọn` : NAMES[st.g]);
    if (walking) { api.walk(h.px, h.py); if (st.g !== 'point' && st.g !== 'pinch') { cur.setAttribute('hidden', ''); hover(null); api.showCount(0, 0); return; } }
    // vùng giữa khung hình 70% phủ toàn màn hình, làm mượt theo tốc độ
    const tx = Math.min(1, Math.max(0, (h.x - .15) / .7)) * innerWidth, ty = Math.min(1, Math.max(0, (h.y - .14) / .66)) * innerHeight, first = cur.hasAttribute('hidden'), dist = Math.hypot(tx - st.x, ty - st.y), k = first ? 1 : Math.min(.85, .16 + dist / 260), ox = st.x, oy = st.y;
    const use = st.g === 'point' || st.g === 'pinch'; if (use) { st.x += (tx - st.x) * k; st.y += (ty - st.y) * k; cur.removeAttribute('hidden'); cur.style.transform = `translate(${st.x}px,${st.y}px)`; } else { cur.setAttribute('hidden', ''); hover(null); }
    cur.classList.toggle('pin', st.g === 'pinch');

    if (st.g === 'point') {
      const e = target(st.x, st.y); hover(e); const btn = e && e.matches('button'), gl = e && e.id === 'gl';
      const free = !btn && (gl || api.inTrip()); if (t < st.lock || !(btn || free)) { st.dwell = 0; st.dwellEl = null; }
      else if (btn) { if (e !== st.dwellEl) { st.dwellEl = e; st.dwell = 0; } st.dwell += dt / .95; if (st.dwell >= 1) { e.click(); st.dwell = 0; st.lock = t + 1100; } }
      else { if (st.dwellEl !== e) { st.dwellEl = e; st.dwell = 0; } if (Math.hypot(st.x - ox, st.y - oy) > 7) st.dwell = 0; else st.dwell += dt / 1.1; if (st.dwell >= 1) { if (!(gl && !api.inTrip() && api.pick(st.x, st.y)) && !walking) api.count(1); st.dwell = 0; st.lock = t + 1100; } }
      cur.style.setProperty('--k', Math.min(1, st.dwell));
    } else cur.style.setProperty('--k', st.g === 'pinch' ? 1 : 0);

    if (st.g === 'pinch') {
      if (!st.drag) { if (t > st.lock) { const e = target(st.x, st.y); hover(e); st.drag = { t, move: 0, kind: !e ? 'none' : e.matches('input') ? 'range' : e.matches('button') ? 'btn' : e.id === 'panel' ? 'panel' : 'gl', e }; if (st.drag.kind === 'btn') { e.click(); st.lock = t + 700; } } }
      else { const d = st.drag, dx = st.x - ox, dy = st.y - oy; d.move += Math.abs(dx) + Math.abs(dy); if (d.kind === 'gl') api.rotate(dx, dy); else if (d.kind === 'range') setRange(d.e, st.x); else if (d.kind === 'panel') d.e.scrollTop -= dy * 1.6; }
    }
    if (st.g === 'open') {
      st.trail.push([t, h.px, h.py]); while (st.trail.length && t - st.trail[0][0] > 480) st.trail.shift(); const a = st.trail[0], mx = h.px - a[1], my = Math.abs(h.py - a[2]);
      if (t > st.swipe && Math.abs(mx) > .2 && my < Math.abs(mx) * .7) { st.swipe = t + 1200; st.trail = []; mx < 0 ? api.next() : api.prev(); }
    }
    if (!walking && st.g !== 'point' && st.g !== 'pinch') counting(h.cnt === 1 ? 0 : h.cnt, h.px, h.py, dt, t); else if (st.cn) counting(0, 0, 0, dt, t);
    if (st.g === 'fist') { st.fist += dt; if (st.fist > .9) { st.fist = -9; api.reset(); } }
  }

  // ---------- camera và mô hình nhận diện ----------
  async function loadModel(say) {
    if (model) return model; return model = (async () => {
      const r = await fetch('mp/model.json'); if (!r.ok) throw new Error('model ' + r.status); const rd = r.body.getReader(), parts = []; let n = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; say(`Đang tải bộ nhận diện bàn tay: ${Math.min(99, Math.round(n / 8531699 * 100))}% (chỉ tải lần đầu)`); }
      const f = JSON.parse(await new Blob(parts).text()).files; window.MP_BYTES = {}; for (const k in f) { const b = atob(f[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); MP_BYTES[k] = u; }
      // bộ nhận diện hỏi các tệp này qua fetch: trả ngay dữ liệu đã tải
      const raw = window.fetch.bind(window); window.fetch = (u, o) => { const k = String(u?.url || u).split('/').pop(); return window.MP_BYTES[k] ? Promise.resolve(new Response(MP_BYTES[k].slice(), { status: 200 })) : raw(u, o); };
      say('Đang khởi động bộ nhận diện bàn tay'); await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'mp/hands.js'; s.onload = ok; s.onerror = () => no(new Error('hands.js')); document.head.append(s); });
      const base = new URL('mp/', document.baseURI).href; hands = new window.Hands({ locateFile: x => base + x }); hands.setOptions({ maxNumHands: 2, modelComplexity: 0, minDetectionConfidence: .6, minTrackingConfidence: .55, selfieMode: false }); hands.onResults(result);
      const c = document.createElement('canvas'); c.width = 320; c.height = 240; c.getContext('2d').fillRect(0, 0, 320, 240); await hands.send({ image: c });
    })().catch(e => { model = null; throw e; });
  }
  function result(r) {
    if (!running) return; const L = r.multiHandLandmarks || [], w = ctx.canvas.width, h = ctx.canvas.height; ctx.clearRect(0, 0, w, h); ctx.lineCap = 'round';
    for (const p of L) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); LINKS.forEach(([a, b]) => { ctx.moveTo(p[a].x * w, p[a].y * h); ctx.lineTo(p[b].x * w, p[b].y * h); }); ctx.stroke(); ctx.fillStyle = '#0064d6'; p.forEach((q, i) => { ctx.beginPath(); ctx.arc(q.x * w, q.y * h, i % 4 === 0 && i ? 6 : 4, 0, 7); ctx.fill(); }); }
    feed(L, video.videoWidth / video.videoHeight || 4 / 3);
  }
  async function start({ video: v, canvas, status }) {
    video = v; ctx = canvas.getContext('2d'); if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('camera'), { name: 'NotAllowedError' });
    status('Hãy bấm “Cho phép” khi trình duyệt hỏi quyền dùng camera'); stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user', frameRate: { ideal: 30 } }, audio: false });
    try { video.srcObject = stream; await video.play(); await loadModel(status); } catch (e) { stop(); throw e; }
    canvas.width = 320; canvas.height = Math.round(320 * video.videoHeight / video.videoWidth) || 240; canvas.parentNode.style.aspectRatio = `${video.videoWidth}/${video.videoHeight}`; running = true; tick();
  }
  let lastT = -1; async function tick() { if (!running) return; if (!busy && video.readyState >= 2 && video.currentTime !== lastT) { busy = true; lastT = video.currentTime; try { await hands.send({ image: video }); } catch (e) { console.error(e); } busy = false; } requestAnimationFrame(tick); }
  function stop() { running = false; stream?.getTracks().forEach(t => t.stop()); stream = null; if (video) video.srcObject = null; release(); hover(null); api.cursor.setAttribute('hidden', ''); }

  // ---------- hình bàn tay minh hoạ ----------
  const F = [[36, 52, -.14, 34], [48, 47, -.03, 39], [60, 50, .08, 35], [71, 57, .2, 27]];
  function pose(up, { thumb = 'out', pinch, x = 0, s = 1, flip } = {}) {
    const ln = p => `<polyline points="${p.map(q => q.map(v => v.toFixed(1)).join()).join(' ')}"/>`; let o = '';
    F.forEach(([a, b, t, l], i) => { if (pinch && i === 0) { o += ln([[a, b], [a - 9, b - 17], [a - 21, b - 10]]); return; } o += up[i] ? ln([[a, b], [a + Math.sin(t) * l, b - Math.cos(t) * l]]) : ln([[a, b], [a - 1, b - 9], [a + 1, b + 7]]); });
    o += pinch ? ln([[34, 84], [18, 66], [15, 45]]) : thumb === 'out' ? ln([[34, 84], [17, 66], [10, 52]]) : ln([[34, 82], [26, 68], [44, 66]]);
    return `<g transform="translate(${x + (flip ? 100 * s : 0)} ${110 * (1 - s) * .8}) scale(${flip ? -s : s} ${s})"><g fill="none" stroke="#141a33" stroke-width="11.5" stroke-linecap="round" stroke-linejoin="round">${o}<path d="M36 54 L48 50 L60 52 L71 60 L68 88 L58 101 L44 101 L34 84Z" fill="#141a33"/></g></g>`;
  }
  const arr = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), h = (s) => `${(x2 - 9 * Math.cos(a + s)).toFixed(1)} ${(y2 - 9 * Math.sin(a + s)).toFixed(1)}`; return `<path d="M${x1} ${y1}L${x2} ${y2}M${h(.6)}L${x2} ${y2}L${h(-.6)}" fill="none" stroke="#0064d6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`; };
  const svg = b => `<svg viewBox="-20 -4 140 120" aria-hidden="true">${b}</svg>`;
  const poses = [
    { name: 'Chỉ ngón trỏ', text: 'Di chuyển vòng tròn, giữ yên khoảng 1 giây để chọn.', svg: svg(pose([1, 0, 0, 0], { thumb: 'in' }) + '<circle cx="31" cy="12" r="13" fill="none" stroke="#0064d6" stroke-width="4.5"/>') },
    { name: 'Chụm và kéo', text: 'Chụm ngón cái với ngón trỏ rồi kéo để di chuyển hoặc xoay mô hình.', svg: svg(pose([1, 1, 1, 1], { pinch: 1, x: 8 }) + arr(2, 40, -14, 40) + arr(98, 40, 114, 40)) },
    { name: 'Chụm trên thanh trượt', text: 'Đưa vòng tròn đến thanh trượt, chụm tay rồi kéo ngang.', svg: svg(pose([1, 1, 1, 1], { pinch: 1, x: 12, s: .8 }) + '<path d="M-8 106H108" stroke="#c4c8d6" stroke-width="6" stroke-linecap="round"/><path d="M-8 106H26" stroke="#0064d6" stroke-width="6" stroke-linecap="round"/><circle cx="28" cy="106" r="7" fill="#fff" stroke="#0064d6" stroke-width="5"/>') },
    { name: 'Xoè tay, vuốt ngang', text: 'Vuốt sang trái để đi tiếp, sang phải để quay lại.', svg: svg(pose([1, 1, 1, 1], { x: 12 }) + arr(2, 22, -14, 22) + arr(8, 34, -14, 34)) },
    { name: 'Hai tay cùng chụm', text: 'Kéo hai tay ra xa để phóng to, lại gần để thu nhỏ, đưa cả hai tay để di chuyển.', svg: svg(pose([1, 1, 1, 1], { pinch: 1, s: .56, x: 60 }) + pose([1, 1, 1, 1], { pinch: 1, s: .56, x: -16, flip: 1 }) + arr(42, 18, 20, 18) + arr(58, 18, 80, 18)) },
    { name: 'Giơ 1 đến 9 ngón', text: 'Giữ yên 1 giây để mở khu vực có số tương ứng, hoặc chọn đáp án.', svg: svg(pose([1, 1, 1, 0], { thumb: 'in' })) },
    { name: 'Giơ 10 ngón', text: 'Mở hoặc đóng Hành trình.', svg: svg(pose([1, 1, 1, 1], { s: .62, x: 54 }) + pose([1, 1, 1, 1], { s: .62, x: -16, flip: 1 })) },
    { name: 'Nắm tay', text: 'Giữ 1 giây: về góc nhìn đầu. Trong Hành trình: dừng hoặc đi tiếp.', svg: svg(pose([0, 0, 0, 0], { thumb: 'in' })) }
  ];
  const countSvg = n => svg(n > 5 ? pose([1, 1, 1, 1], { s: .62, x: 54 }) + pose(n === 10 ? [1, 1, 1, 1] : [1, 0, 0, 0], { s: .62, x: -16, flip: 1, thumb: n === 10 ? 'out' : 'in' }) : pose([1, n > 1, n > 2, n > 3], { thumb: n === 5 ? 'out' : 'in' }));
  return { start, stop, feed, poses, countSvg, bind: a => { api = a; }, get on() { return running; }, get walking() { return walking; }, set walking(v) { walking = v; } };
})();
