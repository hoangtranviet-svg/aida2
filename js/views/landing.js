// Trang đầu: giới thiệu và đăng nhập / đăng kí trên cùng một trang (#gioi-thieu, #dang-nhap, #dang-ki)
import { $, esc } from '../core/util.js?v=20261225h';
import { ic, duo, LOGO } from '../core/icons.js?v=20261225h';
import { MODULES, OBJ } from '../core/qbank.js?v=20261225h';
const ALLQ = 1512; // số câu trong ngân hàng chung khối 10, 11, 12 (ngân hàng 12 chỉ nạp khi cần)
import { mountGlobe } from '../core/globe.js?v=20261225h';
import { reveal } from '../core/motion.js?v=20261225h';
import { PRICES, vnd } from '../core/access.js?v=20261225h';
import { mountHero } from '../core/hero3d.js?v=20261225h';
import { authCard } from './auth.js?v=20261225h';
import * as D from '../core/data.js?v=20261225h';

export default {
  bare: true, title: 'Giới thiệu',
  render(el, ctx) {
    const u = D.me(), mode = !u && location.hash === '#dang-ki' ? 'dang-ki' : 'dang-nhap';
    el.innerHTML = `<div class="land">
    <div class="land-nav"><div class="bar"><a class="logo" href="#gioi-thieu" data-to="dau-trang">${LOGO}<span><b>AIDA 2.0</b><small>ĐỊA LÍ · LỚP HỌC SỐ</small></span></a>
      <nav class="links"><a href="#gioi-thieu" data-to="tinh-nang">Tính năng</a><a href="#gioi-thieu" data-to="quy-trinh">Cách dùng</a><a href="#gioi-thieu" data-to="hoc-lieu">Học liệu 3D</a><a href="#gioi-thieu" data-to="bang-gia">Bảng giá</a></nav>
      ${u ? `<a class="btn pri" href="#">${ic('arrowR')} Vào lớp học</a>` : `<a class="btn ghost" href="#dang-nhap">Đăng nhập</a><a class="btn pri" href="#dang-ki">Đăng kí</a>`}</div></div>

    <section class="lh ${mode === 'dang-ki' ? 'reg-first' : ''}" id="dau-trang">
      <div class="si-stage" aria-hidden="true"></div>
      <div class="lh-q"><span class="eyebrow">Địa lí 9 – 12 · Chương trình GDPT 2018 · Kết nối tri thức</span>
        <figure class="hero-q">
          <blockquote><h1><span class="w" style="--i:0">Giáo</span> <span class="w" style="--i:1">dục</span> <span class="w" style="--i:2">là</span> <span class="hl"><span class="w" style="--i:3">vũ</span> <span class="w" style="--i:4">khí</span> <span class="w" style="--i:5">mạnh</span> <span class="w" style="--i:6">nhất</span></span> <span class="w" style="--i:7">mà</span> <span class="w" style="--i:8">con</span> <span class="w" style="--i:9">người</span> <span class="w" style="--i:10">có</span> <span class="w" style="--i:11">thể</span> <span class="w" style="--i:12">sử</span> <span class="w" style="--i:13">dụng</span> <span class="w" style="--i:14">để</span> <span class="w" style="--i:15">thay</span> <span class="w" style="--i:16">đổi</span> <span class="w" style="--i:17">cả</span> <span class="w" style="--i:18">thế</span> <span class="w" style="--i:19">giới.</span></h1></blockquote>
          <figcaption><b>Nelson Mandela</b> (Nen-xơn Man-đê-la)<span>Tổng thống Nam Phi 1994 – 1999</span></figcaption>
        </figure></div>
      <div class="lh-info">
        <p class="si-sub"><b>Lớp học số Địa lí</b>Học liệu 3D &amp; AI phân tích thói quen học tập. Không chỉ biết đúng hay sai, mà biết vì sao và học tiếp thế nào.</p>
        <div class="ctas">${u ? '' : '<a class="btn lg" href="#dang-ki">Dùng thử miễn phí</a>'}<a class="btn lg ghost" href="#gioi-thieu" data-to="tinh-nang">Xem tính năng ${ic('chevD')}</a></div>
        <footer class="si-foot"><b>Trần Việt Hoàng</b><span>Wellspring Hanoi International Bilingual School</span></footer>
      </div>
      <section class="auth-card" id="the-dang-nhap" aria-label="Đăng nhập, đăng kí"></section>
    </section>

    <section class="band lh-lead">
      <p class="big">AIDA 2.0 là lớp học số cho môn Địa lí: học sinh khám phá ${MODULES.length} mô hình 3D theo module thầy cô mở, luyện tập theo từng mã mục tiêu, và nhận gợi ý cách học từ chính thói quen, lỗi sai của mình.</p>
      <div class="proof"><div><b class="num">${MODULES.length}</b><span>module 3D có chuyển động</span></div><div><b class="num">${Object.keys(OBJ).length}</b><span>mục tiêu được mã hoá</span></div><div><b class="num">${ALLQ.toLocaleString('vi-VN')}</b><span>câu hỏi theo CV 7991</span></div></div>
    </section>

    <section class="band" id="tinh-nang">
      <span class="eyebrow">Một nền tảng, ba vai trò</span>
      <h2 style="margin-top:8px">Từ mô hình 3D đến lời nhận xét trong học bạ</h2>
      <p class="sub">Mỗi thao tác của học sinh trên mô hình, mỗi câu trả lời đều gắn với một mã mục tiêu. Nhờ vậy giáo viên biết chính xác lớp đang hổng ở đâu, học sinh biết mình cần làm gì tiếp theo.</p>
      <div class="feat">
        <div class="card flat"><span class="ic">${duo('lich')}</span><h3>Mở module theo lịch học</h3><p>Giáo viên mở, khoá hoặc chuyển sang ôn tập từng bài; học sinh thấy ngay trên máy của mình.</p></div>
        <div class="card flat"><span class="ic">${duo('mohinh')}</span><h3>${MODULES.length} mô hình 3D có chuyển động</h3><p>Trọn 40 bài SGK Địa lí 10: hoàn lưu khí quyển, kiến tạo mảng, tháp dân số, chọn vị trí nhà máy, cáp quang biển, cán cân thương mại…</p></div>
        <div class="card flat"><span class="ic">${duo('made')}</span><h3>Tạo đề theo CV 7991</h3><p>Chọn phạm vi bài, hệ thống lập ma trận Biết – Hiểu – Vận dụng, sinh đề 3 phần và trộn nhiều mã đề, xuất Word.</p></div>
        <div class="card flat"><span class="ic">${duo('cham')}</span><h3>Chấm và phân tích bài kiểm tra</h3><p>Chấm tự động trắc nghiệm, đúng/sai, trả lời ngắn; gợi ý điểm tự luận; độ khó, độ phân biệt từng câu.</p></div>
        <div class="card flat"><span class="ic">${duo('thoiquen')}</span><h3>Phân tích thói quen học</h3><p>Phát hiện học dồn, học khuya, đoán mò, lặp lỗi – kèm bằng chứng và chiến lược học có cơ sở khoa học.</p></div>
        <div class="card flat"><span class="ic">${duo('nhanxet')}</span><h3>Nhận xét theo Thông tư 22</h3><p>Tính điểm trung bình môn, xếp mức tham chiếu và soạn sẵn lời nhận xét để giáo viên chỉnh sửa.</p></div>
      </div>
    </section>

    <section class="band" id="quy-trinh">
      <span class="eyebrow">Một vòng học</span>
      <h2 style="margin-top:8px">Mở → Khám phá → Luyện tập → Kiểm tra → Cải thiện</h2>
      <div class="flow">
        <div><span class="n">GV · trên lớp</span><b>Mở module</b><p>Bấm “Mở” đúng giờ học, đặt hạn hoàn thành.</p></div>
        <div><span class="n">HS · ở nhà</span><b>Khám phá 3D</b><p>Đi qua từng bước, bật tắt lớp bản đồ, làm nhiệm vụ trên mô hình.</p></div>
        <div><span class="n">HS · ngay sau đó</span><b>Luyện tập theo mục tiêu</b><p>Sai câu nào, quay lại đúng bước mô hình liên quan.</p></div>
        <div><span class="n">GV · hằng tháng</span><b>Kiểm tra</b><p>Làm trực tuyến hoặc nhập điểm bài giấy theo từng câu.</p></div>
        <div><span class="n">HS · tuần sau</span><b>Cải thiện</b><p>Mục tiêu dưới 50% thành nhiệm vụ; hoàn thành khi làm đúng thêm 2 câu.</p></div>
      </div>
    </section>

    <section class="band" id="bang-gia">
      <span class="eyebrow">Bảng giá</span>
      <h2 style="margin-top:8px">Dùng thử miễn phí 48&nbsp;giờ, rồi chọn gói phù hợp</h2>
      <p class="sub">Đăng kí là dùng thử ngay: học sinh xem toàn bộ nội dung khối của mình (module 3D, bài giảng, ôn thi học sinh giỏi, ôn thi vào 10 hoặc tốt nghiệp THPT); giáo viên dùng phần cơ bản với lớp mẫu. Gói tháng hoặc năm mở toàn bộ tính năng.</p>
      <div class="price-grid">${[['gv', 'Giáo viên', 'Tạo lớp, mở module, ra đề, chấm và phân tích bài kiểm tra, nhận xét, báo cáo phụ huynh'], ['hs', 'Học sinh', 'Toàn bộ module 3D, bài giảng, ôn thi, kiểm tra trực tuyến, kết quả và gợi ý cách học']].map(([k, t, d]) => `<div class="price-card"><h3>${t}</h3><p class="muted" style="margin:0">${d}</p>
        <div class="price-row"><span>1 tháng</span><b>${vnd(PRICES[k].thang)}</b></div>
        <div class="price-row"><span>1 năm <small>· tiết kiệm ${vnd(PRICES[k].thang * 12 - PRICES[k].nam)}</small></span><b>${vnd(PRICES[k].nam)}</b></div></div>`).join('')}</div>
      <div class="cta-bar"><div><span>Dùng thử miễn phí</span><b>48 giờ, đủ nội dung của khối</b></div><a class="btn" href="#dang-ki">Đăng kí ngay</a></div>
    </section>

    <section class="band" id="hoc-lieu">
      <div class="hl-head"><div><span class="eyebrow">Học liệu 3D · Phần 1 – 3 sách Địa lí 10</span>
        <h2 style="margin-top:8px">${MODULES.length} module, xếp theo chương</h2>
        <p class="sub">Xoay, phóng to, bật tắt từng lớp thông tin ngay trên trình duyệt. Thử kéo quả địa cầu này.</p></div>
        <div class="globe-box" id="globe"><div class="globe-tag" style="left:0;top:16px"><b>DL10.04.03</b>Các đai khí áp và gió</div><div class="globe-tag" style="right:0;bottom:16px"><b>21°B · 105°Đ</b>Lớp 10A1 đang học Bài 9</div></div></div>
      <div class="mods" style="margin-top:20px">${MODULES.map(m => `<div class="mod"><span class="mod-n">${m.bai.toUpperCase()} · ${m.code}</span><div class="mod-t">${m.title}</div><span class="muted" style="font-size:12.5px">${m.chap}</span></div>`).join('')}</div>
    </section>
    <footer class="foot">AIDA 2.0 · Trần Việt Hoàng · Wellspring Hanoi International Bilingual School</footer></div>`;
    // thẻ đăng nhập / đăng kí: đổi qua lại tại chỗ, không tải lại trang
    const hero = $('#dau-trang'), card = $('#the-dang-nhap'), smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const setCard = m => { authCard(m, card, ctx); card.dataset.mode = m; };
    if (u) card.innerHTML = `<div><h2>Chào ${esc(u.name)}</h2><p class="sub">Tài khoản đang đăng nhập trên thiết bị này.</p></div><a class="btn pri lg block" href="#">${ic('arrowR')} Vào lớp học</a>`;
    else setCard(mode);
    el.firstElementChild.addEventListener('click', e => {
      const a = e.target.closest('a[href]'); if (!a) return;
      if (a.dataset.to) { e.preventDefault(); a.dataset.to === 'dau-trang' ? scrollTo({ top: 0, behavior: smooth }) : document.getElementById(a.dataset.to)?.scrollIntoView({ behavior: smooth }); return; }
      const m = a.getAttribute('href').slice(1); if (u || (m !== 'dang-nhap' && m !== 'dang-ki')) return;
      e.preventDefault(); if (card.dataset.mode !== m) setCard(m);
      if (location.hash !== '#' + m) history.pushState(null, '', '#' + m);
      const narrow = getComputedStyle(hero).gridTemplateColumns.split(' ').length < 2;
      if (narrow) card.scrollIntoView({ behavior: smooth, block: 'start' }); else scrollTo({ top: 0, behavior: smooth });
      if (matchMedia('(hover: hover)').matches) card.querySelector('.inp')?.focus({ preventScroll: true });
    });

    // quả địa cầu nằm giữa câu trích và thẻ đăng nhập, không đè lên chữ
    const stage = $('.si-stage', el), h1 = $('.hero-q h1', el), cap = $('.hero-q figcaption', el), info = $('.lh-info', el);
    const layout = (W, H) => {
      if (getComputedStyle(stage).position !== 'absolute') return { cx: W / 2, cy: H * .46, r: Math.min(W * .3, H * .33), side: 'right', legend: true };
      const sr = stage.getBoundingClientRect(), rel = e => { const b = e.getBoundingClientRect(); return { x: b.left - sr.left, y: b.top - sr.top, w: b.width, h: b.height }; };
      const c = rel(card), q = rel(h1), avoid = [q, rel(cap), ...[...info.querySelectorAll('.si-sub,.btn,.si-foot')].map(rel)];
      const lx = Math.max(...avoid.slice(1).map(b => b.x + b.w)) + 14, rx = c.x - 6, HH = Math.min(H, Math.max(innerHeight - 78, 600));
      const top = q.y + q.h + 18, room = HH - top - 24, r = Math.max(130, Math.min(room / 2.4, (rx - lx) / 2.4, 360));
      return { cx: Math.max((lx + rx) / 2, rx - r * 1.35), cy: top + r * 1.2 + Math.max(0, room - r * 2.4) / 2, r, side: 'left', avoid, block: [...avoid, c] };
    };
    let dead = false; const stops = [];
    const keep = p => Promise.resolve(p).then(f => { if (typeof f !== 'function') return; if (dead) f(); else stops.push(f); }).catch(() => {});
    keep(mountHero(stage, { layout }));
    // địa cầu ảnh vệ tinh ở mục Học liệu 3D: chỉ dựng khi khách lướt tới gần
    const gb = $('#globe'), io = new IntersectionObserver(([en]) => { if (!en.isIntersecting) return; io.disconnect(); keep(mountGlobe(gb, { markers: [{ lat: 21, lon: 105.8 }, { lat: 10.8, lon: 106.7 }], zoom: 3.75, speed: .09 })); }, { rootMargin: '500px' });
    io.observe(gb);
    const stopR = reveal(el, '.band > h2, .band > p.sub, .band > .eyebrow, .lh-lead > *, .hl-head > *, .feat > .card, .flow > div, .mods > .mod, .price-grid > .price-card');
    return () => { dead = true; stopR(); io.disconnect(); stops.forEach(f => f()); };
  },
};
