import { OBJ11 } from './bank11.js';
import { OBJ9 } from './obj9.js';
// Khung chương trình Địa lí 11 và 12 – SGK Kết nối tri thức với cuộc sống (NXB Giáo dục Việt Nam)
// Mỗi bài là một module. Học liệu: 'deck' = bài giảng slide trên web, 'lab' = mô hình 3D; chưa có thì để trống.
// tt17: ghi chú điều chỉnh theo Thông tư 17/2025/TT-BGDĐT (sửa đổi CT GDPT 2018) – cần đối chiếu văn bản gốc.

export const GRADES = {
  9: { name: 'Lớp 9', sub: 'Địa lí Việt Nam' },
  10: { name: 'Lớp 10', sub: 'Địa lí đại cương' },
  11: { name: 'Lớp 11', sub: 'Địa lí kinh tế – xã hội thế giới' },
  12: { name: 'Lớp 12', sub: 'Địa lí Việt Nam' },
};

// Lớp 9 – phân môn Địa lí, SGK Lịch sử và Địa lí 9 (Kết nối tri thức, bản chỉnh lí: 34 tỉnh, thành phố, 6 vùng)
const C9 = ['Chương 1 – Địa lí dân cư Việt Nam', 'Chương 2 – Địa lí các ngành kinh tế', 'Chương 3 – Địa lí các vùng kinh tế – xã hội', 'Biển, đảo – Kinh tế biển và bảo vệ môi trường biển, đảo'];
const L9 = [
  [1, 'Dân tộc và dân số', C9[0], { deck: '9-01' }],
  [2, 'Phân bố dân cư và các loại hình quần cư', C9[0], { deck: '9-02' }],
  [3, 'Lao động và việc làm', C9[0], { deck: '9-03' }],
  [4, 'Thực hành: Tìm hiểu vấn đề việc làm ở địa phương và phân hoá thu nhập theo vùng', C9[0], { deck: '9-04' }],
  [5, 'Nông nghiệp', C9[1], { deck: '9-05' }],
  [6, 'Lâm nghiệp và thuỷ sản', C9[1], { deck: '9-06' }],
  [7, 'Thực hành: Viết báo cáo về một mô hình sản xuất nông nghiệp có hiệu quả', C9[1], { deck: '9-07' }],
  [8, 'Công nghiệp', C9[1], { deck: '9-08' }],
  [9, 'Thực hành: Xác định một số hình thức tổ chức lãnh thổ công nghiệp ở nước ta', C9[1], { deck: '9-09' }],
  [10, 'Dịch vụ', C9[1], { deck: '9-10' }],
  [11, 'Thực hành: Tìm hiểu xu hướng phát triển ngành thương mại, du lịch', C9[1], { deck: '9-11' }],
  [12, 'Vùng Trung du và miền núi phía Bắc', C9[2], { deck: '9-12' }],
  [13, 'Vùng Đồng bằng sông Hồng', C9[2], { deck: '9-13' }],
  [14, 'Vùng Bắc Trung Bộ', C9[2], { deck: '9-14' }],
  [15, 'Thực hành: Tìm hiểu vấn đề phòng, chống thiên tai và ứng phó với biến đổi khí hậu ở vùng Bắc Trung Bộ', C9[2], { deck: '9-15' }],
  [16, 'Vùng Duyên hải Nam Trung Bộ và Tây Nguyên', C9[2], { deck: '9-16' }],
  [17, 'Vùng Đông Nam Bộ', C9[2], { deck: '9-17' }],
  [18, 'Thực hành: Phân tích ý nghĩa của việc tăng cường kết nối liên vùng đối với sự phát triển của vùng Đông Nam Bộ', C9[2], { deck: '9-18' }],
  [19, 'Vùng Đồng bằng sông Cửu Long', C9[2], { deck: '9-19' }],
  [20, 'Thực hành: Tìm hiểu về tác động của biến đổi khí hậu đối với vùng Đồng bằng sông Cửu Long', C9[2], { deck: '9-20' }],
  [21, 'Phát triển tổng hợp kinh tế và bảo vệ tài nguyên, môi trường biển, đảo', C9[3], { deck: '9-21' }],
];

const P11A = 'Phần một – Một số vấn đề về kinh tế – xã hội thế giới';
const R = r => 'Phần hai – ' + r;
const L11 = [
  [1, 'Sự khác biệt về trình độ phát triển kinh tế – xã hội của các nhóm nước', P11A],
  [2, 'Toàn cầu hoá và khu vực hoá kinh tế', P11A],
  [3, 'Thực hành: Tìm hiểu về cơ hội và thách thức của toàn cầu hoá, khu vực hoá kinh tế', P11A],
  [4, 'Một số tổ chức quốc tế và khu vực, an ninh toàn cầu', P11A],
  [5, 'Thực hành: Viết báo cáo về đặc điểm và biểu hiện của nền kinh tế tri thức', P11A],
  [6, 'Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội khu vực Mỹ La-tinh', R('Khu vực Mỹ La-tinh')],
  [7, 'Kinh tế khu vực Mỹ La-tinh', R('Khu vực Mỹ La-tinh')],
  [8, 'Thực hành: Viết báo cáo về tình hình phát triển kinh tế – xã hội ở Cộng hoà Liên bang Bra-xin', R('Khu vực Mỹ La-tinh')],
  [9, 'Liên minh châu Âu – một liên kết kinh tế khu vực lớn', R('Liên minh châu Âu (EU)'), { deck: '11-09' }],
  [10, 'Thực hành: Viết báo cáo về sự phát triển công nghiệp của Cộng hoà Liên bang Đức', R('Liên minh châu Âu (EU)')],
  [11, 'Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội khu vực Đông Nam Á', R('Khu vực Đông Nam Á'), { deck: '11-11' }],
  [12, 'Kinh tế khu vực Đông Nam Á', R('Khu vực Đông Nam Á')],
  [13, 'Hiệp hội các quốc gia Đông Nam Á (ASEAN)', R('Khu vực Đông Nam Á')],
  [14, 'Thực hành: Tìm hiểu hoạt động kinh tế đối ngoại của khu vực Đông Nam Á', R('Khu vực Đông Nam Á')],
  [15, 'Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội khu vực Tây Nam Á', R('Khu vực Tây Nam Á')],
  [16, 'Kinh tế khu vực Tây Nam Á', R('Khu vực Tây Nam Á')],
  [17, 'Thực hành: Viết báo cáo về vấn đề dầu khí của khu vực Tây Nam Á', R('Khu vực Tây Nam Á')],
  [18, 'Vị trí địa lí, điều kiện tự nhiên và dân cư Hoa Kỳ', R('Hợp chủng quốc Hoa Kỳ')],
  [19, 'Kinh tế Hoa Kỳ', R('Hợp chủng quốc Hoa Kỳ')],
  [20, 'Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Liên bang Nga', R('Liên bang Nga')],
  [21, 'Kinh tế Liên bang Nga', R('Liên bang Nga')],
  [22, 'Thực hành: Tìm hiểu về công nghiệp khai thác dầu khí của Liên bang Nga', R('Liên bang Nga')],
  [23, 'Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Nhật Bản', R('Nhật Bản')],
  [24, 'Kinh tế Nhật Bản', R('Nhật Bản')],
  [25, 'Thực hành: Viết báo cáo về hoạt động kinh tế đối ngoại của Nhật Bản', R('Nhật Bản')],
  [26, 'Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Trung Quốc', R('Cộng hoà Nhân dân Trung Hoa')],
  [27, 'Kinh tế Trung Quốc', R('Cộng hoà Nhân dân Trung Hoa')],
  [28, 'Thực hành: Viết báo cáo về sự thay đổi của kinh tế vùng duyên hải Trung Quốc', R('Cộng hoà Nhân dân Trung Hoa')],
  [29, 'Thực hành: Tìm hiểu về kinh tế Ô-xtrây-li-a', R('Ô-xtrây-li-a')],
  [30, 'Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Cộng hoà Nam Phi', R('Cộng hoà Nam Phi')],
  [31, 'Kinh tế Cộng hoà Nam Phi', R('Cộng hoà Nam Phi')],
];

const P1 = 'Phần 1 – Địa lí tự nhiên', P2 = 'Phần 2 – Địa lí dân cư', P3 = 'Phần 3 – Địa lí các ngành kinh tế', P4 = 'Phần 4 – Địa lí các vùng kinh tế – xã hội', P5 = 'Phần 5 – Địa lí địa phương';
// Lớp 12: theo SGK Địa lí 12 (KNTT) tái bản có chỉnh lí, bổ sung – 34 tỉnh, thành phố, 6 vùng kinh tế – xã hội
const L12 = [
  [1, 'Vị trí địa lí và phạm vi lãnh thổ', P1, { deck: '12-01' }],
  [2, 'Thiên nhiên nhiệt đới ẩm gió mùa', P1, { deck: '12-02' }],
  [3, 'Sự phân hoá đa dạng của thiên nhiên', P1, { deck: '12-03' }],
  [4, 'Thực hành: Viết báo cáo về sự phân hoá tự nhiên Việt Nam', P1, { deck: '12-04' }],
  [5, 'Vấn đề sử dụng hợp lí tài nguyên thiên nhiên và bảo vệ môi trường', P1, { deck: '12-05' }],
  [6, 'Thực hành: Tuyên truyền sử dụng hợp lí tài nguyên thiên nhiên hoặc bảo vệ môi trường ở địa phương', P1, { deck: '12-06' }],
  [7, 'Dân số Việt Nam', P2, { deck: '12-07' }],
  [8, 'Lao động và việc làm', P2, { deck: '12-08' }],
  [9, 'Đô thị hoá', P2, { deck: '12-09' }],
  [10, 'Thực hành: Viết báo cáo về một chủ đề dân cư ở Việt Nam', P2, { deck: '12-10' }],
  [11, 'Chuyển dịch cơ cấu kinh tế', P3, { deck: '12-11' }],
  [12, 'Vấn đề phát triển ngành nông nghiệp', P3, { deck: '12-12' }],
  [13, 'Vấn đề phát triển ngành lâm nghiệp và thuỷ sản', P3, { deck: '12-13' }],
  [14, 'Tổ chức lãnh thổ nông nghiệp', P3, { deck: '12-14' }],
  [15, 'Thực hành: Tìm hiểu vai trò, tình hình phát triển và chuyển dịch cơ cấu ngành nông nghiệp, lâm nghiệp và thuỷ sản', P3, { deck: '12-15' }],
  [16, 'Chuyển dịch cơ cấu ngành công nghiệp', P3, { deck: '12-16' }],
  [17, 'Một số ngành công nghiệp', P3, { deck: '12-17' }],
  [18, 'Một số hình thức tổ chức lãnh thổ công nghiệp', P3, { deck: '12-18' }],
  [19, 'Thực hành: Vẽ biểu đồ, nhận xét và giải thích tình hình phát triển ngành công nghiệp', P3, { deck: '12-19' }],
  [20, 'Vai trò, các nhân tố ảnh hưởng đến sự phát triển và phân bố các ngành dịch vụ', P3, { deck: '12-20' }],
  [21, 'Giao thông vận tải và bưu chính viễn thông', P3, { deck: '12-21' }],
  [22, 'Thương mại và du lịch', P3, { deck: '12-22' }],
  [23, 'Thực hành: Tìm hiểu sự phát triển một số ngành dịch vụ', P3, { deck: '12-23' }],
  [24, 'Khai thác thế mạnh ở Trung du và miền núi phía Bắc', P4, { deck: '12-24' }],
  [25, 'Phát triển kinh tế – xã hội ở Đồng bằng sông Hồng', P4, { deck: '12-25' }],
  [26, 'Thực hành: Tìm hiểu vấn đề phát triển kinh tế biển ở Đồng bằng sông Hồng', P4, { deck: '12-26' }],
  [27, 'Phát triển kinh tế – xã hội ở Bắc Trung Bộ', P4, { deck: '12-27' }],
  [28, 'Phát triển kinh tế – xã hội ở Duyên hải Nam Trung Bộ và Tây Nguyên (Nam Trung Bộ)', P4, { deck: '12-28' }],
  [29, 'Thực hành: Phân tích ý nghĩa của phát triển kinh tế – xã hội đối với quốc phòng, an ninh ở Duyên hải Nam Trung Bộ và Tây Nguyên (Nam Trung Bộ)', P4, { deck: '12-29' }],
  [30, 'Phát triển kinh tế – xã hội ở Đông Nam Bộ', P4, { deck: '12-30' }],
  [31, 'Sử dụng hợp lí tự nhiên để phát triển kinh tế ở Đồng bằng sông Cửu Long', P4, { deck: '12-31' }],
  [32, 'Thực hành: Viết báo cáo về biến đổi khí hậu ở Đồng bằng sông Cửu Long', P4, { deck: '12-32' }],
  [33, 'Phát triển kinh tế và đảm bảo quốc phòng, an ninh ở Biển Đông và các đảo, quần đảo', P4, { deck: '12-33' }],
  [34, 'Thực hành: Viết báo cáo tuyên truyền về bảo vệ chủ quyền biển, đảo của Việt Nam', P4, { deck: '12-34' }],
  [35, 'Thực hành: Tìm hiểu Địa lí địa phương', P5, { deck: '12-35' }],
];

// Bài 1 – 18 lớp 11: bài giảng web + liên kết học liệu (sinh bởi gen11.py)
const X11 = {"1": {"deck": "11-01", "links": {"ex": ["e01", "e02"], "atlas": "inc", "hsg": "11-01"}}, "2": {"deck": "11-02", "links": {"ex": ["e03"], "hsg": "11-01"}}, "3": {"deck": "11-03", "links": {"ex": ["e03"]}}, "4": {"deck": "11-04", "links": {"hsg": "11-01"}}, "5": {"deck": "11-05"}, "6": {"deck": "11-06", "links": {"ex": ["e04", "e05"], "atlas": "mlt", "hsg": "11-02"}}, "7": {"deck": "11-07", "links": {"ex": ["e06", "e07"], "atlas": "mlt", "hsg": "11-02"}}, "8": {"deck": "11-08", "links": {"ex": ["e08", "e09"], "atlas": "mlt", "hsg": "11-02"}}, "9": {"links": {"ex": ["e10", "e11"], "atlas": "eu", "hsg": "11-03"}}, "10": {"deck": "11-10", "links": {"ex": ["e12"], "atlas": "eu", "hsg": "11-03"}}, "11": {"links": {"ex": ["e13", "e14"], "atlas": "dna", "hsg": "11-04"}}, "12": {"deck": "11-12", "links": {"ex": ["e15", "e16", "e17"], "atlas": "dna", "sim": true, "hsg": "11-04"}}, "13": {"deck": "11-13", "links": {"atlas": "dna", "sim": true, "hsg": "11-04"}}, "14": {"deck": "11-14", "links": {"ex": ["e18", "e19"], "atlas": "dna", "hsg": "11-04"}}, "15": {"deck": "11-15", "links": {"ex": ["e20"], "atlas": "tna", "story": true, "hsg": "11-05"}}, "16": {"deck": "11-16", "links": {"ex": ["e21"], "atlas": "tna", "story": true, "hsg": "11-05"}}, "17": {"deck": "11-17", "links": {"atlas": "tna", "story": true, "hsg": "11-05"}}, "18": {"deck": "11-18", "links": {"ex": ["e01"], "atlas": "usa", "hsg": "11-06"}}, "19": {"deck": "11-19", "links": {"ex": ["e30"], "atlas": "usa", "hsg": "11-06"}}, "20": {"deck": "11-20", "links": {"hsg": "11-07"}}, "21": {"deck": "11-21", "links": {"ex": ["e22"], "hsg": "11-07"}}, "22": {"deck": "11-22", "links": {"ex": ["e23"], "hsg": "11-07"}}, "23": {"deck": "11-23", "links": {"hsg": "11-08"}}, "24": {"deck": "11-24", "links": {"ex": ["e24"], "hsg": "11-08"}}, "25": {"deck": "11-25", "links": {"hsg": "11-08"}}, "26": {"deck": "11-26", "links": {"ex": ["e29"], "hsg": "11-09"}}, "27": {"deck": "11-27", "links": {"ex": ["e25", "e26"], "hsg": "11-09"}}, "28": {"deck": "11-28", "links": {"hsg": "11-09"}}, "29": {"deck": "11-29", "links": {"ex": ["e27"], "hsg": "11-10"}}, "30": {"deck": "11-30", "links": {"ex": ["e28"], "hsg": "11-11"}}, "31": {"deck": "11-31", "links": {"ex": ["e31"], "hsg": "11-11"}}};
// bài giảng PowerPoint của GV (trình chiếu ảnh) gắn thêm vào module lớp 11: [id deck, nhãn]
const TD11 = {"20": [["11-20-p1", "Phần 1"]], "21": [["11-21-p1", "Phần 1 – Công nghiệp, nông nghiệp"], ["11-21-p2", "Phần 2 – Dịch vụ, vùng kinh tế"]], "23": [["11-23-p1", "Phần 1 – Vị trí, tự nhiên"], ["11-23-p2", "Phần 2 – Dân cư, xã hội"]], "24": [["11-24-p1", "Phần 1 – Tình hình phát triển"], ["11-24-p2", "Phần 2 – Các ngành kinh tế"]], "26": [["11-26-p1", "Phần 1 – Vị trí, tự nhiên"], ["11-26-p2", "Phần 2 – Dân cư, xã hội"]], "27": [["11-27-p1", "Phần 1 – Khái quát, nông nghiệp, công nghiệp"], ["11-27-p2", "Phần 2 – Dịch vụ"]]};
const build = (g, L) => L.map(([n, title, chap, x = {}]) => ({ code: `DL${g}.B${String(n).padStart(2, '0')}`, grade: g, bai: `Bài ${n}`, title, chap, lab: null, deck: null, ...x, ...(g === 11 ? X11[n] || {} : {}), ...(g === 11 && TD11[n] ? { tdecks: TD11[n] } : {}) }));
export const MODULES_9 = build(9, L9);
export const MODULES_11 = build(11, L11);
export const MODULES_12 = build(12, L12);

// Yêu cầu cần đạt (CT GDPT 2018) – đang mã hoá dần theo từng bài khi có học liệu
export const OBJ_11_12 = {
  ...OBJ11,
  ...OBJ9,
  'DL11.11.01': 'Phân tích được ảnh hưởng của vị trí địa lí, điều kiện tự nhiên và tài nguyên thiên nhiên đến phát triển kinh tế – xã hội của khu vực Đông Nam Á.',
  'DL11.11.02': 'Phân tích được tác động của các đặc điểm dân cư, xã hội tới phát triển kinh tế – xã hội của khu vực Đông Nam Á.',
  'DL11.11.03': 'Sử dụng được bản đồ để xác định vị trí, phạm vi lãnh thổ và các quốc gia của khu vực Đông Nam Á.',
};
