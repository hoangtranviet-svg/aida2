// AIDA 2.0 – màu slide lớp 11 theo quốc kì/biểu trưng của quốc gia, khu vực trong bài.
// n: màu chính (chữ tiêu đề, thẻ đậm); n2: màu chính nhạt hơn; y: chữ nổi trên nền đậm; b/bt: nền và chữ của nhãn nhấn; r: màu thứ ba; l: nền nhạt;
// st: dải màu cờ; c: màu biểu đồ thay cho xanh, vàng, xanh nhạt; f: cờ hiện trên slide
const W = { n: '#0b4a80', n2: '#1877b8', y: '#9be4ff', b: '#0e86b8', bt: '#fff', r: '#b4540a', l: '#e6f2fa', st: ['#0b4a80', '#19a3d6', '#f2a900'], c: ['#0b5c9e', '#f2a900', '#2f93c4'], f: [] };
const UN = { ...W, n: '#1b5b97', n2: '#4a90d9', y: '#cfe8ff', b: '#4a90d9', st: ['#4a90d9', '#ffffff', '#4a90d9'], c: ['#2a6fb5', '#f2a900', '#5897d3'], f: ['un'] };
const LA = { n: '#0b5d3b', n2: '#1b8a58', y: '#ffd84d', b: '#ffcf33', bt: '#143a28', r: '#ce1126', l: '#e8f5ec', st: ['#0b7a4b', '#ffcf33', '#ce1126'], c: ['#0b7a4b', '#f5b800', '#3a9469'], m: 3, f: ['br', 'mx', 'ar', 'cl', 'co', 'pe', 'cu'] };
const BR = { n: '#00652a', n2: '#009739', y: '#ffe14a', b: '#fedd00', bt: '#012169', r: '#012169', l: '#e6f6ea', st: ['#009739', '#fedd00', '#012169'], c: ['#009739', '#f2c500', '#3a5fc4'], f: ['br'] };
const DE = { n: '#1d1d22', n2: '#45454f', y: '#ffce00', b: '#ffce00', bt: '#1d1d22', r: '#c40000', l: '#f6f1e2', st: ['#1d1d22', '#dd0000', '#ffce00'], c: ['#33333b', '#f0b900', '#dd3a33'], f: ['de'] };
const AS = { n: '#0a3d91', n2: '#1f62c9', y: '#ffe45c', b: '#f9d900', bt: '#0a2f70', r: '#e2263a', l: '#e8effc', st: ['#0a3d91', '#e2263a', '#f9d900'], c: ['#0a4bb0', '#f2b600', '#e2263a'], f: ['asean', 'vn'] };
const WA = { n: '#0b5a33', n2: '#15864f', y: '#ffe0a3', b: '#c8102e', bt: '#fff', r: '#22252b', l: '#f3f1e4', st: ['#0b7a42', '#ffffff', '#c8102e'], c: ['#0b7a42', '#d9a13b', '#c8102e'], m: 3, f: ['tr', 'ir', 'sa', 'ae', 'qa', 'iq'] };
const US = { n: '#0a2a5e', n2: '#1f4fa0', y: '#ffc2c9', b: '#b31942', bt: '#fff', r: '#b31942', l: '#eaf0f9', st: ['#0a3161', '#ffffff', '#b31942'], c2t: '#fff', c: ['#0a3a7d', '#b31942', '#5c87c9'], f: ['us'] };
const RU = { n: '#0b3488', n2: '#1c57c9', y: '#ffd0ca', b: '#d52b1e', bt: '#fff', r: '#d52b1e', l: '#eaf0fb', st: ['#ffffff', '#0039a6', '#d52b1e'], c2t: '#fff', c: ['#0039a6', '#d52b1e', '#5f86d6'], f: ['ru'] };
const JP = { n: '#8c0a26', n2: '#bc002d', y: '#ffe1e6', b: '#bc002d', bt: '#fff', r: '#2b2b33', l: '#fbeef0', st: ['#ffffff', '#bc002d', '#ffffff'], c: ['#bc002d', '#f4b3be', '#5d6070'], f: ['jp'] };
const CN = { n: '#a1140e', n2: '#d8281c', y: '#ffe45c', b: '#ffde00', bt: '#7d0d08', r: '#ee1c25', l: '#fdf1e4', st: ['#de2910', '#ffde00', '#de2910'], c: ['#cc2015', '#f2b600', '#c9683a'], f: ['cn'] };
const AU = { n: '#012169', n2: '#1c48b4', y: '#cfe0ff', b: '#e4002b', bt: '#fff', r: '#e4002b', l: '#e9eefb', st: ['#012169', '#ffffff', '#e4002b'], c2t: '#fff', c: ['#0a3392', '#d8042b', '#5f86d6'], f: ['au'] };
const ZA = { n: '#005c37', n2: '#007f4c', y: '#ffc94a', b: '#ffb81c', bt: '#17251d', r: '#e03c31', l: '#e9f5ee', st: ['#e03c31', '#007749', '#001489'], c: ['#007749', '#f5a800', '#3553c4'], f: ['za'] };
const OF = { 4: UN, 6: LA, 7: LA, 8: BR, 10: DE, 11: AS, 12: AS, 13: AS, 14: AS, 15: WA, 16: WA, 17: WA, 18: US, 19: US, 20: RU, 21: RU, 22: RU, 23: JP, 24: JP, 25: JP, 26: CN, 27: CN, 28: CN, 29: AU, 30: ZA, 31: ZA };
export const themeOf = n => OF[n] || W;
