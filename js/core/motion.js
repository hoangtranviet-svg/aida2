// Hiệu ứng chuyển động nhẹ: các phần hiện dần khi mở trang, số đếm lên, thanh tiến độ chạy,
// trang giới thiệu hiện dần khi cuộn. Tắt hết nếu máy đặt "giảm chuyển động".
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const ease = t => 1 - Math.pow(1 - t, 3);

function countUp(node) {
  const tn = [...node.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.textContent));
  if (!tn) return;
  const m = tn.textContent.match(/^(\s*)(\d{1,3}(?:[.\s]\d{3})*|\d+)(?:,(\d+))?(.*)$/s);
  if (!m) return;
  const [, pre, intPart, dec = '', rest] = m;
  const target = parseFloat(intPart.replace(/[.\s]/g, '') + (dec ? '.' + dec : ''));
  if (!isFinite(target) || target === 0) return;
  const nd = dec.length, sep = /[.\s]/.exec(intPart)?.[0];
  const fmt = v => {
    let s = v.toFixed(nd).split('.');
    if (sep) s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    return pre + s[0] + (nd ? ',' + s[1] : '') + rest;
  };
  const t0 = performance.now(), dur = 800;
  const step = now => { const k = Math.min(1, (now - t0) / dur); tn.textContent = fmt(target * ease(k)); if (k < 1) requestAnimationFrame(step); };
  tn.textContent = fmt(0); requestAnimationFrame(step);
}

function bars(el) {
  el.querySelectorAll('.prog i').forEach(b => {
    const w = b.style.width; if (!w || w === '0%') return;
    b.style.transition = 'none'; b.style.width = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => { b.style.transition = 'width .9s cubic-bezier(.2,.7,.2,1)'; b.style.width = w; }));
  });
}

// Gọi sau khi một trang được vẽ lần đầu (không gọi khi dữ liệu cập nhật để khỏi nhấp nháy)
export function enter(el) {
  if (reduce.matches || !el) return;
  const sel = ':scope > *, :scope > .grid > *, :scope > .grid > .stack > *, :scope > .grid > div > .card, .kpis > .kpi';
  const items = [...new Set(el.querySelectorAll(sel))].filter(n => n.offsetParent !== null && !n.classList.contains('kpis') && !n.classList.contains('grid') && !n.classList.contains('stack'));
  items.forEach((n, i) => { n.style.setProperty('--d', Math.min(i, 9) * 60 + 'ms'); n.classList.add('rv'); });
  setTimeout(() => items.forEach(n => n.classList.remove('rv')), 1500);
  const crumb = document.querySelector('.top .crumb');
  if (crumb) { crumb.classList.remove('rv-t'); void crumb.offsetWidth; crumb.classList.add('rv-t'); }
  el.querySelectorAll('.kpi .v, .ring b, .hero .proof b').forEach(countUp);
  bars(el);
}

// Trang giới thiệu: các khối hiện dần khi cuộn tới
export function reveal(root, selector) {
  if (reduce.matches || !('IntersectionObserver' in window)) return () => {};
  const nodes = [...root.querySelectorAll(selector)];
  nodes.forEach(n => n.classList.add('rv-s'));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sib = [...e.target.parentElement.children].filter(x => x.classList.contains('rv-s'));
    e.target.style.setProperty('--d', Math.min(sib.indexOf(e.target), 8) * 70 + 'ms');
    e.target.classList.add('rv-in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  nodes.forEach(n => io.observe(n));
  return () => io.disconnect();
}
