// Vào lớp bằng mã: xem trước tên lớp để HS xác nhận đúng lớp; GV mời HS bằng link và mã QR
import * as D from '../core/data.js?v=20261225l';
import { $, esc, toast, modal } from '../core/util.js?v=20261225l';
import { ic } from '../core/icons.js?v=20261225l';
import qrcode from '../lib/qrcode.mjs?v=20261225l';

const SUBJ = { 9: 'Lịch sử và Địa lí 9 (phần Địa lí)', 10: 'Địa lí 10', 11: 'Địa lí 11', 12: 'Địa lí 12' };
export const codeFromUrl = () => { const m = new URLSearchParams(location.search).get('ma'); return m && /^[A-Za-z0-9]{6,8}$/.test(m) ? m.toUpperCase() : ''; };
export const clearUrlCode = () => { if (!new URLSearchParams(location.search).has('ma')) return; const u = new URL(location.href); u.searchParams.delete('ma'); history.replaceState(null, '', u.pathname + u.search + u.hash); };
export const inviteLink = code => `${location.origin}${location.pathname}?ma=${encodeURIComponent(code)}#dang-ki`;
export const classLine = i => i?.name ? `<b>${esc(i.name)}</b> · ${esc(i.open ? 'Địa lí 9, 10, 11, 12' : SUBJ[i.grade] || 'Khối ' + i.grade)}${i.teacherName ? ` · ${esc(i.teacherName)}` : ''}` : '';

// Ô nhập mã lớp: khi đủ 6 kí tự thì tra mã và hiện thẻ xác nhận lớp. Trả về hàm lấy kết quả tra gần nhất.
export function codeBox(input, out, onChange) {
  let last = { code: '', info: undefined }; let seq = 0;
  const show = () => {
    const { code, info } = last;
    out.innerHTML = code.length < 6 ? '' : info === undefined ? `<div class="join-card muted">${ic('search')} Đang tìm lớp…</div>`
      : info === null ? `<div class="join-card bad">${ic('alert')}<div><b>Không tìm thấy lớp với mã ${esc(code)}.</b><br><small>Em kiểm tra lại từng kí tự (mã không có chữ O, I, số 0, 1) hoặc hỏi lại thầy/cô.</small></div></div>`
      : `<div class="join-card ok">${ic('check')}<div>${info.name ? `${classLine(info)}<br><small>Đúng lớp của em? Nếu không phải, em hỏi lại thầy/cô trước khi tạo tài khoản.</small>` : `<b>Mã lớp hợp lệ.</b><br><small>Thầy/cô sẽ thấy em trong danh sách lớp sau khi em vào lớp.</small>`}</div></div>`;
    onChange?.(last);
  };
  const run = async () => {
    const code = input.value.trim().toUpperCase(); if (input.value !== code) input.value = code;
    if (code === last.code) return; last = { code, info: undefined }; show(); if (code.length < 6) return;
    const my = ++seq; let info = null; try { info = await D.lookupCode(code); } catch (e) { info = null; }
    if (my !== seq) return; last = { code, info }; show();
  };
  input.addEventListener('input', run); run();
  return () => last;
}

function qrSvg(text, cell = 6) { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: cell, margin: 2, scalable: true }); }
function qrPng(text, px = 640) {
  const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(), m = 2, s = Math.floor(px / (n + m * 2));
  const cv = document.createElement('canvas'); cv.width = cv.height = s * (n + m * 2); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + m) * s, (r + m) * s, s, s);
  return cv.toDataURL('image/png');
}
// GV: mời học sinh vào lớp
export async function inviteModal(c) {
  const link = inviteLink(c.code); const ok = await D.act.syncCode();
  const msg = `Các con đăng kí tài khoản AIDA và vào lớp ${c.name} theo link: ${link}\nHoặc vào trang, chọn Đăng kí → Học sinh, nhập mã lớp: ${c.code}`;
  const m = modal({ title: 'Mời học sinh vào ' + c.name, wide: true, body: `<div class="join-inv">
      <div class="join-qr">${qrSvg(link)}</div>
      <div class="stack" style="gap:12px;min-width:0">
        <div><span class="eyebrow">Mã lớp</span><div class="mono join-code">${esc(c.code)}</div></div>
        <label class="field"><span>Link vào lớp (mã đã điền sẵn)</span><div class="row" style="gap:6px;flex-wrap:nowrap"><input class="inp mono" readonly value="${esc(link)}" style="min-width:0;flex:1"><button class="btn" data-cp="link">${ic('copy')} Sao chép</button></div></label>
        <p class="muted" style="margin:0;font-size:13px;line-height:1.6">Học sinh quét mã QR hoặc mở link → trang Đăng kí với mã lớp điền sẵn → thấy <b>${esc(c.name)} · ${esc(SUBJ[c.grade] || '')}</b> để xác nhận đúng lớp rồi mới tạo tài khoản. Học sinh đã có tài khoản thì đăng nhập, máy hỏi em có vào lớp này không.</p>
        ${ok ? '' : `<div class="note sun">${ic('info')}<div>Mã lớp này được tạo trước khi có tính năng xác nhận lớp nên học sinh chỉ thấy “Mã lớp hợp lệ”. Để hiện tên lớp: thầy/cô dán quy tắc Firestore mới (mục <b>codes</b>), hoặc bấm <b>Đổi mã</b> để tạo mã mới.</div></div>`}
        <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-cp="msg">${ic('copy')} Sao chép lời nhắn gửi Zalo</button><button class="btn" data-dl>${ic('download')} Tải ảnh QR</button><button class="btn pri" data-show>${ic('eye')} Chiếu lên lớp</button></div></div></div>` });
  const cp = async (t, what) => { try { await navigator.clipboard.writeText(t); toast('Đã sao chép ' + what, 'copy'); } catch (e) { toast(t, 'copy'); } };
  $('[data-cp="link"]', m.el).onclick = () => cp(link, 'link vào lớp');
  $('[data-cp="msg"]', m.el).onclick = () => cp(msg, 'lời nhắn');
  $('[data-dl]', m.el).onclick = () => { const a = document.createElement('a'); a.href = qrPng(link); a.download = `QR-vao-lop-${c.name.replace(/\s+/g, '')}-${c.code}.png`; document.body.appendChild(a); a.click(); a.remove(); };
  $('[data-show]', m.el).onclick = () => {
    const ov = document.createElement('div'); ov.className = 'join-show'; ov.setAttribute('role', 'dialog');
    ov.innerHTML = `<button class="btn join-x" type="button">${ic('x')} Đóng</button><div class="join-show-in"><div class="join-qr big">${qrSvg(link, 10)}</div>
      <div><span class="eyebrow">Quét mã để vào lớp</span><h2>${esc(c.name)}</h2><p>${esc(c.open ? 'Địa lí 9, 10, 11, 12' : SUBJ[c.grade] || '')}${c.teacherName ? ' · ' + esc(c.teacherName) : ''}</p><div class="mono join-code xl">${esc(c.code)}</div><p class="muted">Hoặc vào trang AIDA → Đăng kí → Học sinh → nhập mã lớp</p></div></div>`;
    document.body.appendChild(ov); const close = () => { ov.remove(); removeEventListener('keydown', esc_); }; const esc_ = e => { if (e.key === 'Escape') close(); };
    $('.join-x', ov).onclick = close; addEventListener('keydown', esc_); ov.requestFullscreen?.().catch(() => {});
  };
}
// HS đã đăng nhập mở link mời: hỏi vào lớp
export async function joinPrompt(code, onDone) {
  const mine = D.myClasses().find(c => c.code === code); if (mine) { clearUrlCode(); if (D.cls()?.id !== mine.id) await D.switchClass(mine.id); return; }
  let info = null; try { info = await D.lookupCode(code); } catch (e) { info = null; }
  clearUrlCode();
  if (!info) { toast(`Không tìm thấy lớp với mã ${code}`, 'alert'); return; }
  const m = modal({ title: 'Vào lớp mới?', body: `<p style="margin:0 0 10px">Em vừa mở link mời vào lớp:</p><div class="join-card ok">${ic('users')}<div>${info.name ? classLine(info) : `Mã lớp <b class="mono">${esc(code)}</b>`}</div></div><p class="muted" style="font-size:13px;margin:10px 0 0">Em vẫn giữ các lớp đang học, chuyển lớp ở thẻ lớp trên cùng.</p>`,
    foot: `<button class="btn" data-no>Không phải lớp của em</button><button class="btn pri" data-ok>${ic('key')} Vào lớp</button>` });
  $('[data-no]', m.el).onclick = m.close;
  $('[data-ok]', m.el).onclick = async () => { try { const c = await D.joinClass(code); m.close(); toast('Đã vào ' + c.name, 'check'); onDone?.(); } catch (e) { toast(e.message, 'alert'); } };
}
