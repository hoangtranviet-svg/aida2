// Đăng nhập, đăng kí, bắt đầu (tạo lớp / vào lớp)
import * as D from '../core/data.js?v=20261215a';
import { $, esc, toast, initials } from '../core/util.js?v=20261215a';
import { ic, LOGO } from '../core/icons.js?v=20261215a';
import { DEMO } from '../core/seed.js?v=20261215a';
import { mountHero } from '../core/hero3d.js?v=20261215a';
import { access } from '../core/access.js?v=20261215a';
import { codeBox, codeFromUrl, clearUrlCode } from './join-ui.js?v=20261215a';

// Màn hình chờ đăng nhập: hình nền AIDA 2.0 dựng thành mô hình 3D (js/core/hero3d.js)
const HERO = `<div class="si-hud si-top"><span>Hình 1 · Mô hình 3D Trái Đất</span><span>tâm hình <b id="hudc">13°B · 106,5°Đ</b></span></div>
  <div class="si-hud si-bot">21°01′B · 105°51′Đ · Hà Nội</div>
  <section class="si-copy">
    <span class="si-award" aria-hidden="true"></span>
    <h1><a href="#gioi-thieu" aria-label="AIDA 2.0 – giới thiệu">AIDA <em>2.0</em></a></h1>
    <p class="si-sub"><b>Lớp học số Địa lí</b>Học liệu 3D &amp; AI phân tích thói quen học tập</p>
    <p class="si-quote">Không chỉ biết đúng hay sai –<br>mà biết vì sao và học tiếp thế nào.</p>
  </section>
  <footer class="si-foot"><b>Trần Việt Hoàng</b><span>Wellspring Hanoi International Bilingual School</span></footer>`;

function shell(el, title, text, form) {
  el.innerHTML = `<div class="auth signin fade-in"><div class="si-stage" aria-hidden="true"></div>${HERO}<section class="auth-card">${form}</section></div>`;
  const stage = $('.si-stage', el), card = $('.auth-card', el), hudc = $('#hudc', el);
  let last = '';
  const layout = (W, H) => {
    if (getComputedStyle(stage).position !== 'absolute') return { cx: W / 2, cy: H * .46, r: Math.min(W * .3, H * .3), side: 'right', legend: W < 720 };
    const sr = stage.getBoundingClientRect(), rel = e => { const b = e.getBoundingClientRect(); return { x: b.left - sr.left, y: b.top - sr.top, w: b.width, h: b.height }; };
    const c = rel(card), avoid = [...el.querySelectorAll('.si-copy>*,.si-foot')].map(rel), r = Math.max(170, Math.min(H * .34, c.x * .36, 420));
    return { cx: c.x - r * (c.x < 700 ? .4 : .56), cy: H * (c.x < 700 ? .6 : .56), r, side: 'left', avoid, block: [...avoid, c] };
  };
  let stop = () => {}, dead = false;
  mountHero(stage, { layout, hud: t => { if (t !== last) { last = t; hudc.textContent = t; } } }).then(s => { if (dead) s(); else stop = s; });
  return () => { dead = true; stop(); };
}

const login = {
  bare: true, title: 'Đăng nhập',
  render(el, ctx) {
    const stop = shell(el, 'Học Địa lí bằng <em>mô hình 3D</em>, tiến bộ bằng dữ liệu của chính mình.', 'Thầy cô mở module theo lịch học, học sinh khám phá và luyện tập; hệ thống phân tích thói quen, lỗi sai để gợi ý cách học phù hợp.',
      `<div><h2>Đăng nhập</h2><p class="sub">Chào mừng trở lại lớp học số.</p></div>
      ${D.MODE === 'demo' ? `<div class="quick"><button type="button" data-demo="gv"><b>Giáo viên mẫu</b><span>${DEMO.gv.email}</span></button><button type="button" data-demo="hs"><b>Học sinh mẫu</b><span>${DEMO.hs.email}</span></button></div>
      <div class="or">hoặc dùng tài khoản của bạn</div>` : ''}
      <form class="stack" id="f" novalidate>
        <label class="field"><span>Email</span><input class="inp" id="email" type="email" autocomplete="email" placeholder="ten@truong.edu.vn" required></label>
        <label class="field"><span>Mật khẩu</span><input class="inp" id="pw" type="password" autocomplete="current-password" required></label>
        <label class="check"><input type="checkbox" id="keep" checked> Ghi nhớ trên thiết bị này</label>
        <div class="err-msg" id="err" role="alert"></div>
        <button class="btn pri lg block" type="submit">Đăng nhập ${ic('arrowR')}</button>
      </form>
      <p class="muted" style="text-align:center">Chưa có tài khoản? <a href="#dang-ki">Đăng kí</a></p>`);
    const go = async (email, password) => {
      $('#err').textContent = '';
      try { await D.login({ email, password, keep: $('#keep').checked }); ctx.go(''); }
      catch (e) { $('#err').textContent = e.message; }
    };
    $('#f').onsubmit = e => { e.preventDefault(); go($('#email').value, $('#pw').value); };
    el.querySelectorAll('[data-demo]').forEach(b => (b.onclick = () => { const k = DEMO[b.dataset.demo]; $('#email').value = k.email; $('#pw').value = k.pw; go(k.email, k.pw); }));
    return stop;
  },
};

const register = {
  bare: true, title: 'Đăng kí',
  render(el, ctx) {
    const stop = shell(el, 'Một lớp học, <em>một mã lớp</em>, cả năm học.', 'Giáo viên tạo lớp và nhận mã 6 kí tự. Học sinh đăng kí bằng email rồi nhập mã lớp để vào đúng lớp của mình.',
      `<div><h2>Tạo tài khoản</h2><p class="sub">Dùng thử miễn phí 48 giờ ngay sau khi đăng kí.</p></div>
      <form class="stack" id="f" novalidate>
        <div class="role-pick"><label><input type="radio" name="role" value="hs" checked> <span><b>Học sinh</b><br><small class="muted">Vào lớp bằng mã</small></span></label><label><input type="radio" name="role" value="gv"> <span><b>Giáo viên</b><br><small class="muted">Tạo và quản lí lớp</small></span></label></div>
        <label class="field"><span>Họ và tên</span><input class="inp" id="name" autocomplete="name" placeholder="Nguyễn Văn An" required></label>
        <label class="field"><span>Email</span><input class="inp" id="email" type="email" autocomplete="email" placeholder="ten@truong.edu.vn" required></label>
        <label class="field"><span>Mật khẩu</span><input class="inp" id="pw" type="password" autocomplete="new-password" placeholder="Ít nhất 6 kí tự" required></label>
        <label class="field" id="codeF"><span>Mã lớp</span><input class="inp mono" id="code" maxlength="6" placeholder="VD: DIA10A" style="text-transform:uppercase;letter-spacing:.12em" required value="${esc(codeFromUrl())}"><small>Thầy/cô cho em mã lớp 6 kí tự, link hoặc mã QR vào lớp.${D.MODE === 'demo' ? ` Lớp mẫu có mã ${DEMO.code}.` : ''}</small><div id="codeInfo"></div></label>
        <div class="err-msg" id="err" role="alert"></div>
        <button class="btn pri lg block" type="submit" id="sub">Tạo tài khoản ${ic('arrowR')}</button>
      </form>
      <p class="muted" style="text-align:center">Đã có tài khoản? <a href="#dang-nhap">Đăng nhập</a></p>`);
    const isHs = () => el.querySelector('[name=role]:checked').value === 'hs';
    const label = st => { $('#sub').innerHTML = isHs() && st?.info?.name ? `Tạo tài khoản và vào ${esc(st.info.name)} ${ic('arrowR')}` : `Tạo tài khoản ${ic('arrowR')}`; };
    const getCode = codeBox($('#code'), $('#codeInfo'), label);
    const sync = () => { $('#codeF').hidden = !isHs(); label(getCode()); };
    el.querySelectorAll('[name=role]').forEach(r => (r.onchange = sync));
    $('#f').onsubmit = async e => {
      e.preventDefault(); $('#err').textContent = '';
      try { const role = el.querySelector('[name=role]:checked').value;
        if (role === 'hs') { const st = getCode(); if (st.code.length < 6) throw new Error('Nhập mã lớp 6 kí tự thầy/cô cho em.'); if (st.info === null) throw new Error('Không tìm thấy lớp với mã này. Hỏi lại thầy/cô mã lớp.'); }
        await D.register({ name: $('#name').value, email: $('#email').value, password: $('#pw').value, role, code: $('#code').value }); clearUrlCode(); toast(role === 'gv' ? 'Đã tạo tài khoản – thầy/cô có 48 giờ dùng thử' : 'Chào mừng em vào lớp! Em có 48 giờ dùng thử', 'check'); ctx.go(''); }
      catch (er) { $('#err').textContent = er.message; }
    };
    return stop;
  },
};

// Bắt đầu: GV tạo lớp, HS nhập mã lớp
const start = {
  title: 'Bắt đầu',
  render(el, ctx, params) {
    const u = D.me();
    if (u.role === 'gv') {
      const trial = !access(u).full;
      el.innerHTML = `${trial ? `<div class="acc-notice" style="max-width:560px;margin:24px auto 0"><span class="eyebrow">Đang dùng thử</span><h2>Thầy/cô dùng thử với lớp mẫu</h2><p>Bản dùng thử cho xem lớp mẫu 10KHXH5 với đầy đủ dữ liệu mô phỏng. Tạo lớp thật cho học sinh có trong bản đầy đủ.</p><a class="btn" href="#gia-han">Xem bảng giá ${ic('arrowR')}</a></div>` : ''}
      <div class="card ${trial ? 'is-locked' : ''}" style="max-width:560px;margin:24px auto"><div class="stack" style="gap:14px">
        <span class="eyebrow">${trial ? `${ic('lock')} Có trong bản đầy đủ` : 'Bước 1'}</span><h2>Tạo lớp học</h2><p class="muted">Sau khi tạo, hệ thống cấp một mã lớp 6 kí tự để học sinh tự đăng kí vào lớp.</p>
        <label class="field"><span>Tên lớp</span><input class="inp" id="n" placeholder="Lớp 10A2"></label>
        <div class="row"><label class="field" style="flex:1"><span>Khối</span><select class="inp" id="g"><option value="9">Lớp 9 – Địa lí Việt Nam (THCS)</option><option value="10" selected>Lớp 10 – Địa lí đại cương</option><option value="11">Lớp 11 – Địa lí KT-XH thế giới</option><option value="12">Lớp 12 – Địa lí Việt Nam</option></select></label>
        <label class="field" style="flex:1"><span>Năm học</span><input class="inp" id="y" value="2026–2027"></label></div>
        <div class="err-msg" id="err"></div><button class="btn pri lg" id="ok">${ic('plus')} Tạo lớp</button></div></div>
        ${D.myClasses().some(c => c.sample) ? '' : `<div class="card" style="max-width:560px;margin:0 auto 24px"><div class="stack" style="gap:10px"><span class="eyebrow">Dùng thử với dữ liệu mẫu</span><h3>Lớp mẫu 10KHXH5</h3>
          <p class="muted" style="font-size:13.5px">41 học sinh với đầy đủ dữ liệu mô phỏng: 6 tuần học trên mô hình 3D, 3 bài kiểm tra thường xuyên, đề và điểm kiểm tra giữa học kì I, nhận xét mẫu – dùng để trình diễn phân tích và phiếu báo cáo gửi phụ huynh.</p>
          <div class="prog" id="sp" hidden><i style="width:0%"></i></div><div class="err-msg" id="serr"></div>
          <button class="btn lg" id="sample">${ic('spark')} Tạo lớp mẫu 10KHXH5</button></div></div>`}`;
      $('#sample') && ($('#sample').onclick = async () => {
        const b = $('#sample'); b.disabled = true; b.textContent = 'Đang tạo lớp mẫu…'; $('#sp').hidden = false;
        try { await D.createSampleClass(k => { $('#sp i').style.width = Math.round(k * 100) + '%'; }); toast('Đã tạo Lớp 10KHXH5 với dữ liệu mẫu', 'check'); location.hash = 'gv-tong-quan'; }
        catch (e) { $('#serr').textContent = e.message; b.disabled = false; b.textContent = 'Thử lại'; }
      });
      if ([9, 10, 11, 12].includes(+params?.grade)) { $('#g').value = String(params.grade); $('#n').placeholder = 'VD: ' + params.grade + 'A1'; }
      $('#ok').onclick = async () => { const n = $('#n').value.trim(); if (n.length < 2) { $('#err').textContent = 'Nhập tên lớp.'; return; } const c = await D.createClass({ name: n, grade: +$('#g').value, year: $('#y').value }); toast(`Đã tạo ${c.name} – mã lớp ${c.code}`, 'check'); location.hash = 'gv-lop'; };
      if (trial) el.querySelectorAll('.is-locked input, .is-locked select, .is-locked button').forEach(x => (x.disabled = true));
    } else {
      el.innerHTML = `<div class="card" style="max-width:520px;margin:24px auto"><div class="stack" style="gap:14px">
        <span class="eyebrow">Vào lớp</span><h2>Nhập mã lớp</h2><p class="muted">Mã lớp gồm 6 kí tự do thầy/cô cung cấp.</p>
        <input class="inp mono" id="code" maxlength="6" placeholder="DIA10A" value="${esc(codeFromUrl())}" style="font-size:22px;letter-spacing:.2em;text-transform:uppercase;text-align:center;min-height:54px">
        <div id="codeInfo"></div><div class="err-msg" id="err"></div><button class="btn pri lg" id="ok">${ic('key')} Vào lớp</button></div></div>`;
      codeBox($('#code'), $('#codeInfo'));
      $('#ok').onclick = async () => { try { const c = await D.joinClass($('#code').value); clearUrlCode(); toast('Đã vào ' + c.name, 'check'); location.hash = 'hs-tien-trinh'; } catch (e) { $('#err').textContent = e.message; } };
    }
  },
};
// GV mới đăng kí: chờ quản trị viên phê duyệt (trang tự chuyển khi được duyệt)
const waiting = {
  bare: true, title: 'Chờ phê duyệt',
  render(el) {
    const u = D.me();
    el.innerHTML = `<div class="auth-form" style="min-height:100vh"><div class="auth-card card" style="padding:28px">
      <a class="logo" href="#">${LOGO}<span><b>AIDA 2.0</b><small>ĐỊA LÍ · LỚP HỌC SỐ</small></span></a>
      ${u.rejected ? `<div class="note sun">${ic('alert')}<div><b>Tài khoản giáo viên chưa được chấp thuận.</b> Thầy/cô liên hệ quản trị viên của trường để được hỗ trợ.</div></div>`
        : `<div><span class="pill p-warn">Đang chờ phê duyệt</span><h2 style="margin-top:12px">Tài khoản giáo viên đã được tạo</h2></div>
      <p class="muted">Để bảo vệ dữ liệu học sinh, mỗi tài khoản giáo viên cần quản trị viên phê duyệt trước khi tạo lớp. Trang này tự chuyển sang lớp học ngay khi tài khoản được duyệt, không cần tải lại.</p>`}
      <div class="list"><div class="li"><span class="av gv">${esc(initials(u.name))}</span><div class="t"><b>${esc(u.name)}</b><span>${esc(u.email)}</span></div></div></div>
      <p class="muted" style="font-size:13px">Nếu em là học sinh, hãy đăng xuất và đăng kí lại với vai trò <b>Học sinh</b> bằng mã lớp.</p>
      <button class="btn block" id="out">${ic('logout')} Đăng xuất</button></div></div>`;
    $('#out').onclick = () => { D.logout(); location.hash = 'dang-nhap'; };
  },
};
export default { pick: r => r === 'dang-ki' ? register : r === 'bat-dau' ? start : r === 'cho-duyet' ? waiting : login };
