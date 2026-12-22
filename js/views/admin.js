// Quản trị · Tài khoản & thanh toán: thời hạn sử dụng của từng tài khoản, xác nhận ảnh chuyển khoản
import * as D from '../core/data.js?v=20261222b';
import { esc, dtime, toast, initials, modal, rel } from '../core/util.js?v=20261222b';
import { ic } from '../core/icons.js?v=20261222b';
import { access, extend, PLAN_NAME, vnd, dday, lastDay, startOfDay, DAY, leftText } from '../core/access.js?v=20261222b';

const LABEL = { free: ['Không giới hạn', 'p-info'], active: ['Đang sử dụng', 'p-good'], soon: ['Sắp hết hạn', 'p-warn'], trial: ['Dùng thử', 'p-open'], trialOver: ['Hết dùng thử', 'p-bad'], expired: ['Hết hạn', 'p-bad'] };
const F = [['all', 'Tất cả'], ['trial', 'Dùng thử'], ['active', 'Đang sử dụng'], ['soon', 'Sắp hết hạn'], ['off', 'Hết hạn / hết dùng thử']];
let filter = 'all', role = 'all', q = '', limit = 120; const sel = new Set();
const key = a => a.state === 'active' && a.soon ? 'soon' : a.state;
const isoDay = ts => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };

function rangeOf(u, a) {
  if (a.state === 'free') return '—';
  if (a.state === 'trial') return `Dùng thử đến ${dtime(a.until)}`;
  if (a.until) return `${a.from > 0 ? dday(a.from) : '…'} – ${lastDay(a.until)}`;
  return `Dùng thử đã hết ${dtime((+u.created || 0) + 48 * 36e5)}`;
}

export default {
  title: 'Tài khoản & thanh toán',
  onData: why => ['accounts', 'payments', 'access', 'approval', 'user'].includes(why.type),
  render(el) {
    const now = Date.now();
    const U = D.allUsers().map(u => ({ u, a: access(u, now) }));
    const pays = D.payments(); const pend = pays.filter(p => p.status === 'pending');
    const cnt = k => U.filter(x => k === 'off' ? ['expired', 'trialOver'].includes(x.a.state) : key(x.a) === k).length;
    const mKey = ts => { const d = new Date(ts); return `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };
    const okPays = pays.filter(p => p.status === 'ok'); const thisM = mKey(now);
    const byMonth = {}; okPays.forEach(p => { const k = mKey(p.reviewedAt || p.ts); byMonth[k] = (byMonth[k] || 0) + (+p.amount || 0); });
    let list = U.filter(x => (role === 'all' || x.u.role === role) && (filter === 'all' || (filter === 'off' ? ['expired', 'trialOver'].includes(x.a.state) : key(x.a) === filter)));
    if (q) { const s = q.toLowerCase(); list = list.filter(x => (x.u.name || '').toLowerCase().includes(s) || (x.u.email || '').toLowerCase().includes(s)); }
    for (const id of [...sel]) if (!U.some(x => x.u.uid === id)) sel.delete(id);

    el.innerHTML = `<div class="lead"><p>Mỗi tài khoản mới được dùng thử 48 giờ (học sinh: toàn bộ nội dung khối của mình – module, bài giảng, Học liệu, Ôn thi HSG; giáo viên: phần cơ bản và lớp mẫu). Hết hạn, tài khoản chỉ vào được trang Gia hạn cho đến khi được cấp thời hạn ở đây.</p></div>
      ${(() => { const oc = D.myClasses().find(c => c.open); return `<div class="card" style="margin-bottom:16px"><div class="row" style="justify-content:space-between;gap:12px;flex-wrap:wrap"><div style="min-width:0;flex:1"><span class="eyebrow">Lớp trải nghiệm công khai</span>
        ${oc ? `<h3 style="margin:4px 0">${esc(oc.name)} · mã <span class="mono" style="letter-spacing:.12em;color:var(--ocean)">${esc(oc.code)}</span></h3><p class="muted" style="margin:0;font-size:13.5px">Học sinh đăng kí bằng mã này được dùng thử 48 giờ: ôn thi HSG 9, 10, 11 · ôn thi tốt nghiệp THPT · Phòng thi mô phỏng · mô hình 3D lớp 10 bài 2 – 15.</p>`
          : `<h3 style="margin:4px 0">Chưa có lớp trải nghiệm</h3><p class="muted" style="margin:0;font-size:13.5px">Tạo một lớp mã công khai để học sinh tự đăng kí trải nghiệm 48 giờ: ôn thi HSG 9, 10, 11, ôn thi TN THPT, Phòng thi mô phỏng và mô hình 3D lớp 10 bài 2 – 15. Đã tạo lớp rồi thì vào <b>Lớp & học sinh</b> của lớp đó, bấm <b>Bật lớp trải nghiệm</b>.</p>`}</div>
        ${oc ? `<button class="btn pri" id="ocInvite">${ic('users')} Link & QR mời</button>` : `<div class="row" style="gap:8px"><input class="inp mono" id="ocCode" value="LOPMAU" maxlength="8" style="max-width:140px;text-transform:uppercase;letter-spacing:.12em"><button class="btn pri" id="ocMake">${ic('plus')} Tạo lớp trải nghiệm</button></div>`}</div></div>`; })()}
      <div class="kpis">
        <div class="kpi"><span class="k">Tài khoản</span><span class="v num">${U.length}</span><span class="d">${U.filter(x => x.u.role === 'gv').length} giáo viên · ${U.filter(x => x.u.role === 'hs').length} học sinh</span></div>
        <div class="kpi"><span class="k">Đang dùng thử</span><span class="v num">${cnt('trial')}</span><span class="d">${cnt('off')} tài khoản đã hết hạn</span></div>
        <div class="kpi"><span class="k">Sắp hết hạn</span><span class="v num">${cnt('soon')}</span><span class="d">còn 7 ngày trở xuống</span></div>
        <div class="kpi"><span class="k">Thu tháng ${thisM}</span><span class="v num">${vnd(byMonth[thisM] || 0)}</span><span class="d">${pend.length} ảnh chờ xác nhận</span></div>
      </div>

      <section class="card"><div class="card-h"><div><h2>Ảnh chuyển khoản chờ xác nhận</h2><p>Đối chiếu số tiền và nội dung với sao kê, rồi xác nhận để gia hạn tự động.</p></div></div>
        ${pend.length ? `<div class="pay-list">${pend.map(p => { const x = U.find(y => y.u.uid === p.uid); const g = x ? extend(x.u, p.plan, now) : null; return `<div class="pay-item">
          <button class="pay-thumb" data-img="${p.id}" aria-label="Xem ảnh lớn"><img src="${p.img}" alt="Ảnh chuyển khoản của ${esc(p.name)}"></button>
          <div class="t"><b>${esc(p.name)}</b> <span class="pill plain">${p.role === 'gv' ? 'Giáo viên' : 'Học sinh'}</span><span class="muted">${esc(p.email)}</span>
            <span>Gói <b>${PLAN_NAME[p.plan] || p.plan}</b> · <b>${vnd(p.amount)}</b> · gửi ${rel(p.ts)}</span><span class="muted">Nội dung: ${esc(p.ref || '')}</span>
            ${g ? `<span class="muted">Sau khi xác nhận: dùng đến hết ngày ${lastDay(g.accessUntil)}</span>` : '<span class="err-msg">Không tìm thấy tài khoản</span>'}</div>
          <div class="pay-act"><button class="btn pri" data-ok="${p.id}" ${g ? '' : 'disabled'}>${ic('check')} Xác nhận ${PLAN_NAME[p.plan] || ''}</button><button class="btn" data-no="${p.id}">${ic('x')} Chưa hợp lệ</button></div></div>`; }).join('')}</div>`
        : `<div class="empty">${ic('check')}<b>Không có ảnh nào đang chờ</b><span>Ảnh học sinh, giáo viên gửi ở trang Gia hạn sẽ hiện ở đây ngay lập tức. Ảnh gửi qua Zalo thì gia hạn bằng nút +1 tháng / +1 năm trong danh sách dưới.</span></div>`}
      </section>

      <section class="card" style="margin-top:24px"><div class="card-h"><div><h2>Danh sách tài khoản</h2><p>Bấm “Đặt hạn” để chọn từ ngày nào đến ngày nào; +1 tháng / +1 năm cộng nối tiếp nếu tài khoản còn hạn.</p></div></div>
        <div class="acc-tools">
          <div class="seg" id="flt">${F.map(([k, t]) => `<button data-f="${k}" class="${filter === k ? 'on' : ''}">${t} <span class="muted">${k === 'all' ? U.length : cnt(k)}</span></button>`).join('')}</div>
          <div class="seg" id="rl">${[['all', 'Mọi vai trò'], ['gv', 'Giáo viên'], ['hs', 'Học sinh']].map(([k, t]) => `<button data-r="${k}" class="${role === k ? 'on' : ''}">${t}</button>`).join('')}</div>
          <input class="inp" id="q" placeholder="Tìm tên hoặc email" value="${esc(q)}" style="max-width:260px">
        </div>
        <div class="acc-bulk" ${sel.size ? '' : 'hidden'}><b>${sel.size} tài khoản đã chọn</b><button class="btn sm" data-bulk="m1">+1 tháng</button><button class="btn sm" data-bulk="y1">+1 năm</button><button class="btn sm" data-bulk="set">${ic('clock')} Đặt hạn</button><button class="btn sm" data-bulk="lock">${ic('lock')} Khoá</button><button class="btn sm ghost" data-bulk="clear">Bỏ chọn</button></div>
        <div class="tbl-wrap"><table class="tbl acc-tbl"><thead><tr><th style="width:34px"><input type="checkbox" id="all" aria-label="Chọn tất cả"></th><th>Tài khoản</th><th>Vai trò</th><th>Trạng thái</th><th>Thời hạn</th><th>Hoạt động</th><th style="text-align:right">Thao tác</th></tr></thead>
        <tbody>${list.slice(0, limit).map(({ u, a }) => { const L = LABEL[key(a)] || ['—', '']; return `<tr>
          <td>${a.state === 'free' ? '' : `<input type="checkbox" data-sel="${u.uid}" ${sel.has(u.uid) ? 'checked' : ''} aria-label="Chọn ${esc(u.name)}">`}</td>
          <td><div class="row" style="gap:10px;flex-wrap:nowrap"><span class="av sm ${u.role === 'gv' ? 'gv' : ''}">${esc(initials(u.name || '?'))}</span><div style="min-width:0"><b>${esc(u.name || '—')}</b><div class="muted" style="font-size:13px">${esc(u.email || '')}</div></div></div></td>
          <td style="white-space:nowrap">${u.isAdmin ? 'Quản trị' : u.role === 'gv' ? 'Giáo viên' : 'Học sinh'}</td>
          <td><span class="pill ${L[1]}">${L[0]}</span>${a.state === 'trial' || a.state === 'active' ? `<div class="muted" style="font-size:12.5px">còn ${leftText(a.left)}</div>` : ''}</td>
          <td style="font-size:14px">${rangeOf(u, a)}</td>
          <td class="muted" style="font-size:13px">${u.lastSeen ? rel(u.lastSeen) : 'đăng kí ' + (u.created ? dday(u.created) : '—')}</td>
          <td style="text-align:right;white-space:nowrap">${a.state === 'free' ? '' : `<button class="btn sm" data-one="m1" data-u="${u.uid}">+1 tháng</button><button class="btn sm" data-one="y1" data-u="${u.uid}">+1 năm</button><button class="btn sm" data-one="set" data-u="${u.uid}">Đặt hạn</button>${a.ok && a.state !== 'trial' ? `<button class="btn sm ghost" data-one="lock" data-u="${u.uid}" aria-label="Khoá">${ic('lock')}</button>` : ''}`}</td></tr>`; }).join('') || `<tr><td colspan="7"><p class="muted" style="margin:8px 0">Không có tài khoản phù hợp.</p></td></tr>`}</tbody></table></div>
        ${list.length > limit ? `<button class="btn" id="more" style="margin-top:12px">Hiện thêm (${list.length - limit})</button>` : ''}
      </section>

      <div class="grid g2" style="margin-top:24px">
        <section class="card"><div class="card-h"><h2>Doanh thu đã xác nhận</h2></div>${Object.keys(byMonth).length ? `<div class="list">${Object.entries(byMonth).sort((a, b) => b[0].split('/').reverse().join('').localeCompare(a[0].split('/').reverse().join(''))).map(([m, v]) => `<div class="li"><div class="t"><b>Tháng ${m}</b></div><b class="num">${vnd(v)}</b></div>`).join('')}</div>` : '<p class="muted">Chưa có thanh toán nào được xác nhận.</p>'}</section>
        <section class="card"><div class="card-h"><h2>Đã xử lí gần đây</h2></div>${pays.filter(p => p.status !== 'pending').length ? `<div class="list">${pays.filter(p => p.status !== 'pending').slice(0, 12).map(p => `<div class="li"><div class="t"><b>${esc(p.name)} · ${PLAN_NAME[p.plan] || p.plan} · ${vnd(p.amount)}</b><span>${p.status === 'ok' ? `Đã xác nhận ${dtime(p.reviewedAt)}${p.grantUntil ? ' · đến hết ngày ' + lastDay(p.grantUntil) : ''}` : `Chưa hợp lệ${p.note ? ': ' + esc(p.note) : ''}`}</span></div><button class="btn sm ghost" data-img="${p.id}">Xem ảnh</button></div>`).join('')}</div>` : '<p class="muted">Chưa có.</p>'}</section>
      </div>`;

    const $ = s => el.querySelector(s); const rerender = () => this.render(el);
    $('#ocMake')?.addEventListener('click', async e => { e.currentTarget.disabled = true; try { const c = await D.createOpenClass({ code: $('#ocCode').value }); toast(`Đã tạo ${c.name} – mã ${c.code}`, 'check'); rerender(); } catch (er) { toast(er.message, 'alert'); e.currentTarget.disabled = false; } });
    $('#ocInvite')?.addEventListener('click', async () => { const oc = D.myClasses().find(c => c.open); if (D.cls()?.id !== oc.id) await D.switchClass(oc.id); const J = await import('./join-ui.js?v=20261222b'); J.inviteModal(D.cls()); });
    const userOf = id => U.find(x => x.u.uid === id)?.u;
    const save = async (ids, mk, msg) => { try { for (const id of ids) { const u = userOf(id); if (u) await D.setAccess(id, mk(u)); } toast(msg, 'check'); sel.clear(); rerender(); } catch (e) { toast(e.message, 'alert'); } };
    const plus = (ids, p) => save(ids, u => extend(u, p, Date.now()), `Đã gia hạn ${ids.length} tài khoản thêm ${PLAN_NAME[p]}`);
    const lock = ids => save(ids, u => { const a = access(u); return { accessFrom: Math.min(a.from > 0 ? a.from : startOfDay(Date.now()), Date.now() - 2000), accessUntil: Date.now() - 1000 }; }, `Đã khoá ${ids.length} tài khoản`);
    const setRange = ids => {
      const u0 = userOf(ids[0]); const a0 = u0 ? access(u0) : {}; const f0 = a0.until ? (a0.from || startOfDay(Date.now())) : startOfDay(Date.now()); const t0 = a0.until && a0.state !== 'trial' ? a0.until - DAY : startOfDay(Date.now()) + 365 * DAY;
      const m = modal({ title: ids.length > 1 ? `Đặt thời hạn cho ${ids.length} tài khoản` : `Đặt thời hạn · ${u0?.name || ''}`,
        body: `<div class="stack" style="gap:12px"><div class="row" style="gap:12px;flex-wrap:wrap"><label class="field" style="flex:1"><span>Từ ngày</span><input class="inp" type="date" id="df" value="${isoDay(f0)}"></label><label class="field" style="flex:1"><span>Đến hết ngày</span><input class="inp" type="date" id="dt" value="${isoDay(t0)}"></label></div>
          <div class="row" style="gap:8px;flex-wrap:wrap">${[['1 tháng', 1], ['3 tháng', 3], ['6 tháng', 6], ['1 năm', 12]].map(([t, n]) => `<button class="btn sm" data-q="${n}">${t} từ hôm nay</button>`).join('')}</div>
          <p class="muted" style="margin:0;font-size:13.5px">Tài khoản dùng được từ 0 giờ ngày bắt đầu đến 23 giờ 59 ngày kết thúc. Trước ngày bắt đầu, tài khoản bị hạn chế như khi hết hạn.</p><div class="err-msg" id="de"></div></div>`,
        foot: `<button class="btn" data-x>Huỷ</button><button class="btn pri" data-save>${ic('check')} Lưu thời hạn</button>` });
      const E = s => m.el.querySelector(s);
      m.el.querySelectorAll('[data-q]').forEach(b => (b.onclick = () => { const d = new Date(startOfDay(Date.now())); E('#df').value = isoDay(d); d.setMonth(d.getMonth() + +b.dataset.q); E('#dt').value = isoDay(d.getTime() - DAY); }));
      E('[data-x]').onclick = () => m.close();
      E('[data-save]').onclick = () => { const f = E('#df').value, t = E('#dt').value; if (!f || !t) { E('#de').textContent = 'Chọn đủ hai ngày.'; return; } const from = fromIso(f), until = fromIso(t) + DAY; if (until <= from) { E('#de').textContent = 'Ngày kết thúc phải sau ngày bắt đầu.'; return; } m.close(); save(ids, () => ({ accessFrom: from, accessUntil: until }), `Đã đặt thời hạn ${dday(from)} – ${dday(until - DAY)}`); };
    };
    const showImg = id => { const p = pays.find(x => x.id === id); if (!p) return; const m = modal({ title: `Ảnh chuyển khoản · ${p.name}`, wide: true, body: `<p class="muted" style="margin-top:0">${PLAN_NAME[p.plan] || p.plan} · ${vnd(p.amount)} · nội dung: ${esc(p.ref || '')} · gửi ${dtime(p.ts)}</p><img src="${p.img}" alt="Ảnh chuyển khoản" style="max-width:100%;display:block;margin:0 auto">` }); return m; };

    el.querySelectorAll('[data-img]').forEach(b => (b.onclick = () => showImg(b.dataset.img)));
    el.querySelectorAll('[data-ok]').forEach(b => (b.onclick = async () => {
      const p = pays.find(x => x.id === b.dataset.ok); const u = userOf(p.uid); if (!u) return; b.disabled = true;
      try { await D.reviewPayment(p.id, { ok: true, grant: extend(u, p.plan, Date.now()) }); toast(`Đã xác nhận và gia hạn cho ${p.name}`, 'check'); rerender(); } catch (e) { toast(e.message, 'alert'); b.disabled = false; }
    }));
    el.querySelectorAll('[data-no]').forEach(b => (b.onclick = () => {
      const m = modal({ title: 'Ảnh chưa hợp lệ', body: `<label class="field"><span>Lí do (người dùng sẽ thấy)</span><input class="inp" id="why" value="Chưa thấy giao dịch tương ứng, vui lòng liên hệ Zalo 0355551546"></label>`, foot: `<button class="btn" data-x>Huỷ</button><button class="btn pri" data-s>Lưu</button>` });
      m.el.querySelector('[data-x]').onclick = () => m.close();
      m.el.querySelector('[data-s]').onclick = async () => { const note = m.el.querySelector('#why').value.trim(); m.close(); try { await D.reviewPayment(b.dataset.no, { ok: false, note }); toast('Đã đánh dấu chưa hợp lệ', 'x'); rerender(); } catch (e) { toast(e.message, 'alert'); } };
    }));
    el.querySelectorAll('#flt [data-f]').forEach(b => (b.onclick = () => { filter = b.dataset.f; limit = 120; rerender(); }));
    el.querySelectorAll('#rl [data-r]').forEach(b => (b.onclick = () => { role = b.dataset.r; limit = 120; rerender(); }));
    let tq; $('#q').oninput = e => { clearTimeout(tq); tq = setTimeout(() => { q = e.target.value.trim(); rerender(); const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    $('#more') && ($('#more').onclick = () => { limit += 200; rerender(); });
    el.querySelectorAll('[data-sel]').forEach(c => (c.onchange = () => { c.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); rerender(); }));
    $('#all').onchange = e => { list.slice(0, limit).forEach(({ u, a }) => { if (a.state !== 'free') e.target.checked ? sel.add(u.uid) : sel.delete(u.uid); }); rerender(); };
    el.querySelectorAll('[data-one]').forEach(b => (b.onclick = () => { const id = b.dataset.u, k = b.dataset.one; if (k === 'm1') plus([id], 'thang'); if (k === 'y1') plus([id], 'nam'); if (k === 'set') setRange([id]); if (k === 'lock') lock([id]); }));
    el.querySelectorAll('[data-bulk]').forEach(b => (b.onclick = () => { const ids = [...sel], k = b.dataset.bulk; if (k === 'clear') { sel.clear(); rerender(); return; } if (k === 'm1') plus(ids, 'thang'); if (k === 'y1') plus(ids, 'nam'); if (k === 'set') setRange(ids); if (k === 'lock') lock(ids); }));
  },
};
