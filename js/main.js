// AIDA 2.0 – khởi động, định tuyến, khung giao diện theo vai trò
import * as D from './core/data.js?v=20261225l';
import { $, $$, esc, toast, initTips, getSample, store, initials } from './core/util.js?v=20261225l';
import { ic, LOGO } from './core/icons.js?v=20261225l';
import { MOD, loadBank } from './core/qbank.js?v=20261225l';
import { enter } from './core/motion.js?v=20261225l';
import { access, routeAllowed, leftText, lastDay } from './core/access.js?v=20261225l';

// ---------- menu theo vai trò ----------
const NAV = {
  gv: [
    ['Lớp học', [['gv-tong-quan', 'Tổng quan', 'home'], ['gv-lop', 'Lớp & học sinh', 'users'], ['gv-mo-dun', 'Module & lịch mở', 'unlock'], ['gv-bang-tin', 'Bảng tin', 'megaphone']]],
    ['Dạy học', [['gv-bai-giang', 'Bài giảng', 'slides'], ['gv-ngan-hang', 'Ngân hàng câu hỏi', 'bank'], ['gv-tao-de', 'Tạo đề tự động', 'wand']]],
    ['Ôn thi', [['on-thi-hsg', 'Ôn thi học sinh giỏi', 'flame'], ['on-thi-vao-10', 'Ôn thi 9 vào 10', 'book'], ['on-thi-thpt', 'Ôn thi tốt nghiệp THPT', 'grade']]],
    ['Đánh giá', [['gv-kiem-tra', 'Kiểm tra & chấm', 'grade'], ['phong-thi', 'Phòng thi mô phỏng', 'clock'], ['gv-theo-doi-hsg', 'Theo dõi đội tuyển HSG', 'users'], ['gv-phan-tich', 'Phân tích bài kiểm tra', 'chart'], ['gv-thoi-quen', 'Thói quen & lỗi sai', 'pulse'], ['gv-nhan-xet', 'Nhận xét học sinh', 'comment'], ['gv-bao-cao', 'Báo cáo & xuất điểm', 'download']]],
  ],
  hs: [
    ['Học tập', [['hs-tien-trinh', 'Tiến trình của em', 'target'], ['hs-viec-can-lam', 'Việc cần làm', 'todo'], ['hs-lo-trinh', 'Lộ trình module', 'route'], ['hs-bai-giang', 'Bài giảng', 'slides']]],
    ['Ôn thi', [['on-thi-hsg', 'Ôn thi học sinh giỏi', 'flame'], ['on-thi-vao-10', 'Ôn thi 9 vào 10', 'book'], ['on-thi-thpt', 'Ôn thi tốt nghiệp THPT', 'grade']]],
    ['Đánh giá', [['hs-kiem-tra', 'Kiểm tra', 'test'], ['phong-thi', 'Phòng thi mô phỏng', 'clock'], ['hs-ket-qua', 'Kết quả & nhận xét', 'chart'], ['hs-goi-y', 'Gợi ý cách học', 'spark']]],
    ['Lớp', [['hs-bang-tin', 'Bảng tin', 'megaphone']]],
  ],
};
// phiên bản (từ index.html) để trình duyệt tải lại màn hình mới sau mỗi lần cập nhật
const VQ = (v => v ? '?v=' + v : '')(new URL(import.meta.url).searchParams.get('v'));
// Báo khi web đã có bản mới (tab mở lâu sẽ giữ mã cũ trong bộ nhớ → có thể lỗi khi dùng tính năng mới)
const VER = new URL(import.meta.url).searchParams.get('v');
const chkVer = async () => { if (!VER || document.getElementById('updBar')) return; try { const t = await (await fetch('index.html?ts=' + Date.now(), { cache: 'no-store' })).text(); const m = t.match(/main\.js\?v=([0-9a-z]+)/); if (m && m[1] !== VER) { document.body.insertAdjacentHTML('beforeend', '<div id="updBar" class="upd-bar" role="status"><span>AIDA vừa có bản cập nhật mới.</span><button class="btn sm pri" type="button" id="updGo">Tải lại trang</button></div>'); document.getElementById('updGo').onclick = () => location.reload(); } } catch (e) { /* mất mạng: bỏ qua */ } };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') chkVer(); }); setInterval(chkVer, 10 * 6e4);
const VIEWS = {
  'gioi-thieu': () => import('./views/landing.js' + VQ), 'dang-nhap': () => import('./views/landing.js' + VQ), 'dang-ki': () => import('./views/landing.js' + VQ), 'bat-dau': () => import('./views/auth.js' + VQ), 'cho-duyet': () => import('./views/auth.js' + VQ), 'quan-tri': () => import('./views/admin.js' + VQ), 'gia-han': () => import('./views/renew.js' + VQ), 'on-thi-vao-10': () => import('./views/on-thi-vao10.js' + VQ), 'on-thi-thpt': () => import('./views/on-thi-thpt.js' + VQ), 'quan-tri-gv': () => import('./views/admin-gv.js' + VQ),
  'gv-tong-quan': () => import('./views/gv-overview.js' + VQ), 'gv-lop': () => import('./views/gv-class.js' + VQ), 'gv-mo-dun': () => import('./views/gv-modules.js' + VQ), 'gv-bang-tin': () => import('./views/board.js' + VQ),
  'gv-bai-giang': () => import('./views/slides.js' + VQ), 'gv-ngan-hang': () => import('./views/gv-bank.js' + VQ), 'gv-tao-de': () => import('./views/gv-testgen.js' + VQ),
  'gv-kiem-tra': () => import('./views/gv-tests.js' + VQ), 'gv-phan-tich': () => import('./views/gv-analysis.js' + VQ), 'gv-thoi-quen': () => import('./views/gv-habits.js' + VQ), 'gv-nhan-xet': () => import('./views/gv-comments.js' + VQ), 'gv-bao-cao': () => import('./views/gv-reports.js' + VQ),
  'hs-tien-trinh': () => import('./views/hs-progress.js' + VQ), 'hs-viec-can-lam': () => import('./views/hs-todo.js' + VQ), 'hs-lo-trinh': () => import('./views/hs-path.js' + VQ), 'hs-bai-giang': () => import('./views/slides.js' + VQ),
  'hs-kiem-tra': () => import('./views/hs-tests.js' + VQ), 'hs-ket-qua': () => import('./views/hs-results.js' + VQ), 'hs-goi-y': () => import('./views/hs-advice.js' + VQ), 'hs-bang-tin': () => import('./views/board.js' + VQ),
  'hs-hoc': () => import('./views/hs-study.js' + VQ), 'hs-lam-bai': () => import('./views/hs-exam.js' + VQ), 'cai-dat': () => import('./views/settings.js' + VQ), 'on-thi-hsg': () => import('./views/hsg.js' + VQ), 'gv-theo-doi-hsg': () => import('./views/gv-hsg-track.js' + VQ), 'phong-thi': () => import('./views/phong-thi.js' + VQ), 'gv-b18': () => import('./views/gv-b18.js' + VQ),
};
const PUBLIC = ['gioi-thieu', 'dang-nhap', 'dang-ki'];
const FOCUS = ['hs-hoc', 'hs-lam-bai'];

const root = $('#root');
let cur = { route: null, params: {}, view: null, el: null, cleanup: null };
let goPending = false;
export const ctx = {
  go(route, params = {}) { cur.params = params; goPending = true; if (location.hash.slice(1) === route) { goPending = false; render(); } else location.hash = route; },
  get params() { return cur.params; },
  refresh() { renderView(); },
  badges() { paintBadges(); },
  navTitle(r) { for (const k of Object.keys(NAV)) for (const [, items] of NAV[k]) { const it = items.find(i => i[0] === r); if (it) return it[1]; } return ''; },
};

// ---------- giao diện sáng/tối ----------
function applyTheme(t) { if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; else if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = 'light'; }
applyTheme(store.get('aida2-theme'));

// ---------- định tuyến ----------
addEventListener('hashchange', () => { if (!goPending) cur.params = {}; goPending = false; render(); });
function homeOf(u) { return u.role === 'gv' ? 'gv-tong-quan' : 'hs-tien-trinh'; }

async function render() {
  let route = location.hash.slice(1) || '';
  const u = D.me();
  if (!route) route = u ? homeOf(u) : 'gioi-thieu';
  // địa chỉ cũ của mục Học liệu: nội dung đã chuyển vào Ôn thi HSG (lớp 11: số liệu, atlas, mô phỏng; lớp 9 và 12: luyện biểu đồ)
  if (route === 'hoc-lieu-11') { route = 'on-thi-hsg'; const g0 = D.cls()?.grade; cur.params = g0 === 9 || g0 === 12 ? { g: g0, m: 'bd' } : { g: 11, m: 'lab' }; }
  if (!VIEWS[route]) route = u ? homeOf(u) : 'gioi-thieu';
  if (!u && !PUBLIC.includes(route)) route = 'dang-nhap';
  if (u && (route === 'dang-nhap' || route === 'dang-ki')) route = homeOf(u);
  if (u && route.startsWith('gv-') && u.role !== 'gv') route = homeOf(u);
  if (u && route.startsWith('hs-') && u.role !== 'hs') route = homeOf(u);
  if (u && (route === 'quan-tri' || route === 'quan-tri-gv') && !u.isAdmin) route = homeOf(u);
  if (u && route === 'cho-duyet') route = homeOf(u);
  // thời hạn tài khoản: hết hạn chỉ vào được trang Gia hạn; đang dùng thử thì mục ngoài phạm vi chuyển sang trang Gia hạn
  if (u && !PUBLIC.includes(route)) { const a = access(u); if (!routeAllowed(u, route, a)) { if (a.ok && route !== 'gia-han') cur.params = { locked: route }; route = 'gia-han'; } }
  if (u && !D.cls() && !PUBLIC.includes(route) && !['cai-dat', 'gia-han', 'quan-tri', 'quan-tri-gv'].includes(route)) route = 'bat-dau';
  if (route !== (location.hash.slice(1) || '')) history.replaceState(null, '', '#' + route);
  cur.cleanup?.(); cur.cleanup = null;
  cur.route = route;
  if (u) { const p = loadBank(D.cls()?.grade); if (p) await p; }
  const mod = await VIEWS[route](); cur.view = mod.default || mod[route] || mod;
  if (cur.view.pick) cur.view = cur.view.pick(route);
  if (!u || cur.view.bare) { root.innerHTML = '<div id="page"></div>'; cur.el = $('#page'); }
  else { paintShell(u); cur.el = $('#page'); }
  renderView(true);
  // link mời vào lớp (?ma=MÃLỚP): HS đã đăng nhập thì hỏi vào lớp; GV bỏ qua
  const inv = new URLSearchParams(location.search).get('ma');
  if (inv && u) import('./views/join-ui.js' + VQ).then(J => { if (u.role === 'hs' && D.cls()) J.joinPrompt(inv.toUpperCase(), () => render()); else if (u.role !== 'hs') J.clearUrlCode(); });
}
async function renderView(first = false) {
  const v = cur.view; if (!v || !cur.el) return;
  if (!first) { const p = loadBank(D.cls()?.grade); if (p) await p; cur.cleanup?.(); cur.cleanup = null; }
  const top = $('.top .crumb h1'); if (top && v.title) top.textContent = typeof v.title === 'function' ? v.title(cur.params) : v.title;
  try { const r = await v.render(cur.el, ctx, cur.params); if (typeof r === 'function') cur.cleanup = r; }
  catch (e) { console.error(e); cur.el.innerHTML = `<div class="empty">${ic('alert')}<b>Không mở được trang này</b><span>${esc(e.message)}</span></div>`; }
  if (first) { scrollTo(0, 0); if (!v.bare) enter(cur.el); }
  paintBadges();
}

// ---------- khung ----------
function paintShell(u) {
  const c = D.cls(); const nav = NAV[u.role]; const focus = FOCUS.includes(cur.route); const acc = access(u);
  const title = cur.view?.title ? (typeof cur.view.title === 'function' ? cur.view.title(cur.params) : cur.view.title) : '';
  const group = nav.find(([, items]) => items.some(i => i[0] === cur.route))?.[0] || '';
  root.innerHTML = `<div class="app ${focus ? 'focus' : ''}">
    <aside class="side" aria-label="Menu chính">
      <div class="side-head"><a class="logo" href="#${homeOf(u)}">${LOGO}<span><b>AIDA 2.0</b><small>ĐỊA LÍ · LỚP HỌC SỐ</small></span></a></div>
      ${c ? `<button class="cls-card" data-act="classes" type="button"><div style="min-width:0"><div class="k">Mã lớp · ${esc(c.code)}</div><b>${esc(c.name)}</b></div><span class="chev">${ic('chevD')}</span></button>` : ''}
      <nav class="nav">${nav.map(([g, items]) => { const h = items.filter(([r]) => !(u.role === 'hs' && (!c?.open && ((r === 'on-thi-vao-10' && c?.grade !== 9) || (r === 'on-thi-thpt' && c?.grade !== 12) || (r === 'on-thi-hsg' && ![9, 10, 11, 12].includes(c?.grade)) || (r === 'phong-thi' && ![9, 10, 11, 12].includes(c?.grade)))))).map(([r, t, i]) => routeAllowed(u, r, acc) ? `<a href="#${r}" class="${cur.route === r ? 'on' : ''}" data-r="${r}">${ic(i)}<span>${t}</span><span class="badge" data-badge="${r}" hidden></span></a>` : `<a href="#gia-han" class="locked" data-lock="${r}" data-tip="Có trong bản đầy đủ">${ic(i)}<span>${t}</span>${ic('lock')}</a>`).join(''); return h ? `<div class="nav-g">${g}</div>` + h : ''; }).join('')}
        ${u.isAdmin ? `<div class="nav-g">Quản trị</div><a href="#quan-tri" class="${cur.route === 'quan-tri' ? 'on' : ''}" data-r="quan-tri">${ic('shield')}<span>Tài khoản & thanh toán</span><span class="badge" data-badge="quan-tri" hidden></span></a><a href="#quan-tri-gv" class="${cur.route === 'quan-tri-gv' ? 'on' : ''}" data-r="quan-tri-gv">${ic('users')}<span>Giáo viên & hoạt động</span></a>` : ''}
        <div class="nav-g">Tài khoản</div>${acc.state === 'free' ? '' : `<a href="#gia-han" class="${cur.route === 'gia-han' ? 'on' : ''}" data-r="gia-han">${ic('key')}<span>Gia hạn tài khoản</span></a>`}<a href="#cai-dat" class="${cur.route === 'cai-dat' ? 'on' : ''}">${ic('settings')}<span>Cài đặt & dữ liệu</span></a></nav>
      <div class="side-foot"><span class="av ${u.role === 'gv' ? 'gv' : ''}">${esc(initials(u.name))}</span><div class="who"><b>${esc(u.name)}</b><span>${u.role === 'gv' ? 'Giáo viên' : 'Học sinh'}</span></div>
        <button class="icon-btn" data-act="theme" aria-label="Đổi giao diện sáng/tối" data-tip="Giao diện sáng / tối">${ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
        <button class="icon-btn" data-act="logout" aria-label="Đăng xuất" data-tip="Đăng xuất">${ic('logout')}</button></div>
    </aside>
    <div class="scrim" data-act="close-nav"></div>
    <div class="main">
      <header class="top"><button class="icon-btn menu-btn" data-act="menu" aria-label="Mở menu">${ic('menu')}</button>
        <div class="crumb"><small>${esc(group || (c ? c.name : ''))}</small><h1>${esc(title)}</h1></div>
        ${(u.role === 'gv' || c?.open) && !(cur.route || '').startsWith('on-thi') ? `<div class="grade-sw" role="group" aria-label="Chuyển khối lớp">${[9, 10, 11, 12].map(g => `<button type="button" data-act="grade" data-g="${g}" class="${(c?.grade || 10) === g && c ? 'on' : ''}" aria-pressed="${(c?.grade || 10) === g && !!c}" data-tip="${g === 10 ? 'Địa lí đại cương' : g === 11 ? 'Địa lí KT-XH thế giới' : 'Địa lí Việt Nam'}">Khối ${g}</button>`).join('')}</div>` : ''}
        ${D.MODE === 'demo' ? `<span class="demo-chip" data-tip="Dữ liệu lưu trong trình duyệt này. Khi nối máy chủ, dữ liệu dùng chung cho cả lớp.">${ic('info')}<span>Bản chạy thử</span></span>` : ''}
        <button class="icon-btn" data-act="board" aria-label="Bảng tin">${ic('bell')}<span class="dot" data-badge="bell" hidden></span></button>
      </header>
      ${accBar(u, acc)}
      <main id="page" class="page"></main>
    </div></div>`;
  const app = $('.app');
  { const nv = $('.nav'), on = $('.nav a.on'); if (nv && on) { const d = on.offsetTop - nv.offsetTop; if (d + on.offsetHeight + 24 > nv.clientHeight) nv.scrollTop = d - nv.clientHeight / 2; } } // mục đang mở luôn nhìn thấy trong menu
  app.addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    const lk = e.target.closest('[data-lock]'); if (lk) { e.preventDefault(); app.classList.remove('nav-open'); ctx.go('gia-han', { locked: lk.dataset.lock }); return; }
    if (!a) { const ln = e.target.closest('.nav a, .logo'); if (ln) { app.classList.remove('nav-open'); if (ln.getAttribute('href') === '#' + cur.route) { e.preventDefault(); cur.params = {}; render(); } } return; }
    const k = a.dataset.act;
    if (k === 'menu') app.classList.add('nav-open');
    if (k === 'close-nav') app.classList.remove('nav-open');
    if (k === 'logout') { D.logout(); location.hash = 'dang-nhap'; }
    if (k === 'theme') { const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); const t = dark ? 'light' : 'dark'; store.set('aida2-theme', t); applyTheme(t); a.innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); }
    if (k === 'board') ctx.go(u.role === 'gv' ? 'gv-bang-tin' : 'hs-bang-tin');
    if (k === 'classes') classPicker(u);
    if (k === 'grade') gradeSwitch(u, +a.dataset.g);
  });
  const topEl = $('.top'); const onScroll = () => topEl.classList.toggle('scrolled', scrollY > 4); addEventListener('scroll', onScroll, { passive: true });
}

// Dải nhắc thời hạn: đang dùng thử, sắp hết hạn
function accBar(u, a) {
  if (cur.route === 'gia-han') return '';
  if (a.state === 'trial') return `<div class="acc-bar">${ic('clock')}<span><b>Đang dùng thử</b> · còn ${leftText(a.left)}. ${u.role === 'gv' ? 'Bản dùng thử mở các phần cơ bản và lớp mẫu.' : D.cls()?.open ? 'Em xem được toàn bộ nội dung của cả bốn khối 9, 10, 11, 12.' : 'Em xem được toàn bộ nội dung khối của mình.'}</span><a class="btn sm" href="#gia-han">Đăng kí ngay ${ic('arrowR')}</a></div>`;
  if (a.state === 'active' && a.soon) return `<div class="acc-bar">${ic('clock')}<span><b>Tài khoản sắp hết hạn</b> · dùng được đến hết ngày ${lastDay(a.until)} (còn ${leftText(a.left)}).</span><a class="btn sm" href="#gia-han">Gia hạn ${ic('arrowR')}</a></div>`;
  return '';
}

// Chuyển khối 10 / 11 / 12: mở lớp thuộc khối đó (chọn nếu có nhiều lớp, gợi ý tạo lớp nếu chưa có)
async function gradeSwitch(u, g) {
  const cur0 = D.cls(); if (cur0 && (cur0.grade || 10) === g) return;
  const list = D.myClasses().filter(c => (c.grade || 10) === g && !(c.open || c.sample));
  // lớp trải nghiệm, lớp mẫu: đổi khối ngay trong lớp đang mở, mọi bài đều mở sẵn
  if (cur0?.open || (cur0?.sample && !list.length)) { D.setViewGrade(g); cur.params = {}; if (location.hash === '#hs-hoc') { location.hash = 'hs-lo-trinh'; return; } await render(); toast(`Đang xem khối ${g}`, 'check'); return; }
  if (list.length === 1) { await D.switchClass(list[0].id); render(); const { toast } = await import('./core/util.js?v=20261225l'); toast(`Đã chuyển sang khối ${g} · ${list[0].name}`, 'check'); return; }
  if (list.length > 1) { classPicker(u, g); return; }
  const { modal } = await import('./core/util.js?v=20261225l');
  const m = modal({ title: `Khối ${g}`, body: `<p class="muted" style="margin:0">Thầy/cô chưa có lớp nào thuộc <b>khối ${g}</b>. Tạo một lớp khối ${g} để dùng các module, bài giảng và bài kiểm tra của khối này.</p>`,
    foot: `<button class="btn" data-x>Để sau</button><button class="btn pri" data-new>${ic('plus')} Tạo lớp khối ${g}</button>` });
  m.el.querySelector('[data-x]').onclick = () => m.close();
  m.el.querySelector('[data-new]').onclick = () => { m.close(); ctx.go('bat-dau', { add: true, grade: g }); };
}

async function classPicker(u, g) {
  const { modal } = await import('./core/util.js?v=20261225l');
  const list = D.myClasses().filter(c => !g || (c.grade || 10) === g);
  const m = modal({ title: g ? `Chọn lớp khối ${g}` : 'Lớp của bạn', body: `<div class="list">${list.map(c => `<button class="li" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left" data-cid="${c.id}"><span class="ic">${ic('users')}</span><span class="t"><b>${esc(c.name)}</b><span>Khối ${c.grade || 10} · Mã lớp ${esc(c.code)} · ${c.members.length} học sinh</span></span>${D.cls()?.id === c.id ? '<span class="pill p-good">Đang mở</span>' : ''}</button>`).join('')}</div>`,
    foot: u.role === 'gv' ? `<button class="btn pri" data-new>${ic('plus')} Tạo lớp mới</button>` : `<button class="btn pri" data-join>${ic('key')} Vào lớp bằng mã</button>` });
  m.el.querySelectorAll('[data-cid]').forEach(b => (b.onclick = async () => { await D.switchClass(b.dataset.cid); m.close(); render(); }));
  m.el.querySelector('[data-new],[data-join]')?.addEventListener('click', () => { m.close(); ctx.go('bat-dau', { add: true }); });
}

// ---------- huy hiệu số trên menu ----------
async function paintBadges() {
  const u = D.me(); const c = D.cls(); if (!u) return;
  if (u.isAdmin) $$('[data-badge="quan-tri"]').forEach(b => { const n = D.payments().filter(p => p.status === 'pending').length; b.hidden = !n; b.textContent = n; });
  if (!c) return;
  const set = (k, n) => $$(`[data-badge="${k}"]`).forEach(b => { b.hidden = !n; b.textContent = n > 99 ? '99+' : n; });
  const read = c.read?.[u.uid] || 0; const unread = c.posts.filter(p => p.ts > read && p.by !== u.uid).length;
  set('bell', unread); set(u.role === 'gv' ? 'gv-bang-tin' : 'hs-bang-tin', unread);
  if (u.role === 'hs') { const { todos } = await import('./core/insight.js?v=20261225l'); set('hs-viec-can-lam', c.open ? 0 : todos(c, u.uid).filter(t => !t.optional).length); set('hs-kiem-tra', c.tests.filter(t => t.kind === 'online' && t.status === 'open' && !c.subs.some(s => s.tid === t.id && s.uid === u.uid && s.end)).length); }
  else { const pend = c.subs.filter(s => s.end && c.tests.find(t => t.id === s.tid)?.items.some(it => it.t === 'tlu' && s.essay?.[it.qid] == null)).length; set('gv-kiem-tra', pend); }
}

// ---------- dữ liệu thay đổi (kể cả từ thẻ/thiết bị khác) ----------
D.subscribe((why, local) => {
  if (why.type === 'error') { toast(why.msg, 'alert'); return; }
  if (why.type === 'auth') { render(); return; }
  if (why.type === 'access') { const a = access(D.me()); render(); if (!local && a.ok && a.state !== 'trial') toast(`Tài khoản đã được gia hạn đến hết ngày ${lastDay(a.until)}`, 'check'); return; }
  if (why.type === 'approval' || why.type === 'accounts' || why.type === 'payments') { if (['quan-tri', 'quan-tri-gv', 'gia-han'].includes(cur.route)) renderView(); paintBadges(); return; }
  const u = D.me(); if (!u) return;
  if (why.type === 'reset') { location.hash = 'dang-nhap'; render(); return; }
  if (why.type === 'class') { const c = D.cls(), k = document.querySelector('.cls-card .k'), n = document.querySelector('.cls-card b'); if (c && k) { k.textContent = 'Mã lớp · ' + c.code; if (n) n.textContent = c.name; } }
  if (!local && u.role === 'hs' && why.cid === D.cls()?.id) {
    if (why.type === 'module' && why.state === 'open') { const m = MOD[why.code]; toast(`Thầy/cô vừa mở module ${m?.bai}: ${m?.title}`, 'unlock'); }
    if (why.type === 'test' && why.status === 'open') toast('Có bài kiểm tra mới đang mở', 'test');
    if (why.type === 'post') toast('Bảng tin lớp có thông báo mới', 'megaphone');
  }
  if (!local && u.role === 'gv' && why.type === 'sub' && why.final) toast('Một học sinh vừa nộp bài kiểm tra', 'test');
  if (why.silent) return;
  const v = cur.view; if (!v || !cur.el) return;
  const policy = v.onData ? v.onData(why, local, cur.params) : !local;
  if (policy) renderView(); else paintBadges();
});

// ---------- khởi động ----------
(async () => {
  try { await D.init(); } catch (e) { root.innerHTML = `<p style="padding:24px">Không khởi động được: ${esc(e.message)}</p>`; return; }
  initTips(); getSample(); render();
  // dùng thử / hạn sử dụng có thể hết khi đang mở trang: kiểm tra lại mỗi phút
  let last = null; setInterval(() => { const u = D.me(); if (!u) return; const a = access(u); const k = a.state + (a.soon ? 's' : ''); if (last && k !== last) render(); last = k; }, 6e4);
})();
