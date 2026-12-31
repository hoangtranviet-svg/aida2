// Giao diện bài học: bảng nội dung, thanh bước, câu hỏi, nối với sân khấu 3D và điều khiển tay
{
  const $ = id => document.getElementById(id), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vals = {}, sels = {}; let i = 0, S = null, ready = false;
  STEPS.forEach(s => { vals[s.id] = Object.fromEntries((s.ctrl || []).map(c => [c.id, c.val])); });
  const quiz = { n: 0, pts: 0, pick: null, done: false };

  const dark = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 140; };
  const store = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch { return null; } };
  const show = c => { const v = +vals[STEPS[i].id][c.id]; if (c.id === 'phi') return v === 0 ? '0° (Xích đạo)' : `${Math.abs(v)}°${v > 0 ? 'B' : 'N'}`; if (c.id === 'lon') return Math.abs(v).toString().replace('.', ',') + '°T'; if (c.id === 'ex') return v + '%'; if (c.id === 'alt') { const m = MOUNTAINS[vals['dai-cao'].mt]; return Math.round(m.base + (m.top - m.base) * v / 100).toLocaleString('vi-VN') + ' m'; } if (c.id === 'go') return STEPS[i].items[Math.round(v)].name; return v; };

  function panel() {
    const s = STEPS[i], p = $('panel'); p.scrollTop = 0; document.body.classList.toggle('quiz', !!s.quiz);
    if (s.quiz) return quizView();
    p.innerHTML = `<h2>${esc(s.title)}</h2><p class="lead">${esc(s.lead)}</p>` + `<p class="try">${esc(s.try)}</p>` +
      (s.ctrl || []).map(c => c.type === 'range'
        ? `<div class="f"><label for="c-${c.id}"><span>${esc(c.label)}</span><output id="o-${c.id}"></output></label><input type="range" id="c-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}"></div>`
        : `<div class="f"><span>${esc(c.label)}</span><div class="seg">${c.opts.map(o => `<button data-seg="${c.id}" data-v="${o[0]}">${esc(o[1]).split(' ').map(w => `<span style="white-space:nowrap">${w}</span>`).join(' ')}</button>`).join('')}</div></div>`).join('') +
      `<div id="more"></div>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}<p class="src"><span id="src"></span></p>`;
    (s.ctrl || []).forEach(c => { if (c.type === 'range') $('c-' + c.id).addEventListener('input', e => { vals[s.id][c.id] = +e.target.value; S?.set(vals[s.id], c.id); sync(); }); });
    p.querySelectorAll('[data-seg]').forEach(b => b.addEventListener('click', () => { vals[s.id][b.dataset.seg] = b.dataset.v; if (b.dataset.seg === 'mt') { sels[s.id] = null; } S?.set(vals[s.id], b.dataset.seg); if (b.dataset.seg === 'mt' && S) S.set(vals[s.id], 'alt'); sync(); }));
    more(); sync();
  }

  function more() {
    const s = STEPS[i], m = $('more'); if (!m) return; let h = '';
    if (s.id === 'goc-nhap-xa') h += '<div class="nums" id="nums"></div>';
    if (s.id === 'dia-o') h += `<div class="bars"><h3>Lượng mưa trung bình năm (mm, khái quát)</h3>${s.items.map(x => `<div data-b="${x.id}">${esc(x.name)}<span style="--v:${x.mm / 1050}">${x.mm}</span></div>`).join('')}</div>`;
    const it = s.id === 'dai-cao' ? [...s.items].reverse() : s.items || [];
    h += `<div class="items">${it.map(x => `<button data-it="${x.id}" style="--c:${x.color}"><i class="${dark(x.color) ? 'w' : ''}">${s.items.indexOf(x) + 1}</i><span>${esc(x.name)}</span>${x.lat ? `<em>${esc(x.lat)}</em>` : ''}</button><div class="info" data-i="${x.id}" hidden>${esc(x.info)}${x.rain ? `<b>Mưa: ${esc(x.rain)}/năm</b>` : ''}${x.soil ? `<b>Đất: ${esc(x.soil.replace(/^Đất /, ''))}</b>` : ''}</div>`).join('')}</div>`;
    if (s.compare) h += `<table class="cmp"><thead><tr><th></th><th>Địa đới</th><th>Phi địa đới</th></tr></thead><tbody>${s.compare.map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>`;
    if (s.id === 'dia-o' || s.id === 'dai-cao') h = `<button class="tripgo" id="tgo">${Hand.countSvg(10)}<span><b>${s.id === 'dia-o' ? 'Đi từ biển vào đất liền' : 'Leo từ chân núi lên đỉnh'}</b>Giơ 10 ngón tay hoặc bấm vào đây</span></button>` + h;
    m.innerHTML = h; if ($('tgo')) $('tgo').onclick = () => Trip.open(); $('src').textContent = 'Nguồn: ' + (S?.src || s.src);
    m.querySelectorAll('[data-it]').forEach(b => b.addEventListener('click', () => choose(sels[s.id] === b.dataset.it ? null : b.dataset.it)));
  }

  function sync() {
    const s = STEPS[i]; if (s.quiz) return;
    (s.ctrl || []).forEach(c => { if (c.type === 'range') { const e = $('c-' + c.id), v = vals[s.id][c.id]; if (+e.value !== +v) e.value = v; e.style.setProperty('--p', (v - c.min) / (c.max - c.min) * 100 + '%'); const t = show(c); $('o-' + c.id).textContent = t; e.setAttribute('aria-valuetext', t); } });
    $('panel').querySelectorAll('[data-seg]').forEach(b => b.setAttribute('aria-pressed', String(vals[s.id][b.dataset.seg]) === b.dataset.v));
    $('panel').querySelectorAll('[data-it]').forEach(b => b.setAttribute('aria-pressed', b.dataset.it === sels[s.id]));
    $('panel').querySelectorAll('[data-i]').forEach(b => b.hidden = b.dataset.i !== sels[s.id]);
    $('panel').querySelectorAll('[data-b]').forEach(b => b.classList.toggle('on', b.dataset.b === sels[s.id]));
    if ($('nums')) { const v = vals[s.id], h = 90 - Math.abs(v.phi - v.day), k = h > 0 ? Math.sin(h * Math.PI / 180) : 0; $('nums').innerHTML = `<div><b>${h > 0 ? Stage.fmt(h) + '°' : '0°'}</b><span>Góc nhập xạ giữa trưa</span></div><div><b>${Math.round(k * 100)}%</b><span>Năng lượng trên cùng diện tích, so với tia vuông góc</span></div><div><b>${k > .02 ? Stage.fmt(1 / k) + ' lần' : 'Không có'}</b><span>${k > .02 ? 'Diện tích một chùm tia trải ra' : 'Mặt Trời dưới chân trời'}</span></div>`; }
  }

  function choose(id, from) { const s = STEPS[i]; if (s.quiz) return; sels[s.id] = id; Stage.select(id, from); sync(); if (!from) id ? Stage.focus(id) : Stage.reset(); if (id && !from) { const e = $('panel').querySelector(`[data-it="${id}"]`), p = $('panel'); if (e) { const a = e.getBoundingClientRect(), b = p.getBoundingClientRect(); if (a.top < b.top || a.bottom + 90 > b.bottom) p.scrollTop += a.top - b.top - b.height * .3; } } }

  function go(n) {
    if (Trip.on && !Trip.gate) Trip.close();
    i = Math.max(0, Math.min(STEPS.length - 1, n)); const s = STEPS[i]; store('buoc', s.id); try { history.replaceState(null, '', '#' + s.id); } catch {}
    $('parts').innerHTML = PARTS.map(p => `<button data-p="${p.id}" aria-current="${p.id === s.part}">${p.name}</button>`).join('');
    $('parts').querySelectorAll('button').forEach(b => b.onclick = () => go(STEPS.findIndex(x => x.part === +b.dataset.p)));
    $('steps').innerHTML = STEPS.map((x, k) => x.part === s.part ? `<button data-k="${k}" ${k === i ? 'aria-current="step"' : ''}>${esc(x.short)}</button>` : '').join('');
    $('steps').querySelectorAll('button').forEach(b => b.onclick = () => go(+b.dataset.k));
    const c = $('steps').querySelector('[aria-current]'), w = $('steps'); if (c) w.scrollLeft = c.offsetLeft - w.offsetLeft - w.clientWidth / 2 + c.clientWidth / 2;
    $('prev').disabled = i === 0; $('next').disabled = i === STEPS.length - 1; $('prev').style.opacity = i ? 1 : .35; $('next').style.opacity = i < STEPS.length - 1 ? 1 : .35;
    panel(); if (ready) { size(); S = Stage.show(s.id, vals[s.id]); S.changed = () => { more(); Stage.mount(); }; more(); if (!(s.id in sels)) sels[s.id] = S.first || null; Stage.select(sels[s.id]); size(); sync(); }
  }

  function quizView() {
    const p = $('panel'), q = QUIZ[quiz.n];
    if (quiz.done) { p.innerHTML = `<div class="q"><h2>${quiz.pts === QUIZ.length ? 'Xuất sắc, đúng tất cả!' : quiz.pts >= 6 ? 'Rất tốt!' : 'Cần xem lại vài phần'}</h2><div class="score">${quiz.pts}/${QUIZ.length}</div><p class="lead">${quiz.pts === QUIZ.length ? 'Các con đã nắm chắc cả hai quy luật.' : 'Hãy quay lại mô hình của những câu trả lời sai rồi thử lại.'}</p><div class="row"><button class="main" id="qAgain">Làm lại</button><button class="ghost" id="qBack">Về phần 1</button></div></div>`; $('qAgain').onclick = () => { Object.assign(quiz, { n: 0, pts: 0, pick: null, done: false }); quizView(); }; $('qBack').onclick = () => go(0); return; }
    p.innerHTML = `<div class="q"><p class="count">Câu ${quiz.n + 1} trong ${QUIZ.length}</p><h2>${esc(q.q)}</h2><div class="a">${q.a.map((a, k) => `<button data-a="${k}" class="${quiz.pick === null ? '' : k === q.ok ? 'ok' : k === quiz.pick ? 'no' : ''}">${'ABCD'[k]}. ${esc(a)}</button>`).join('')}</div>${quiz.pick === null ? '' : `<p class="lead"><b>${quiz.pick === q.ok ? 'Chính xác. ' : 'Chưa đúng. '}</b>${esc(q.why)}</p><div class="row"><button class="main" id="qNext">${quiz.n + 1 < QUIZ.length ? 'Câu tiếp theo' : 'Xem kết quả'}</button><button class="ghost" id="qSee">Xem lại mô hình</button></div>`}</div>`;
    p.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (quiz.pick !== null) return; quiz.pick = +b.dataset.a; if (quiz.pick === q.ok) quiz.pts++; quizView(); });
    if ($('qNext')) { $('qNext').onclick = () => { quiz.pick = null; if (++quiz.n >= QUIZ.length) { quiz.done = true; ghiLai('activity_done', { kind: 'diadoi', ok: quiz.pts, of: QUIZ.length }); } quizView(); }; $('qSee').onclick = () => go(STEPS.findIndex(s => s.id === q.step)); }
  }

  function size() { const b = $('stage'), w = b.clientWidth, h = b.clientHeight, sm = innerWidth < 821; if (Trip.on && !Trip.gate) return Stage.layout({ x: 0, y: 0, w, h }); Stage.layout({ x: 8, y: sm ? 8 : 18, w: w - 16 - (!sm && w > 760 && !$('cam').hidden ? 244 : 0), h: h - (sm ? 62 : 86) }); }
  $('prev').onclick = () => go(i - 1); $('next').onclick = () => go(i + 1); $('resetBtn').onclick = () => Stage.reset(); const mid = k => { const b = $('stage').getBoundingClientRect(); Stage.zoom(k, b.left + b.width / 2, b.top + b.height / 2); }; $('zIn').onclick = () => mid(1.5); $('zOut').onclick = () => mid(1 / 1.5);
  const modes = () => { $('modeSeg').hidden = !Stage.canPan; $('mPan').setAttribute('aria-pressed', Stage.mode === 'pan'); $('mRot').setAttribute('aria-pressed', Stage.mode === 'rotate'); $('gl').style.cursor = Stage.mode === 'pan' ? 'move' : ''; }; $('mPan').onclick = () => { Stage.setMode('pan'); modes(); }; $('mRot').onclick = () => { Stage.setMode('rotate'); modes(); };
  Stage.onView = z => { $('resetBtn').classList.toggle('hot', z > 1.05); modes(); };
  $('fullBtn').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => { $('fullBtn').hidden = true; }); }; if (!document.documentElement.requestFullscreen) $('fullBtn').hidden = true;
  addEventListener('keydown', e => { if (e.target.matches('input')) return; if (e.key === 'Escape' && !$('help').hidden) { $('help').hidden = true; return; } if (!$('help').hidden) return; if (Trip.on) { if (e.key === 'Escape') Trip.close(); else if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); Trip.toggle(); } else if (e.key === 'ArrowRight') Trip.next(); else if (e.key === 'ArrowLeft') Trip.prev(); else if (e.key >= '1' && e.key <= '9') Trip.count(+e.key); return; } const wasd = { w: [0, 60], s: [0, -60], a: [60, 0], d: [-60, 0] }[e.key.toLowerCase()]; if (wasd) return Stage.pan(...wasd); if (e.key === '+' || e.key === '=') return $('zIn').click(); if (e.key === '-') return $('zOut').click(); if (e.key >= '1' && e.key <= '9') return byCount(+e.key); if (e.key === '0') return Trip.open(); if (e.key === 'ArrowRight' || e.key === 'PageDown') go(i + 1); if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(i - 1); });
  addEventListener('hashchange', () => { const n = STEPS.findIndex(s => '#' + s.id === location.hash); if (n >= 0 && n !== i) go(n); });

  // ---------- điều khiển tay ----------
  const help = $('help'), msg = t => { $('helpMsg').hidden = !t; $('helpMsg').textContent = t || ''; };
  $('poses').innerHTML = Hand.poses.map(p => `<li>${p.svg}<b>${p.name}</b>${p.text}</li>`).join('');
  $('handBtn').onclick = () => { if (Hand.on) { help.hidden = false; $('camOn').textContent = 'Bắt đầu'; return; } help.hidden = false; $('camOn').focus(); };
  $('helpX').onclick = () => { help.hidden = true; };
  $('camOn').onclick = async () => {
    if (Hand.on) { help.hidden = true; return; } const b = $('camOn'); b.disabled = true; msg('');
    try { await Hand.start({ video: $('vid'), canvas: $('skel'), status: t => { msg(t); $('camMsg').textContent = t; } }); store('cam', ''); $('cam').hidden = false; size(); msg('Camera đã bật. Thử giơ ngón trỏ, đưa vòng tròn đến nút Bắt đầu và giữ yên.'); b.textContent = 'Bắt đầu'; $('handBtn').textContent = 'Xem cử chỉ'; }
    catch (e) { const n = e?.name; if (n === 'NotAllowedError') store('cam', '1'); msg(n === 'NotAllowedError' ? 'Chưa dùng được camera. Nếu đang ở trong ứng dụng điện thoại, hãy mở liên kết này bằng Chrome trên máy tính rồi cho phép camera. Trong lúc đó vẫn điều khiển được bằng chuột hoặc cảm ứng.' : n === 'NotFoundError' ? 'Không tìm thấy camera trên máy này. Hãy cắm webcam rồi thử lại.' : n === 'NotReadableError' ? 'Camera đang được ứng dụng khác sử dụng. Hãy đóng Zoom, Meet hoặc Teams rồi thử lại.' : 'Không tải được bộ nhận diện bàn tay. Hãy kiểm tra mạng rồi thử lại. (' + (e?.message || e) + ')'); }
    b.disabled = false;
  };
  $('camOff').onclick = () => { Hand.stop(); $('cam').hidden = true; size(); $('handBtn').textContent = 'Điều khiển bằng tay'; $('camOn').textContent = 'Bật camera'; };
  const byCount = n => { // giơ ngón tay: 1-9 chọn khu vực hoặc đáp án, 10 mở hành trình
    if (!help.hidden || !ready) return; if (n === 10 || Trip.on) return Trip.count(n); const s = STEPS[i];
    if (s.quiz) { const b = quiz.done ? null : quiz.pick === null ? $('panel').querySelector(`[data-a="${n - 1}"]`) : n === 5 ? $('qNext') : null; b?.click(); return; }
    const x = (s.items || [])[n - 1]; if (x) choose(x.id);
  };
  Hand.bind({ cursor: $('cur'), next: () => help.hidden && (Trip.on ? Trip.next() : go(i + 1)), prev: () => help.hidden && (Trip.on ? Trip.prev() : go(i - 1)), rotate: Stage.move, pan: Stage.pan, zoom: Stage.zoom, pick: Stage.pick, reset: () => Trip.on ? Trip.fist() : Stage.reset(), say: t => { $('camMsg').textContent = t; }, count: byCount, walk: Trip.walk, inTrip: () => Trip.on, showCount: (n, k) => { const e = $('cnt'); e.hidden = !n; if (n) { $('cntN').textContent = n; e.style.setProperty('--k', k); } } });
  Trip.init({ go: id => go(STEPS.findIndex(s => s.id === id)), step: () => STEPS[i].id, vals: id => vals[id], size, needCam: () => { help.hidden = false; msg('Chế độ Đi bộ trong lớp cần camera. Hãy bật camera, sau đó chọn lại.'); }, mark: (id, z) => { sels[id] = z; },
    leave: (id, v) => { if (v === null) return; if (id === 'dia-o') vals[id].lon = Math.round(Math.max(-124, Math.min(-75, v)) * 2) / 2; else { const m = MOUNTAINS[vals[id].mt]; vals[id].alt = Math.round((v - m.base) / (m.top - m.base) * 200) / 2; } S.set(vals[id]); Stage.select(sels[id], true); size(); sync(); } });
  $('tripBtn').onclick = () => Trip.open();

  // ---------- khởi động ----------
  const h0 = location.hash.slice(1) || store('buoc'), k0 = STEPS.findIndex(s => s.id === h0); go(k0 < 0 ? 0 : k0);
  (async () => {
    try {
      Stage.init($('gl'), $('labels')); await Stage.load(p => { $('waitBar').value = p; }); $('waitMsg').textContent = 'Đang dựng mô hình 3D'; await new Promise(r => setTimeout(r, 30));
      Stage.onPick = (id, from) => choose(id, from); ready = true; go(i); $('wait').hidden = true; new ResizeObserver(size).observe($('stage'));
      if (store('cam') === '1') { store('cam', ''); help.hidden = false; msg('Đã tải lại trang sau khi cấp quyền. Bấm “Bật camera” thêm một lần nữa.'); }
    } catch (e) { console.error(e); $('waitBar').hidden = true; $('waitMsg').textContent = window.THREE ? 'Không dựng được mô hình 3D trên thiết bị này. Hãy bật WebGL hoặc mở bằng Chrome trên máy tính.' : 'Không tải được thư viện 3D. Hãy kiểm tra mạng rồi mở lại trang.'; }
  })();
}
