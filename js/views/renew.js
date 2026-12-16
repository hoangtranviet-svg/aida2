// Gia hạn tài khoản: thời hạn hiện tại, bảng giá, chuyển khoản qua mã QR, gửi ảnh xác nhận
import * as D from '../core/data.js?v=20261216b';
import { esc, toast, dtime } from '../core/util.js?v=20261216b';
import { ic } from '../core/icons.js?v=20261216b';
import { access, PRICES, PLAN_NAME, BANK, ZALO, vnd, refCode, leftText, lastDay, dday } from '../core/access.js?v=20261216b';

const ST = { pending: ['Chờ xác nhận', 'p-warn'], ok: ['Đã xác nhận', 'p-good'], rejected: ['Chưa hợp lệ', 'p-bad'] };
let plan = 'nam';

// Nén ảnh chụp màn hình còn khoảng vài trăm KB trước khi gửi
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Không đọc được ảnh này.')); i.src = url; });
    let max = 1400, q = .78, out = '';
    for (let k = 0; k < 6; k++) {
      const sc = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      out = cv.toDataURL('image/jpeg', q); if (out.length < 650000) return out;
      max *= .8; q = Math.max(.5, q - .08);
    }
    if (out.length >= 650000) throw new Error('Ảnh quá lớn, thầy/cô/em hãy cắt bớt rồi gửi lại.');
    return out;
  } finally { URL.revokeObjectURL(url); }
}

function statusBox(u, a, locked, ctx) {
  const who = u.role === 'gv' ? 'thầy/cô' : 'em';
  if (a.state === 'trialOver') return `<div class="acc-notice bad"><span class="eyebrow">Hết thời gian dùng thử</span><h2>Đã hết 48 giờ dùng thử</h2><p>Đăng kí gói sử dụng để ${who} tiếp tục học và dùng toàn bộ AIDA 2.0. Dữ liệu học tập của ${who} vẫn được giữ nguyên.</p><a class="btn sun lg" href="#goi" data-scroll>Đăng kí ngay ${ic('arrowR')}</a></div>`;
  if (a.state === 'expired') return `<div class="acc-notice bad"><span class="eyebrow">Tài khoản đang bị hạn chế</span><h2>${a.startsLater ? `Thời hạn sử dụng bắt đầu từ ngày ${dday(a.from)}` : `Tài khoản đã hết hạn ngày ${lastDay(a.until)}`}</h2><p>Gia hạn để ${who} tiếp tục sử dụng. Dữ liệu học tập vẫn được giữ nguyên.</p><a class="btn sun lg" href="#goi" data-scroll>Gia hạn ngay ${ic('arrowR')}</a></div>`;
  if (a.state === 'trial') return `<div class="acc-notice"><span class="eyebrow">Đang dùng thử</span><h2>Còn ${leftText(a.left)} dùng thử</h2>${locked ? `<p><b>${esc(ctx.navTitle(locked) || 'Mục này')}</b> có trong bản đầy đủ.</p>` : ''}<p>Bản dùng thử mở ${u.role === 'gv' ? 'Tổng quan, Lớp & học sinh, Module & lịch mở, Bảng tin, Ôn thi HSG, Theo dõi HSG và lớp mẫu' : 'toàn bộ nội dung khối của em: các module 3D, bài giảng, Học liệu, Ôn thi HSG, cùng Tiến trình, Việc cần làm và Bảng tin'}. Đăng kí để dùng toàn bộ${u.role === 'gv' ? ', tạo lớp thật cho học sinh' : ', làm bài kiểm tra, xem kết quả và gợi ý cách học'}.</p><a class="btn sun lg" href="#goi" data-scroll>Đăng kí ngay ${ic('arrowR')}</a></div>`;
  if (a.state === 'active') return `<div class="acc-notice ok"><span class="eyebrow">Tài khoản đang sử dụng</span><h2>Dùng được đến hết ngày ${lastDay(a.until)}</h2><p>Còn ${leftText(a.left)}. Gia hạn trước khi hết hạn để không bị gián đoạn; thời gian mới được cộng nối tiếp.</p></div>`;
  return `<div class="acc-notice ok"><span class="eyebrow">Tài khoản không giới hạn</span><h2>Tài khoản quản trị / tài khoản mẫu</h2><p>Không cần gia hạn.</p></div>`;
}

export default {
  title: 'Gia hạn tài khoản',
  onData: why => why.type === 'payments',
  render(el, ctx, params) {
    const u = D.me(); const a = access(u); const P = PRICES[u.role] || PRICES.hs; const ref = refCode(u.uid);
    const save = P.thang * 12 - P.nam;
    const content = () => `AIDA ${ref} ${u.role === 'gv' ? 'GV' : 'HS'} ${plan === 'nam' ? '1NAM' : '1THANG'}`;
    const mine = D.payments().filter(p => p.uid === u.uid);
    el.innerHTML = `${statusBox(u, a, params?.locked, ctx)}
      <section class="card" id="goi"><div class="card-h"><div><h2>Chọn gói ${u.role === 'gv' ? 'giáo viên' : 'học sinh'}</h2><p>Giá đã gồm toàn bộ học liệu và tính năng của AIDA 2.0.</p></div></div>
        <div class="plans">${['thang', 'nam'].map(k => `<label class="plan ${plan === k ? 'on' : ''}"><input type="radio" name="plan" value="${k}" ${plan === k ? 'checked' : ''}>
          <span class="plan-n">${PLAN_NAME[k]}</span><span class="plan-p">${vnd(P[k])}</span><span class="plan-d">${k === 'nam' ? `Tương đương ${vnd(Math.round(P.nam / 12 / 1000) * 1000)}/tháng · tiết kiệm ${vnd(save)}` : 'Trả theo từng tháng'}</span>${k === 'nam' ? '<span class="plan-tag">Tiết kiệm nhất</span>' : ''}</label>`).join('')}</div></section>

      <section class="card" style="margin-top:24px"><div class="card-h"><div><h2>Chuyển khoản</h2><p>Quét mã bằng ứng dụng ngân hàng bất kì, hoặc chuyển theo thông tin bên cạnh.</p></div></div>
        <div class="pay-grid">
          <figure class="pay-qr"><img src="${BANK.qr}" alt="Mã QR chuyển khoản Techcombank – ${BANK.name}" width="360" height="402"></figure>
          <div class="pay-info">
            <dl class="pay-dl">
              <div><dt>Ngân hàng</dt><dd>${BANK.bank}</dd></div>
              <div><dt>Chủ tài khoản</dt><dd>${BANK.name}</dd></div>
              <div><dt>Số tài khoản</dt><dd><b class="num">${BANK.number}</b><button class="btn sm" data-copy="${BANK.number.replace(/\s/g, '')}">${ic('copy')} Sao chép</button></dd></div>
              <div><dt>Số tiền</dt><dd><b class="num" id="amt">${vnd(P[plan])}</b><button class="btn sm" data-copy-amt>${ic('copy')} Sao chép</button></dd></div>
              <div><dt>Nội dung</dt><dd><b id="cnt">${content()}</b><button class="btn sm" data-copy-cnt>${ic('copy')} Sao chép</button></dd></div>
            </dl>
            <ol class="pay-steps">
              <li><b>Chọn gói</b> phía trên.</li>
              <li><b>Chuyển khoản</b> đúng số tiền và <b>đúng nội dung</b> để được xác nhận nhanh.</li>
              <li><b>Gửi ảnh chụp màn hình</b> giao dịch thành công: tải lên ngay bên dưới, hoặc gửi qua Zalo <a href="${ZALO.url}" target="_blank" rel="noopener">${ZALO.phone}</a>.</li>
              <li><b>Chờ xác nhận.</b> Khi quản trị viên xác nhận, thời hạn tài khoản tự cập nhật và web mở khoá ngay, không cần đăng nhập lại.</li>
            </ol>
          </div>
        </div></section>

      <section class="card" style="margin-top:24px"><div class="card-h"><div><h2>Gửi ảnh chuyển khoản</h2><p>Ảnh chụp màn hình giao dịch thành công trên ứng dụng ngân hàng.</p></div></div>
        <div class="up-row">
          <label class="up-drop" id="drop"><input type="file" accept="image/*" id="file" hidden><span id="upTxt">${ic('upload')} <b>Chọn ảnh</b> hoặc kéo thả ảnh vào đây</span><img id="prev" alt="" hidden></label>
          <div class="stack" style="gap:10px;min-width:220px">
            <p class="muted" style="margin:0">Gói: <b id="upPlan">${PLAN_NAME[plan]} · ${vnd(P[plan])}</b></p>
            <button class="btn pri lg" id="send" disabled>${ic('upload')} Gửi ảnh</button>
            <a class="btn lg" href="${ZALO.url}" target="_blank" rel="noopener">${ic('comment')} Gửi qua Zalo ${ZALO.phone}</a>
            <div class="err-msg" id="err"></div>
          </div>
        </div>
        <p class="pay-policy">Quản trị viên xác nhận trong vòng 24 giờ sau khi nhận ảnh. Nếu chuyển nhầm hoặc cần hỗ trợ, liên hệ Zalo <a href="${ZALO.url}" target="_blank" rel="noopener">${ZALO.phone}</a>.</p>
      </section>

      ${mine.length ? `<section class="card" style="margin-top:24px"><div class="card-h"><h2>Lịch sử gửi ảnh</h2></div><div class="list">${mine.map(p => `<div class="li"><div class="t"><b>${PLAN_NAME[p.plan] || p.plan} · ${vnd(p.amount)}</b><span>Gửi lúc ${dtime(p.ts)}${p.status === 'ok' && p.grantUntil ? ` · gia hạn đến hết ngày ${lastDay(p.grantUntil)}` : ''}${p.status === 'rejected' && p.note ? ` · ${esc(p.note)}` : ''}</span></div><span class="pill ${ST[p.status]?.[1] || ''}">${ST[p.status]?.[0] || p.status}</span></div>`).join('')}</div></section>` : ''}`;

    const $ = s => el.querySelector(s);
    const copy = t => navigator.clipboard?.writeText(t).then(() => toast('Đã sao chép: ' + t, 'copy'), () => toast(t, 'copy'));
    el.querySelectorAll('[data-copy]').forEach(b => (b.onclick = () => copy(b.dataset.copy)));
    $('[data-copy-amt]').onclick = () => copy(String(P[plan]));
    $('[data-copy-cnt]').onclick = () => copy(content());
    el.querySelectorAll('[data-scroll]').forEach(b => (b.onclick = e => { e.preventDefault(); $('#goi').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    el.querySelectorAll('[name=plan]').forEach(r => (r.onchange = () => {
      plan = r.value; el.querySelectorAll('.plan').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
      $('#amt').textContent = vnd(P[plan]); $('#cnt').textContent = content(); $('#upPlan').textContent = `${PLAN_NAME[plan]} · ${vnd(P[plan])}`;
    }));
    let img = null;
    const take = async f => {
      $('#err').textContent = ''; if (!f) return; if (!/^image\//.test(f.type)) { $('#err').textContent = 'Chọn tệp ảnh (PNG, JPG…).'; return; }
      try { img = await shrink(f); $('#prev').src = img; $('#prev').hidden = false; $('#upTxt').hidden = true; $('#send').disabled = false; } catch (e) { $('#err').textContent = e.message; }
    };
    $('#file').onchange = e => take(e.target.files[0]);
    const dr = $('#drop'); dr.ondragover = e => { e.preventDefault(); dr.classList.add('over'); }; dr.ondragleave = () => dr.classList.remove('over');
    dr.ondrop = e => { e.preventDefault(); dr.classList.remove('over'); take(e.dataTransfer.files[0]); };
    $('#send').onclick = async () => {
      if (!img) { $('#err').textContent = 'Chọn ảnh chụp màn hình trước khi gửi.'; return; }
      const b = $('#send'); b.disabled = true; b.textContent = 'Đang gửi…';
      try { await D.submitPayment({ plan, amount: P[plan], img, ref: content() }); toast('Đã gửi ảnh. Quản trị viên sẽ xác nhận trong vòng 24 giờ.', 'check'); img = null; ctx.refresh(); }
      catch (e) { $('#err').textContent = e.message; b.disabled = false; b.innerHTML = `${ic('upload')} Gửi ảnh`; }
    };
  },
};
