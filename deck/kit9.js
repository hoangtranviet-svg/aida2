// AIDA 2.0 – bộ khung slide Địa lí 9 (SGK Lịch sử và Địa lí 9 – KNTT, bản chỉnh lí: 34 tỉnh, thành phố, số liệu 2024).
// Dùng chung khung, lược đồ, ảnh với lớp 12 (kit12.js).
import * as K from './kit12.js?v=20261225b';
import * as K0 from './kit.js?v=20261225b';
export * from './kit12.js?v=20261225b';
const PART = n => (n <= 4 ? 2 : n <= 11 ? 3 : n <= 20 ? 4 : 1);
export const cover = (tiet, title, art = '', o = {}) => { const s = K.cover(tiet, title, art, o); s.body = s.body.replace('Địa lí 12 ·', 'Lịch sử và Địa lí 9 (phần Địa lí) ·'); return s; };
export function deck(n, title, slides, o = {}) {
  const src = ['SGK Lịch sử và Địa lí 9 (KNTT), tái bản lần thứ hai, có chỉnh lí, bổ sung – phần Địa lí', ...(o.src || [])];
  const PL = (o.pool || '').split(' ').filter(Boolean); slides.forEach((s, i) => { if (s.co && [5, 8].includes((s.body.match(/class="card co/g) || []).length)) s.body = s.body.replace(/<\/div>$/, K.X.fig(s.px || PL[(i * 5 + 2) % PL.length], 'cellp') + '</div>'); });
  const d = K0.deck(n, title, slides, src, { g: 9, theme: K.TH[PART(n)], set: { h: o.h, pool: PL }, game: o.game });
  d.sources = d.sources.map(s => s.replace(/^Ảnh: .*/, 'Ảnh: Wikimedia Commons (tác giả, giấy phép ghi dưới từng ảnh)'));
  d.sources[0] = `SGK Lịch sử và Địa lí 9 – Kết nối tri thức với cuộc sống, phần Địa lí, Bài ${n}`;
  return d;
}
// Lược đồ ngành dùng chung cho lớp 9 (biên tập theo các bản đồ SGK, số liệu 2024)
export const M9 = {
  LN: K.lv([['#1f9d6b', 'Lào Cai,Tuyên Quang,Phú Thọ,Thanh Hoá,Nghệ An,Quảng Ngãi,Đồng Nai'], ['#6cc199', 'Thái Nguyên,Lạng Sơn,Quảng Trị,Đà Nẵng,Gia Lai'], ['#b5dfbd', 'Sơn La,Bắc Ninh,Quảng Ninh,Hà Tĩnh,Huế,Đắk Lắk,Lâm Đồng,Tây Ninh,Đồng Tháp,An Giang,Vĩnh Long,Cần Thơ,Cà Mau'], ['#eef4d6', 'Lai Châu,Điện Biên,Cao Bằng,Hà Nội,Hải Phòng,Hưng Yên,Ninh Bình,Khánh Hoà,TP. Hồ Chí Minh']]),
  CN: K.lv([['#ef7a3c', 'Thái Nguyên,Bắc Ninh,Hà Nội,Hải Phòng,TP. Hồ Chí Minh,Đồng Nai'], ['#f9b56b', 'Phú Thọ,Hưng Yên,Ninh Bình,Tây Ninh'], ['#fbdfa3', 'Quảng Ninh,Thanh Hoá,Nghệ An,Đà Nẵng,Quảng Ngãi,Đồng Tháp,An Giang,Vĩnh Long,Cần Thơ'], ['#fffbe6', 'Lai Châu,Điện Biên,Sơn La,Lào Cai,Tuyên Quang,Cao Bằng,Lạng Sơn,Hà Tĩnh,Quảng Trị,Huế,Gia Lai,Đắk Lắk,Khánh Hoà,Lâm Đồng,Cà Mau']]),
};
// Ảnh lớn hoặc biểu đồ mẫu kèm lời bình: { k: dòng nhãn, h: tiêu đề khung chữ }
export const vn = (title, fig, pts, o = {}) => K.split(o.k || (/^<figure/.test(fig) ? 'Góc nhìn thực tế' : 'Bài làm mẫu'), title, fig, pts, { h: /^<figure/.test(fig) ? 'Đọc và suy ngẫm' : 'Nhận xét', r: 'r64', ...o });
