// AIDA 2.0 – bộ khung slide lớp 12 (SGK Địa lí 12 – KNTT, bản tái bản có chỉnh lí, bổ sung: 34 tỉnh, thành phố, số liệu 2024).
// Dùng chung khung với lớp 11 (kit.js); mỗi bài tự khai báo trò chơi, ảnh, đáp án ngay trong tệp của mình.
import * as K from './kit.js?v=20261225c';
import { CM } from './commons12.js?v=20261225c';
import { bee as B, gold as Go, pic as P, clue as C } from './games.js?v=20261225c';
import VNG from './geo/vn.js?v=20261225c';
export * from './kit.js?v=20261225c';
K.addPhotos(CM);
export const bee = (...a) => B(K.X, ...a), gold = (...a) => Go(K.X, ...a), pic = (...a) => P(K.X, ...a), clue = (...a) => C(K.X, ...a);

// ---------- màu theo quốc kì Việt Nam (đỏ – vàng), mỗi phần của SGK thêm một sắc nền ----------
const VN = { st: ['#da251d', '#ffcd00', '#da251d'], f: ['vn'], y: '#ffe45c', b: '#ffcd00', bt: '#7a0f0a', r: '#c81e17' };
export const TH = {
  1: { ...VN, n: '#0c5a3a', n2: '#17875a', l: '#e8f5ee', c: ['#0f7a4e', '#f2b600', '#d8372e'] },   // tự nhiên
  2: { ...VN, n: '#9c120c', n2: '#cf2a20', l: '#fdf0e9', c: ['#c4231a', '#f2b600', '#e07f5a'] },   // dân cư
  3: { ...VN, n: '#0d3f7d', n2: '#1f66ba', l: '#e8f0fa', c: ['#1457a8', '#f2b600', '#d8372e'] },   // các ngành kinh tế
  4: { ...VN, n: '#0a5566', n2: '#138097', l: '#e5f4f6', c: ['#0e7288', '#f2b600', '#d8372e'] },   // các vùng
  5: { ...VN, n: '#9c120c', n2: '#cf2a20', l: '#fdf0e9', c: ['#c4231a', '#f2b600', '#e07f5a'] },
};
const PART = n => (n <= 6 ? 1 : n <= 10 ? 2 : n <= 23 ? 3 : n <= 34 ? 4 : 5);
export const cover = (tiet, title, art = '', o = {}) => { const s = K.cover(tiet, title, art || V({ fill: VNF, op: .75, fit: 'slice' }), o); s.body = s.body.replace('Địa lí 11 ·', 'Địa lí 12 ·'); return s; };

export const section = (n, title, icons = 'map-pin globe star', o = {}) => K.section(n, title, K.art(icons.split(' ')), o);

// trải đều vị trí đáp án đúng trong các câu trắc nghiệm (A, B, C, D)
export const quiz = (items, o) => K.quiz(items.map(([q, a, k, x], i) => { const t = (i * 3 + items[0][0].length) % a.length, b = [...a]; [b[t], b[k]] = [b[k], b[t]]; return [q, b, t, x]; }), o);

// ---------- 6 vùng kinh tế – xã hội (Nghị quyết 252/2025/QH15) ----------
export const RG = {
  bac: ['Trung du và miền núi phía Bắc', '#7cb46b', ['Lai Châu', 'Điện Biên', 'Sơn La', 'Lào Cai', 'Tuyên Quang', 'Cao Bằng', 'Lạng Sơn', 'Thái Nguyên', 'Phú Thọ']],
  hong: ['Đồng bằng sông Hồng', '#f0a35e', ['Hà Nội', 'Hải Phòng', 'Quảng Ninh', 'Bắc Ninh', 'Hưng Yên', 'Ninh Bình']],
  btb: ['Bắc Trung Bộ', '#e9d15c', ['Thanh Hoá', 'Nghệ An', 'Hà Tĩnh', 'Quảng Trị', 'Huế']],
  ntb: ['Duyên hải Nam Trung Bộ và Tây Nguyên', '#d98ab5', ['Đà Nẵng', 'Quảng Ngãi', 'Gia Lai', 'Đắk Lắk', 'Khánh Hoà', 'Lâm Đồng']],
  dnb: ['Đông Nam Bộ', '#8f9ddb', ['TP. Hồ Chí Minh', 'Đồng Nai', 'Tây Ninh']],
  cl: ['Đồng bằng sông Cửu Long', '#66c0b4', ['Đồng Tháp', 'Vĩnh Long', 'Cần Thơ', 'An Giang', 'Cà Mau']],
};
export const VNF = Object.fromEntries(Object.values(RG).flatMap(([, c, t]) => t.map(p => [p, c])));   // tô màu theo vùng
export const fillR = (k, c) => Object.fromEntries(RG[k][2].map(p => [p, c || RG[k][1]]));
export const ALL = c => Object.fromEntries(Object.keys(VNF).map(p => [p, c]));
// tô màu theo bậc: {tỉnh: màu} từ [[màu, 'Tỉnh A,Tỉnh B'], …]
export const lv = L => Object.fromEntries(L.flatMap(([c, t]) => t.split(',').map(p => [p.trim(), c])));
export const RL = [[104.2, 22.4, 'TRUNG DU VÀ|MIỀN NÚI PHÍA BẮC', '', 13], [107.6, 20.5, 'ĐB. SÔNG HỒNG', '', 13], [104.4, 18.6, 'BẮC|TRUNG BỘ', '', 13], [106.6, 13.7, 'NAM TRUNG BỘ', '', 13], [105.4, 11.9, 'ĐÔNG NAM BỘ', '', 13], [104.2, 9.3, 'ĐB. SÔNG|CỬU LONG', '', 13]];
export const provs = (ks, f = 15, skip = []) => ks.flatMap(k => RG[k][2]).filter(p => !skip.includes(p)).map(p => [VNG.ct[p][0], VNG.ct[p][1], p, '', f]);
const NB = [[107.5, 23.3, 'TRUNG QUỐC', '', 15], [102.6, 19.6, 'LÀO', '', 15], [102.2, 16, 'THÁI LAN', '', 15], [105, 12.7, 'CAMBODIA', '', 13]];
export const V = (o = {}) => { const vb = o.vb || VNG.b, [a, b, c, d] = vb; const nb = o.nb === 0 ? [] : NB.filter(z => z[0] - .8 > a && z[0] + .8 < b && z[1] - .4 > c && z[1] + .4 < d); return K.map(VNG, { rivers: o.rivers ?? 0, ...(o.vb ? { k: 1.32 } : {}), ...o, lbl: [...(o.lbl || []), ...nb, ...(o.vb === VB.ntb ? [[111.75, 15.85, 'QĐ. Hoàng Sa|(TP. Đà Nẵng, Việt Nam)', 'v', 13], [111.4, 13.4, 'BIỂN ĐÔNG', 'w', 20]] : [])] }); };
export const VB = { bac: [101.9, 107.6, 19.6, 23.8], hong: [104.7, 108.7, 19.4, 22.3], btb: [102.4, 109.6, 15.7, 20.9], ntb: [105, 113, 10.2, 17.3], dnb: [104.9, 109, 8.5, 12.5], cl: [103, 107.4, 8.1, 11.35], bacbo: [101.6, 110, 18.8, 23.6], nam: [102.6, 110.4, 8, 13] };

// hai biểu đồ tròn cạnh nhau trong một hình (bán kính có thể khác nhau khi quy mô khác nhau)
export const duo = (A, B, parts, { r1 = 118, r2 = 118, c = [], mid = ['', ''] } = {}) => { const C = c.length ? c : ['#003399', '#ffcc00', '#d8372e', '#2f9e6e', '#9b6bd3'], svg = s => s.replace(/^<svg class="ct" viewBox="0 0 (\S+) (\S+)">/, '').replace(/<\/svg>$/, ''); const one = (t, k, r, m) => svg(K.donut({ t, parts: parts.map(p => [p[0], p[k]]), c: C, w: 430, r, mid: m, lg: false })); const y = 480, n = parts.length, per = n > 3 ? 2 : n; return `<svg class="ct" viewBox="0 0 860 ${y + Math.ceil(n / per) * 30}"><g transform="translate(0 ${20 + 160 - r1})">${one(A, 1, r1, mid[0])}</g><g transform="translate(430 ${20 + 160 - r2})">${one(B, 2, r2, mid[1])}</g>${parts.map((p, i) => `<rect x="${40 + (i % per) * 800 / per}" y="${y - 12 + Math.floor(i / per) * 30}" width="16" height="16" rx="3" fill="${C[i]}"/><text x="${64 + (i % per) * 800 / per}" y="${y + 1 + Math.floor(i / per) * 30}" class="ct-l">${p[0]}</text>`).join('')}</svg>`; };
export function deck(n, title, slides, o = {}) {
  const src = ['SGK Địa lí 12 (KNTT), tái bản lần thứ hai, có chỉnh lí, bổ sung', ...(o.src || [])];
  const PL = (o.pool || '').split(' ').filter(Boolean); slides.forEach((s, i) => { if (s.co && [5, 8].includes((s.body.match(/class="card co/g) || []).length)) s.body = s.body.replace(/<\/div>$/, K.X.fig(s.px || PL[(i * 5 + 2) % PL.length], 'cellp') + '</div>'); });
  const d = K.deck(n, title, slides, src, { g: 12, theme: TH[PART(n)], set: { h: o.h, pool: (o.pool || '').split(' ').filter(Boolean) }, game: o.game });
  d.sources = d.sources.map(s => s.replace(/^Ảnh: .*/, 'Ảnh: Wikimedia Commons (tác giả, giấy phép ghi dưới từng ảnh)'));
  return d;
}
