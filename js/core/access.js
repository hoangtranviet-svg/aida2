// Thời hạn sử dụng tài khoản: dùng thử 48 giờ, hạn do quản trị viên cấp, bảng giá và thông tin chuyển khoản.
// Quy tắc bảo mật Firestore (firestore.rules) dùng cùng các mốc thời gian dưới đây.
export const HOUR = 36e5, DAY = 864e5;
export const TRIAL_MS = 48 * HOUR;
// Tài khoản tạo trước mốc này được cấp sẵn hạn 01/6/2026 – hết ngày 01/6/2027 (giờ Việt Nam)
export const CUTOFF = 1796916600000;   // 10/12/2026 22:30 (thời điểm bật tính năng)
export const GF_FROM = 1780246800000;  // 01/6/2026 00:00
export const GF_UNTIL = 1811869200000; // 02/6/2027 00:00 = hết ngày 01/6/2027

export const PRICES = {
  gv: { thang: 199000, nam: 899000 },
  hs: { thang: 129000, nam: 599000 },
};
export const PLAN_NAME = { thang: '1 tháng', nam: '1 năm' };
export const BANK = { bank: 'Techcombank', name: 'TRAN VIET HOANG', number: '2411 8686 9999', qr: 'img/qr-techcombank.jpg' };
export const ZALO = { phone: '0355551546', url: 'https://zalo.me/0355551546' };

// Mục được dùng khi đang dùng thử (những mục khác hiện ổ khoá)
export const TRIAL_ROUTES = {
  // học sinh: toàn bộ nội dung đúng khối của lớp mình (module 3D, bài giảng, học liệu, ôn thi HSG); kiểm tra, kết quả, gợi ý có trong bản đầy đủ
  hs: ['hs-tien-trinh', 'hs-viec-can-lam', 'hs-lo-trinh', 'hs-hoc', 'hs-bai-giang', 'hoc-lieu-11', 'on-thi-hsg', 'on-thi-vao-10', 'on-thi-thpt', 'hs-bang-tin', 'phong-thi'],
  gv: ['gv-tong-quan', 'gv-lop', 'gv-mo-dun', 'gv-b18', 'gv-bang-tin', 'on-thi-hsg', 'gv-theo-doi-hsg', 'on-thi-vao-10', 'on-thi-thpt', 'phong-thi'],
};
// Mục luôn vào được, kể cả khi hết hạn
export const ALWAYS = ['gia-han', 'cai-dat'];

export const vnd = n => Number(n).toLocaleString('vi-VN') + 'đ';
export const isDemoEmail = e => /@aida\.demo$/i.test(String(e || ''));
export const refCode = uid => String(uid || '').replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase().padStart(6, 'X');

// Trạng thái hiện tại của một tài khoản
// state: free (quản trị / tài khoản mẫu) · active · trial · expired · trialOver (hết dùng thử, chưa từng gia hạn)
export function access(u, now = Date.now()) {
  if (!u) return { state: 'none', ok: false };
  if (u.isAdmin || isDemoEmail(u.email)) return { state: 'free', ok: true, full: true };
  const created = +u.created || 0;
  let from = u.accessFrom ?? null, until = u.accessUntil ?? null, granted = until != null;
  if (!granted && created < CUTOFF) { from = GF_FROM; until = GF_UNTIL; granted = true; }
  const trialEnd = created + TRIAL_MS;
  if (granted && now >= (from || 0) && now < until) {
    const left = until - now;
    return { state: 'active', ok: true, full: true, from, until, left, soon: left <= 7 * DAY };
  }
  if (now < trialEnd) return { state: 'trial', ok: true, full: false, from: created, until: trialEnd, left: trialEnd - now, grantedFrom: granted ? from : null, grantedUntil: granted ? until : null };
  return { state: granted ? 'expired' : 'trialOver', ok: false, full: false, from, until, startsLater: granted && now < (from || 0) };
}

// Một mục (route) có được mở với trạng thái này không
export function routeAllowed(u, route, a = access(u)) {
  if (ALWAYS.includes(route) || route === 'bat-dau') return a.ok || ALWAYS.includes(route);
  if (route.startsWith('quan-tri')) return !!u?.isAdmin;
  if (!a.ok) return false;
  if (a.full) return true;
  return (TRIAL_ROUTES[u.role] || []).includes(route);
}

export function leftText(ms) {
  if (ms <= 0) return 'đã hết';
  const d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / HOUR), m = Math.max(1, Math.floor((ms % HOUR) / 6e4));
  return d >= 1 ? `${d} ngày${h ? ' ' + h + ' giờ' : ''}` : h >= 1 ? `${h} giờ ${m} phút` : `${m} phút`;
}
export const dday = ts => { const d = new Date(ts); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };
// "hết ngày X": until là 00:00 của ngày hôm sau
export const lastDay = until => dday(until - 1);
export const startOfDay = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const addMonths = (ts, n) => { const d = new Date(ts); d.setMonth(d.getMonth() + n); return d.getTime(); };
// Gia hạn nối tiếp: còn hạn thì cộng từ ngày hết hạn, hết hạn thì tính từ hôm nay
export function extend(u, plan, now = Date.now()) {
  const a = access(u, now);
  const base = a.state === 'active' ? a.until : startOfDay(now);
  const from = a.state === 'active' ? a.from : startOfDay(now);
  return { accessFrom: from, accessUntil: addMonths(base, plan === 'nam' ? 12 : 1) };
}
