// Bài 18 (DL10.B18) – Quy luật địa đới và phi địa đới: nội dung trò chơi “Phá án 4 hồ sơ” và mục Thảo luận.
// Bốn hồ sơ bám theo video khởi động “Bản tin Địa cầu 24h – Truy tìm thủ phạm” và giáo án lớp học đảo ngược.
export const B18 = 'DL10.B18';

// ba thẻ nghi phạm (màu trùng với thẻ giấy phát cho các nhóm và với video)
export const SUSPECTS = {
  r: { name: 'Mặt Trời & vĩ độ', short: 'Vĩ độ', emoji: '🔴', color: '#c8102e' },
  g: { name: 'Độ cao địa hình', short: 'Độ cao', emoji: '🟢', color: '#1d7a4f' },
  b: { name: 'Biển & lục địa', short: 'Biển – lục địa', emoji: '🔵', color: '#1f5fbf' },
};

// Mỗi câu: t = 'mc' (chọn 1), 'tf' (đúng/sai), 'sus' (chọn thẻ nghi phạm, có thể nhiều thẻ).
// Câu 'sus' là “kết luận hồ sơ”, được nhân đôi điểm.
export const CASES = [
  {
    id: 'h1', no: 1, title: 'Chuyến bay xuyên đới', place: 'Từ Xích đạo bay thẳng lên Bắc Cực', law: 'Quy luật địa đới', icon: '✈️',
    story: 'Một chuyến bay cất cánh từ đường Xích đạo, bay thẳng lên Bắc Cực. Bên dưới, cảnh vật đổi liên tục: rừng rậm nóng ẩm, đồng cỏ xa van, biển cát vàng, rừng lá rộng, rừng lá kim bạt ngàn, rêu và địa y… cuối cùng chỉ còn băng trắng. Nhiệt kế trên máy bay cứ giảm mãi.',
    verdict: 'Thủ phạm là 🔴 Mặt Trời & vĩ độ. Trái Đất hình cầu nên góc nhập xạ giảm dần từ Xích đạo về hai cực, lượng bức xạ nhận được giảm theo. Các thành phần tự nhiên và cảnh quan vì thế thay đổi có quy luật theo vĩ độ: đó là quy luật địa đới.',
    qs: [
      { t: 'mc', q: 'Bay từ Xích đạo lên Bắc Cực, thứ tự cảnh quan nào sau đây đúng?',
        a: ['Rừng mưa nhiệt đới → xa van → hoang mạc → rừng lá rộng ôn đới → rừng lá kim → đài nguyên → băng tuyết', 'Rừng mưa nhiệt đới → rừng lá kim → xa van → hoang mạc → đài nguyên → băng tuyết', 'Xa van → rừng mưa nhiệt đới → đài nguyên → hoang mạc → rừng lá kim → băng tuyết', 'Hoang mạc → rừng mưa nhiệt đới → rừng lá rộng → xa van → đài nguyên → băng tuyết'], k: 0,
        x: 'Đi từ Xích đạo về cực, nhiệt độ giảm dần nên các đới cảnh quan nối tiếp nhau theo đúng thứ tự trong video: rừng mưa nhiệt đới → xa van → hoang mạc → rừng lá rộng → rừng lá kim (tai-ga) → đài nguyên → băng tuyết.' },
      { t: 'mc', q: 'Vì sao nhiệt độ trên máy bay giảm dần khi bay về phía cực?',
        a: ['Góc nhập xạ giảm dần từ Xích đạo về cực nên lượng bức xạ Mặt Trời nhận được giảm', 'Càng về cực, Trái Đất càng ở xa Mặt Trời hơn rất nhiều', 'Càng về cực, địa hình càng cao', 'Càng về cực, diện tích biển và đại dương càng lớn'], k: 0,
        x: 'Khoảng cách tới Mặt Trời gần như không đổi giữa các vĩ độ. Điều quyết định là góc chiếu của tia sáng: tia xiên ở vùng cực trải trên diện tích lớn hơn nên mỗi đơn vị diện tích nhận ít nhiệt hơn (đúng như Bước 1 của mô hình 3D).' },
      { t: 'mc', q: 'Mỗi bán cầu có mấy đới gió chính (Mậu dịch, Tây ôn đới, Đông cực)?', a: ['3', '2', '6', '7'], k: 0,
        x: 'Mỗi bán cầu có 3 đới gió chính, cả Trái Đất có 6 đới gió. Sự phân bố các đai khí áp và đới gió cũng là biểu hiện của quy luật địa đới.' },
      { t: 'tf', q: 'Đúng hay sai: Nguyên nhân của quy luật địa đới là sự phân bố lục địa và đại dương trên Trái Đất.', k: false,
        x: 'Sai. Nguyên nhân của quy luật địa đới là dạng hình cầu của Trái Đất và bức xạ Mặt Trời. Sự phân bố lục địa – đại dương là nguyên nhân của quy luật phi địa đới.' },
      { t: 'sus', q: 'Kết luận hồ sơ: ai là thủ phạm “vẽ” nên các dải cảnh quan nối tiếp nhau từ Xích đạo đến cực?', k: ['r'],
        x: 'Chỉ có 🔴 Mặt Trời & vĩ độ. Chuyến bay đi dọc kinh tuyến, chỉ có vĩ độ thay đổi.' },
    ],
  },
  {
    id: 'h2', no: 2, title: 'Tuyết ở Xích đạo', place: 'Núi Ki-li-man-gia-rô, Tan-da-ni-a (≈ 3° vĩ Nam)', law: 'Quy luật đai cao (phi địa đới)', icon: '🏔️',
    story: 'Tin báo khẩn từ châu Phi: dưới chân núi Ki-li-man-gia-rô là đồng cỏ xa van nóng bức, đàn voi đi tìm nước, chỉ cách Xích đạo hơn 300 km. Nhưng trên đỉnh núi cao 5 895 m lại phủ băng tuyết trắng xoá.',
    verdict: 'Thủ phạm là 🟢 Độ cao địa hình. Lên cao nhiệt độ giảm khoảng 0,6 °C/100 m, độ ẩm và lượng mưa cũng thay đổi, nên đất và thực vật phân thành các vành đai theo độ cao: đó là quy luật đai cao, một biểu hiện của quy luật phi địa đới.',
    qs: [
      { t: 'mc', q: 'Chân núi ở độ cao 1 000 m có nhiệt độ 25 °C. Biết nhiệt độ giảm khoảng 0,6 °C/100 m, ở độ cao 5 000 m nhiệt độ khoảng bao nhiêu?', a: ['1 °C', '5 °C', '−5 °C', '13 °C'], k: 0,
        x: 'Chênh lệch độ cao 4 000 m = 40 lần 100 m → giảm 40 × 0,6 = 24 °C. Nhiệt độ còn 25 − 24 = 1 °C. Gần đỉnh (5 895 m) nhiệt độ xuống dưới 0 °C nên có băng tuyết.' },
      { t: 'mc', q: 'Nguyên nhân hình thành quy luật đai cao là',
        a: ['nhiệt độ giảm theo độ cao, cùng với sự thay đổi độ ẩm và lượng mưa ở miền núi', 'góc nhập xạ giảm dần khi lên cao', 'càng lên cao càng gần Mặt Trời nên càng lạnh', 'càng lên cao càng xa biển nên càng khô'], k: 0,
        x: 'Không khí loãng hơn khi lên cao nên giữ nhiệt kém, nhiệt độ giảm; độ ẩm, lượng mưa cũng thay đổi theo độ cao. Lên cao thực ra gần Mặt Trời hơn một chút nhưng không đáng kể.' },
      { t: 'tf', q: 'Đúng hay sai: Biểu hiện rõ nhất của quy luật đai cao là sự phân bố các vành đai đất và thực vật theo độ cao.', k: true,
        x: 'Đúng. Đây là biểu hiện được nêu trong SGK (Bước 3 của mô hình 3D: các vành đai trên ngọn núi).' },
      { t: 'mc', q: 'Hiện tượng nào sau đây cũng do thủ phạm “độ cao địa hình” gây ra?', a: ['Đà Lạt trồng được rau, hoa ôn đới', 'Rừng mưa nhiệt đới quanh lưu vực Công-gô', 'Hoang mạc Tác-la-ma-can nằm sâu trong lục địa', 'Đài nguyên ở ven Bắc Băng Dương'], k: 0,
        x: 'Đà Lạt ở độ cao khoảng 1 500 m nên khí hậu mát quanh năm, trồng được rau, hoa ôn đới: biểu hiện của quy luật đai cao.' },
      { t: 'sus', q: 'Kết luận hồ sơ: ai là thủ phạm làm có tuyết ngay gần Xích đạo?', k: ['g'],
        x: 'Chỉ có 🟢 Độ cao địa hình. Chân núi và đỉnh núi gần như cùng vĩ độ, chỉ khác độ cao.' },
    ],
  },
  {
    id: 'h3', no: 3, title: 'Thám hiểm vĩ tuyến 40°B', place: 'Từ bờ biển châu Á vào hoang mạc Tác-la-ma-can', law: 'Quy luật địa ô (phi địa đới)', icon: '🧭',
    story: 'Một đoàn thám hiểm đi dọc vĩ tuyến 40°B. Ngày thứ nhất: rừng cây xanh tốt, mưa khá nhiều. Ngày thứ năm: thảo nguyên mênh mông. Ngày thứ mười: hoang mạc Tác-la-ma-can, mưa chưa đến 100 mm/năm. Suốt chặng đường, vĩ độ gần như không đổi.',
    verdict: 'Thủ phạm là 🔵 Biển & lục địa. Càng xa biển, hơi ẩm từ đại dương đưa vào càng ít nên khí hậu càng khô; cảnh quan đổi từ rừng → thảo nguyên → hoang mạc theo kinh độ: đó là quy luật địa ô, một biểu hiện của quy luật phi địa đới.',
    qs: [
      { t: 'mc', q: 'Vì sao cùng vĩ độ 40°B mà vùng ven biển là rừng, còn sâu trong lục địa là hoang mạc?',
        a: ['Càng xa biển, hơi ẩm từ biển đưa vào càng ít nên khí hậu càng khô', 'Càng vào sâu trong lục địa càng gần Xích đạo', 'Càng vào sâu, góc nhập xạ càng lớn', 'Vùng sâu trong lục địa có nhiều rừng hơn nên hút hết hơi nước'], k: 0,
        x: 'Gió ẩm từ biển suy yếu dần khi vào sâu nội địa; thêm các dãy núi chắn gió nên vùng trung tâm lục địa rất khô.' },
      { t: 'tf', q: 'Đúng hay sai: Quy luật địa ô là sự thay đổi có quy luật của các thành phần tự nhiên và cảnh quan theo kinh độ.', k: true,
        x: 'Đúng. Địa ô = thay đổi theo kinh độ (từ bờ đại dương vào trung tâm lục địa).' },
      { t: 'mc', q: 'Ở Bắc Mỹ, dọc vĩ tuyến 40°B từ tây sang đông, thứ tự cảnh quan nào đúng?', a: ['Rừng → hoang mạc, bán hoang mạc → thảo nguyên → rừng', 'Rừng → rừng → rừng → rừng', 'Hoang mạc → rừng → đài nguyên → rừng', 'Băng tuyết → rừng lá kim → thảo nguyên → hoang mạc'], k: 0,
        x: 'Đây chính là mặt cắt ở Bước 4 của mô hình 3D: hai bờ đại dương ẩm có rừng, vào sâu bên trong khô dần thành thảo nguyên, bán hoang mạc.' },
      { t: 'mc', q: 'Hiện tượng nào sau đây là biểu hiện của quy luật địa ô?', a: ['Cảnh quan thay đổi từ bờ Đông sang bờ Tây của một lục địa ở cùng vĩ độ', 'Băng tuyết phủ trên đỉnh núi Hi-ma-lay-a', 'Đài nguyên phân bố ở vùng gần cực', 'Nhiệt độ trung bình năm giảm dần từ Xích đạo về cực'], k: 0,
        x: 'Thay đổi theo kinh độ ở cùng vĩ độ là địa ô. Băng tuyết trên núi là đai cao; đài nguyên và nhiệt độ giảm về cực là địa đới.' },
      { t: 'sus', q: 'Kết luận hồ sơ: ai là thủ phạm làm cảnh vật đổi khác dù không đổi vĩ độ?', k: ['b'],
        x: 'Chỉ có 🔵 Biển & lục địa. Vĩ độ không đổi nên loại 🔴; đoàn đi trên đồng bằng, thảo nguyên nên không phải 🟢.' },
    ],
  },
  {
    id: 'h4', no: 4, title: 'Mùa đông ở xứ nhiệt đới', place: 'Sa Pa, Lào Cai (≈ 1 500 m)', law: 'Nhiều quy luật cùng tác động', icon: '❄️',
    story: 'Phóng viên đứng ở Sa Pa: sáng nay nhiệt độ xuống dưới 0 °C, băng giá phủ trắng ruộng bậc thang, có năm còn có tuyết rơi. Người dân đốt lửa sưởi, che chắn cho trâu bò. Trong khi đó, Việt Nam lại nằm trọn trong vùng nhiệt đới.',
    verdict: 'Có nhiều thủ phạm cùng lúc! Nền chung của Việt Nam là nhiệt đới (🔴 địa đới). Nhưng 🟢 độ cao ≈ 1 500 m làm Sa Pa lạnh hơn đồng bằng khoảng 9 °C, và 🔵 gió mùa Đông Bắc (hình thành do sự chênh lệch nhiệt giữa lục địa Á – Âu và đại dương) mang không khí lạnh xuống miền Bắc. Các quy luật không tách rời mà cùng tác động lên một nơi.',
    qs: [
      { t: 'mc', q: 'Việt Nam nằm hoàn toàn trong vùng nội chí tuyến nên có nền nhiệt cao. Đây là biểu hiện của quy luật nào?', a: ['Quy luật địa đới', 'Quy luật đai cao', 'Quy luật địa ô', 'Không phải quy luật nào'], k: 0,
        x: 'Vị trí theo vĩ độ quyết định nền nhiệt đới của nước ta: quy luật địa đới.' },
      { t: 'mc', q: 'Cùng một buổi sáng, Hà Nội (gần mực nước biển) 12 °C. Sa Pa cao khoảng 1 500 m thì nhiệt độ khoảng bao nhiêu?', a: ['3 °C', '9 °C', '−3 °C', '12 °C'], k: 0,
        x: '1 500 m = 15 lần 100 m → giảm 15 × 0,6 = 9 °C. Nhiệt độ còn 12 − 9 = 3 °C. Gặp đợt rét đậm, Sa Pa xuống dưới 0 °C.' },
      { t: 'mc', q: 'Yếu tố nào làm miền Bắc nước ta có một mùa đông lạnh dù nằm trong vùng nhiệt đới?', a: ['Gió mùa Đông Bắc mang không khí lạnh từ phương Bắc xuống', 'Gió Mậu dịch thổi quanh năm', 'Góc nhập xạ ở miền Bắc rất nhỏ quanh năm', 'Miền Bắc nằm xa biển'], k: 0,
        x: 'Gió mùa Đông Bắc hoạt động từ khoảng tháng 11 đến tháng 4 là nguyên nhân chính của mùa đông lạnh ở miền Bắc.' },
      { t: 'tf', q: 'Đúng hay sai: Sa Pa và Đà Lạt cao gần bằng nhau nhưng Sa Pa có mùa đông lạnh hơn, chủ yếu vì Sa Pa ở vĩ độ cao hơn và chịu ảnh hưởng mạnh của gió mùa Đông Bắc.', k: true,
        x: 'Đúng. Hai nơi có cùng “thủ phạm độ cao”, nhưng Sa Pa còn chịu thêm gió mùa Đông Bắc và nằm xa Xích đạo hơn. Đây là ví dụ cho thấy các quy luật cùng tác động.' },
      { t: 'sus', q: 'Kết luận hồ sơ: những thủ phạm nào gây ra những ngày băng giá ở Sa Pa? (Chọn tất cả thẻ đúng)', k: ['g', 'b'],
        x: 'Đáp án: 🟢 Độ cao địa hình + 🔵 Biển & lục địa (gió mùa Đông Bắc). 🔴 Vĩ độ tạo ra nền nhiệt đới, tức là lí do lẽ ra Sa Pa phải ấm, nên không phải thủ phạm gây lạnh.' },
    ],
  },
];

export const QCOUNT = CASES.reduce((n, c) => n + c.qs.length, 0);
export const QTIME = 25; // giây mỗi câu
// điểm: đúng 100 (kết luận hồ sơ 200) + thưởng thời gian tối đa 50 + thưởng chuỗi đúng liên tiếp 10/câu (tối đa 50)
export const MAXSCORE = CASES.reduce((n, c) => n + c.qs.reduce((m, q) => m + (q.t === 'sus' ? 200 : 100) + 50 + 50, 0), 0);
export const rankOf = p => p >= .9 ? ['Thám tử trưởng', '🕵️'] : p >= .7 ? ['Thám tử kì cựu', '🔎'] : p >= .4 ? ['Thanh tra địa lí', '📋'] : ['Thám tử tập sự', '🧩'];

// thuật ngữ của bài: đếm trong bình luận để HS tự kiểm tra tiêu chí “≥ 2 thuật ngữ”
export const TERMS = ['quy luật địa đới', 'phi địa đới', 'địa ô', 'đai cao', 'góc nhập xạ', 'bức xạ', 'vĩ độ', 'kinh độ', 'vòng đai nhiệt', 'đai khí áp', 'đới gió', 'đới khí hậu', 'đới cảnh quan', 'thảm thực vật', 'lục địa', 'đại dương', 'độ cao', 'dạng hình cầu', 'hình cầu', 'nội lực', 'gió mùa'];
export function termsIn(text) {
  const t = ' ' + String(text || '').toLowerCase().replace(/\s+/g, ' ') + ' ';
  const hit = TERMS.filter(w => t.includes(w));
  // “quy luật địa đới” đã chứa “địa đới”, “hình cầu” nằm trong “dạng hình cầu”: bỏ trùng
  return hit.filter(w => !hit.some(o => o !== w && o.includes(w)));
}
export const words = text => String(text || '').trim().split(/\s+/).filter(Boolean).length;

// Hai chủ đề thảo luận theo giáo án
export const TOPICS = [
  {
    id: 't1', when: 'Trước giờ học', title: 'Trái Đất phẳng lì', kind: 'text', gate: true,
    q: 'Giả sử Trái Đất vẫn hình cầu và vẫn quay quanh Mặt Trời như hiện nay, nhưng toàn bộ bề mặt là đất liền bằng phẳng: không có đại dương, không có núi. Khi đó thiên nhiên Trái Đất sẽ thay đổi như thế nào? Quy luật nào vẫn còn, quy luật nào biến mất? Vì sao?',
    hint: 'Gợi ý: Điều gì tạo ra các đới tự nhiên? Điều gì làm cho cùng một vĩ độ mà nơi này là rừng, nơi kia là hoang mạc? Điều gì làm đỉnh núi lạnh hơn chân núi?',
    task: ['Đăng 1 bình luận chính (60–120 từ): trả lời câu hỏi, dùng ≥ 2 thuật ngữ của bài và ≥ 1 dẫn chứng từ mô hình 3D hoặc SGK.', 'Viết 1 phản hồi cho bình luận của một bạn: “Mình đồng ý / chưa đồng ý vì… Mình bổ sung…”.'],
    rubric: [
      { d: 'Trả lời đúng trọng tâm', max: 3, lv: ['Chỉ rõ quy luật nào còn, quy luật nào mất và nêu đúng nguyên nhân', 'Đúng một phần, nguyên nhân chưa rõ', 'Sai hoặc lạc đề'] },
      { d: 'Dùng thuật ngữ, dẫn chứng', max: 3, lv: ['≥ 2 thuật ngữ đúng + ≥ 1 dẫn chứng từ mô hình/SGK', 'Có thuật ngữ nhưng thiếu dẫn chứng', 'Không có'] },
      { d: 'Phản hồi bạn', max: 3, lv: ['Có lí do, bổ sung hoặc phản biện có cơ sở', 'Chung chung (“đồng ý”, “hay quá”)', 'Không phản hồi'] },
      { d: 'Đúng hạn, văn hoá', max: 1, lv: ['Đúng hạn, ngôn ngữ lịch sự', 'Muộn ≤ 12 giờ', 'Muộn hơn / thiếu tôn trọng'] },
    ],
  },
  {
    id: 't2', when: 'Sau giờ học', title: 'Thợ săn quy luật', kind: 'photo', gate: false,
    q: 'Em hãy “săn” một hiện tượng tự nhiên ở Việt Nam (tự chụp hoặc tìm ảnh, ghi nguồn) và giải thích bằng quy luật của Bài 18.',
    hint: 'Ví dụ: rừng thông và rau ôn đới ở Đà Lạt, băng giá ở Mẫu Sơn, ruộng bậc thang Mù Cang Chải, rừng ngập mặn ven biển, các vành đai thực vật trên Phan-xi-păng…',
    task: ['Đăng 1 ảnh hiện tượng tự nhiên ở Việt Nam kèm 3 câu trả lời: Hiện tượng gì? Quy luật nào? Vì sao?', 'Bình luận cho ít nhất 1 bài “săn” của bạn: đồng ý, bổ sung hoặc chỉ ra quy luật khác cũng đang tác động.'],
  },
];
export const LAWS = ['Quy luật địa đới', 'Quy luật đai cao (phi địa đới)', 'Quy luật địa ô (phi địa đới)', 'Nhiều quy luật cùng tác động'];
