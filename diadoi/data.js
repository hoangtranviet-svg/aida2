// Nội dung bài học: Bài 16 và Bài 18, Địa lí 10 (Kết nối tri thức)
// Muốn sửa chữ, thầy chỉ cần sửa trong tệp này.
const PARTS = [
  { id: 1, name: 'Quy luật địa đới' },
  { id: 2, name: 'Quy luật phi địa đới' },
  { id: 3, name: 'Thử thách' }
];

const STEPS = [
  {
    id: 'goc-nhap-xa', part: 1, short: 'Nguyên nhân',
    title: 'Vì sao có quy luật địa đới?',
    lead: 'Trái Đất hình cầu nên góc nhập xạ giảm dần từ Xích đạo về hai cực. Bức xạ Mặt Trời giảm theo, kéo mọi thành phần tự nhiên thay đổi theo vĩ độ.',
    note: 'Khái niệm: quy luật địa đới là sự thay đổi có quy luật của tất cả các thành phần địa lí và cảnh quan địa lí theo vĩ độ, từ Xích đạo về hai cực.',
    try: 'Kéo thanh vĩ độ và quan sát vệt sáng trên mặt đất: cùng một chùm tia, càng gần cực vệt sáng càng loãng.',
    ctrl: [
      { type: 'range', id: 'phi', label: 'Vĩ độ', min: -90, max: 90, step: 1, val: 45 },
      { type: 'seg', id: 'day', label: 'Ngày trong năm', val: '0', opts: [['0', '21/3 và 23/9'], ['23.44', '22/6'], ['-23.44', '22/12']] }
    ],
    src: 'NASA Earth Observatory, Climate and Earth’s Energy Budget. Kích thước và khoảng cách Mặt Trời không theo tỉ lệ.'
  },
  {
    id: 'vong-dai-nhiet', part: 1, short: 'Vòng đai nhiệt',
    title: 'Các vòng đai nhiệt',
    lead: 'Từ Xích đạo về cực có bốn loại vòng đai nhiệt. Ranh giới là các đường đẳng nhiệt nên uốn lượn, không trùng khít với vĩ tuyến.',
    try: 'Chỉ vào một vòng đai trên quả cầu, hoặc chọn trong danh sách.',
    items: [
      { id: 'nong', name: 'Vòng đai nóng', color: '#ff5a3c', at: [8, 20], info: 'Nằm giữa hai đường đẳng nhiệt năm +20 °C của hai bán cầu, khoảng từ 30°B đến 30°N.' },
      { id: 'onhoa', name: 'Vòng đai ôn hoà', color: '#ffc531', at: [46, 20], info: 'Nằm giữa đường đẳng nhiệt năm +20 °C và đường đẳng nhiệt +10 °C của tháng nóng nhất, khoảng 30° đến 60° ở cả hai bán cầu.' },
      { id: 'lanh', name: 'Vòng đai lạnh', color: '#5cc3f0', at: [67, 20], info: 'Nằm giữa đường đẳng nhiệt +10 °C và 0 °C của tháng nóng nhất, ở các vĩ độ cận cực của hai bán cầu.' },
      { id: 'bang', name: 'Vòng đai băng giá vĩnh cửu', color: '#eef6ff', at: [82, 20], info: 'Bao quanh hai cực. Nhiệt độ quanh năm dưới 0 °C.' }
    ],
    src: 'SGK Địa lí 10 Kết nối tri thức, Bài 18. Ranh giới trên mô hình được vẽ khái quát.'
  },
  {
    id: 'dai-khi-ap', part: 1, short: 'Đai khí áp',
    title: 'Bảy đai khí áp và ba vòng hoàn lưu',
    lead: 'Các đai áp cao và áp thấp nằm xen kẽ, đối xứng qua đai áp thấp xích đạo. Không khí bốc lên ở đai áp thấp và hạ xuống ở đai áp cao.',
    try: 'Theo dõi mũi tên chạy trong mặt cắt khí quyển, rồi chọn từng đai để xem cơ chế.',
    ctrl: [{ type: 'seg', id: 'cells', label: 'Mặt cắt hoàn lưu', val: '1', opts: [['1', 'Hiện'], ['0', 'Ẩn']] }],
    items: [
      { id: 'xd', name: 'Áp thấp xích đạo (0°)', color: '#2f7de1', at: [0, 0], info: 'Nhiệt lực: mặt đất nóng quanh năm, không khí nở ra và bốc lên mạnh, gây mưa nhiều. Đây là nhánh lên của vòng hoàn lưu Hát-lây (Hadley).' },
      { id: 'ct', name: 'Áp cao cận chí tuyến (khoảng 30°)', color: '#e5322d', at: [30, 0], info: 'Động lực: không khí từ Xích đạo di chuyển trên cao rồi hạ xuống, bị nén và khô. Nhiều hoang mạc lớn nằm ở vĩ độ này.' },
      { id: 'od', name: 'Áp thấp ôn đới (khoảng 60°)', color: '#2f7de1', at: [60, 0], info: 'Động lực: không khí từ áp cao cận chí tuyến và áp cao cực gặp nhau rồi bị đẩy lên.' },
      { id: 'cuc', name: 'Áp cao cực (90°)', color: '#e5322d', at: [86, 0], info: 'Nhiệt lực: không khí rất lạnh, nặng, co lại và hạ xuống.' }
    ],
    src: 'NOAA JetStream, Global Atmospheric Circulations; Met Office. Độ cao khí quyển đã phóng đại nhiều lần.'
  },
  {
    id: 'doi-gio', part: 1, short: 'Đới gió',
    title: 'Các đới gió chính trên Trái Đất',
    lead: 'Gió thổi từ áp cao về áp thấp và bị lệch hướng do Trái Đất tự quay: lệch phải ở bán cầu Bắc, lệch trái ở bán cầu Nam.',
    try: 'Tắt lực Cô-ri-ô-lít để so sánh hướng gió khi không bị lệch.',
    ctrl: [{ type: 'seg', id: 'cor', label: 'Lực Cô-ri-ô-lít', val: '1', opts: [['1', 'Bật'], ['0', 'Tắt']] }],
    items: [
      { id: 'md', name: 'Gió Mậu dịch', color: '#ff7a3c', at: [16, -30], info: 'Thổi từ áp cao cận chí tuyến về áp thấp xích đạo. Hướng đông bắc ở bán cầu Bắc, đông nam ở bán cầu Nam. Tính chất chung là khô.' },
      { id: 'tod', name: 'Gió Tây ôn đới', color: '#5fd38a', at: [45, -30], info: 'Thổi từ áp cao cận chí tuyến về áp thấp ôn đới. Hướng tây là chủ yếu: tây nam ở bán cầu Bắc, tây bắc ở bán cầu Nam. Độ ẩm cao, gây mưa nhiều.' },
      { id: 'dc', name: 'Gió Đông cực', color: '#6cc8ff', at: [73, -30], info: 'Thổi từ áp cao cực về áp thấp ôn đới. Hướng đông bắc ở bán cầu Bắc, đông nam ở bán cầu Nam. Rất lạnh và khô.' }
    ],
    src: 'NOAA JetStream, Global Atmospheric Circulations. Khi tắt lực Cô-ri-ô-lít, mô hình giữ nguyên các đai khí áp để dễ so sánh hướng gió.'
  },
  {
    id: 'doi-khi-hau', part: 1, short: 'Đới khí hậu',
    title: 'Bảy đới khí hậu ở mỗi bán cầu',
    lead: 'Nhiệt độ, khí áp, gió và mưa đều phân bố theo vĩ độ, nên khí hậu cũng thay đổi thành các đới từ Xích đạo về cực.',
    try: 'Chỉ vào bất kì điểm nào trên quả cầu để biết điểm đó thuộc đới nào.',
    items: [
      { id: 'k1', name: 'Xích đạo', color: '#d7263d', at: [2, 20], lat: '0° – 5°', info: 'Nóng ẩm quanh năm, mưa nhiều, biên độ nhiệt năm rất nhỏ.' },
      { id: 'k2', name: 'Cận xích đạo', color: '#f0592b', at: [7.5, 20], lat: '5° – 10°', info: 'Nóng quanh năm, có một mùa mưa và một mùa khô.' },
      { id: 'k3', name: 'Nhiệt đới', color: '#f9a03f', at: [17, 20], lat: '10° – 23,5°', info: 'Có kiểu nhiệt đới lục địa và nhiệt đới gió mùa. Phần lớn Việt Nam thuộc đới này, kiểu nhiệt đới gió mùa.' },
      { id: 'k4', name: 'Cận nhiệt', color: '#f4d35e', at: [32, 20], lat: '23,5° – 40°', info: 'Có kiểu cận nhiệt lục địa, cận nhiệt địa trung hải và các kiểu ẩm hơn ở ven đại dương.' },
      { id: 'k5', name: 'Ôn đới', color: '#63b56b', at: [52, 20], lat: '40° – 66,5°', info: 'Có kiểu ôn đới lục địa, ôn đới hải dương và ôn đới gió mùa. Bốn mùa rõ rệt.' },
      { id: 'k6', name: 'Cận cực', color: '#5aa9d6', at: [70, 20], lat: '66,5° – 74,5°', info: 'Mùa đông dài và rất lạnh, mùa hạ ngắn.' },
      { id: 'k7', name: 'Cực', color: '#dfeaf5', at: [82, 20], lat: '74,5° – 90°', info: 'Lạnh giá quanh năm, mưa rất ít và chủ yếu là tuyết.' }
    ],
    src: 'Bài 10 và Bài 18, Địa lí 10 Kết nối tri thức. Giới hạn vĩ độ là khái quát, trên bản đồ thật các đới uốn theo lục địa và đại dương.'
  },
  {
    id: 'tham-thuc-vat-va-dat', part: 1, short: 'Thực vật và đất',
    title: 'Thảm thực vật và nhóm đất từ Xích đạo về cực',
    lead: 'Khí hậu thay đổi theo vĩ độ nên thảm thực vật và đất cũng xếp thành đới. Mô hình là một lát cắt đi từ Xích đạo (bên trái) đến cực (bên phải).',
    try: 'Kéo để di chuyển, lăn chuột để phóng to, giữ chuột phải để xoay. Bấm một khu vực để xem gần. Mặt trước cho thấy phẫu diện đất.',
    ctrl: [{ type: 'range', id: 'go', label: 'Đi từ Xích đạo về cực', min: 0, max: 9, step: 0.01, val: 0 }],
    items: [
      { id: 'v0', name: 'Rừng nhiệt đới ẩm', color: '#1f7a3d', soil: 'Đất đỏ vàng nhiệt đới', info: 'Nóng ẩm quanh năm, cây nhiều tầng tán. Mưa nhiều rửa trôi mạnh nên tầng mùn mỏng.' },
      { id: 'v1', name: 'Xa van và rừng thưa', color: '#c9a83c', soil: 'Đất đỏ, nâu đỏ xa van', info: 'Có mùa khô dài: cỏ cao, cây thấp mọc rải rác, tán dẹt hình ô.' },
      { id: 'v2', name: 'Hoang mạc và bán hoang mạc', color: '#e3bd7c', soil: 'Đất xám hoang mạc và bán hoang mạc', info: 'Nằm dưới áp cao cận chí tuyến, rất ít mưa. Cây chịu hạn, đất nghèo mùn.' },
      { id: 'v3', name: 'Rừng và cây bụi lá cứng', color: '#8a9a4a', soil: 'Đất đỏ nâu rừng và cây bụi lá cứng', info: 'Khí hậu cận nhiệt địa trung hải: hạ khô nóng, đông ẩm. Lá nhỏ, cứng để giảm thoát nước.' },
      { id: 'v4', name: 'Rừng cận nhiệt ẩm', color: '#3f8f52', soil: 'Đất đỏ vàng cận nhiệt ẩm', info: 'Thường ở bờ đông lục địa, có gió mùa và mưa mùa hạ.' },
      { id: 'v5', name: 'Thảo nguyên ôn đới', color: '#b9b552', soil: 'Đất đen thảo nguyên ôn đới', info: 'Khí hậu ôn đới lục địa nửa khô hạn. Rễ cỏ phân huỷ chậm tạo tầng mùn dày, đất rất phì nhiêu.' },
      { id: 'v6', name: 'Rừng lá rộng và rừng hỗn hợp', color: '#c0752f', soil: 'Đất nâu, xám rừng lá rộng ôn đới', info: 'Khí hậu ôn đới hải dương và chuyển tiếp. Cây rụng lá vào mùa đông.' },
      { id: 'v7', name: 'Rừng lá kim', color: '#22584a', soil: 'Đất pốt dôn', info: 'Khí hậu ôn đới lục địa lạnh. Đất chua, có tầng rửa trôi màu xám trắng rất rõ.' },
      { id: 'v8', name: 'Đài nguyên', color: '#93a58a', soil: 'Đất đài nguyên', info: 'Khí hậu cận cực lục địa. Rêu, địa y, cây bụi lùn mọc trên lớp đất đóng băng.' },
      { id: 'v9', name: 'Hoang mạc lạnh', color: '#e6f1fa', soil: 'Băng tuyết phủ quanh năm', info: 'Khí hậu cực. Hầu như không có thực vật.' }
    ],
    src: 'Bài 16, Địa lí 10 Kết nối tri thức. Lát cắt là sơ đồ khái quát, bề rộng các đới không theo tỉ lệ.'
  },
  {
    id: 'nguyen-nhan-phi-dia-doi', part: 2, short: 'Nguyên nhân',
    title: 'Cùng vĩ độ, vì sao thiên nhiên khác nhau?',
    lead: 'Bề mặt Trái Đất chia thành lục địa, đại dương và núi cao. Nguồn năng lượng bên trong Trái Đất tạo ra sự phân chia ấy, làm nhiệt ẩm không còn phân bố đều theo vĩ độ.',
    note: 'Khái niệm: quy luật phi địa đới là quy luật phân bố của các thành phần địa lí và cảnh quan không phụ thuộc vào sự phân bố theo vĩ độ của bức xạ Mặt Trời. Biểu hiện: quy luật địa ô và quy luật đai cao.',
    try: 'So sánh ba nơi cùng nằm gần vĩ tuyến 30°B, rồi kéo thanh trượt để phóng đại địa hình.',
    ctrl: [
      { type: 'range', id: 'ex', label: 'Phóng đại địa hình', min: 0, max: 100, step: 1, val: 55 },
      { type: 'seg', id: 'lo', label: 'Lớp phủ', val: '0', opts: [['0', 'Ảnh vệ tinh'], ['1', 'Lục địa và đại dương']] }
    ],
    items: [
      { id: 'cairo', name: 'Cai-rô (30°B)', color: '#e9b44c', at: [30, 31.2], info: 'Rìa hoang mạc Xa-ha-ra: chỉ khoảng 25 mm mưa mỗi năm. Áp cao cận chí tuyến thống trị.' },
      { id: 'lhasa', name: 'La-sa (30°B)', color: '#9ad0f5', at: [29.7, 91.1], info: 'Trên cao nguyên Tây Tạng, cao khoảng 3650 m. Nhiệt độ trung bình năm chỉ khoảng 8 °C dù cùng vĩ độ với Cai-rô: tác động của độ cao.' },
      { id: 'sh', name: 'Thượng Hải (31°B)', color: '#5fd38a', at: [31.2, 121.5], info: 'Ven Thái Bình Dương, gió mùa mang ẩm vào: khoảng 1100 – 1200 mm mưa mỗi năm. Tác động của biển.' },
      { id: 'andes', name: 'Dãy An-đét', color: '#f28f79', at: [-15, -72], info: 'Dãy núi chạy theo hướng kinh tuyến, chắn gió: hai sườn đông và tây có thiên nhiên rất khác nhau.' }
    ],
    src: 'Ảnh Trái Đất: NASA Blue Marble. Độ cao địa hình lấy từ bản đồ độ cao toàn cầu và đã phóng đại.'
  },
  {
    id: 'dia-o', part: 2, short: 'Quy luật địa ô',
    title: 'Quy luật địa ô: thay đổi theo kinh độ',
    lead: 'Càng xa biển, độ ẩm càng giảm; các dãy núi chạy theo hướng kinh tuyến còn chặn gió ẩm. Vì vậy thảm thực vật thay đổi từ tây sang đông.',
    note: 'Biểu hiện rõ nhất: sự thay đổi các kiểu thảm thực vật theo kinh độ.',
    try: 'Kéo để di chuyển, lăn chuột để phóng to đúng chỗ con trỏ, giữ chuột phải để xoay. Bấm một khu vực để bay tới xem gần.',
    ctrl: [{ type: 'range', id: 'lon', label: 'Kinh độ', min: -124, max: -75, step: 0.5, val: -117 }],
    items: [
      { id: 'o0', name: 'Rừng lá kim ven biển', color: '#1f6b4a', lon: [-124.3, -120.5], mm: 1000, rain: 'khoảng 1000 mm', info: 'Gió ẩm từ Thái Bình Dương gặp núi ven biển, bị đẩy lên cao và gây mưa ở sườn đón gió.' },
      { id: 'o1', name: 'Hoang mạc và bán hoang mạc', color: '#dcae6b', lon: [-120.5, -111.5], mm: 200, rain: 'khoảng 200 mm', info: 'Bồn địa Lớn nằm khuất sau dãy Xi-ê-ra Nê-va-đa: hiệu ứng bóng mưa làm khí hậu khô hạn.' },
      { id: 'o2', name: 'Rừng núi Rốc-ki', color: '#2f7d5b', lon: [-111.5, -105], mm: 600, rain: 'khoảng 600 mm', info: 'Địa hình cao đón thêm ẩm và lạnh hơn nên rừng lá kim xuất hiện trở lại. Địa ô và đai cao cùng tác động ở đây.' },
      { id: 'o3', name: 'Thảo nguyên cỏ thấp', color: '#cdbb63', lon: [-105, -100], mm: 400, rain: 'khoảng 400 mm', info: 'Nằm trong bóng mưa của dãy Rốc-ki, xa cả hai đại dương. Cỏ chỉ cao đến mắt cá chân.' },
      { id: 'o4', name: 'Thảo nguyên cỏ cao', color: '#9fae45', lon: [-100, -93.5], mm: 750, rain: 'khoảng 750 mm', info: 'Càng về phía đông càng ẩm nhờ hơi nước từ vịnh Mê-hi-cô. Có loài cỏ cao gần 2,5 m.' },
      { id: 'o5', name: 'Rừng lá rộng', color: '#b5652a', lon: [-93.5, -74.3], mm: 1050, rain: 'khoảng 1050 mm', info: 'Đủ ẩm từ vịnh Mê-hi-cô và Đại Tây Dương nên rừng lá rộng ôn đới phát triển.' }
    ],
    src: 'Ảnh vệ tinh: NASA Blue Marble. Các kiểu thảo nguyên: US National Park Service. Lượng mưa là giá trị khái quát cho từng ô; độ cao đã phóng đại.'
  },
  {
    id: 'dai-cao', part: 2, short: 'Quy luật đai cao',
    title: 'Quy luật đai cao: thay đổi theo độ cao',
    lead: 'Lên cao 100 m, nhiệt độ giảm trung bình khoảng 0,6 °C; độ ẩm và lượng mưa cũng thay đổi. Thực vật và đất vì thế xếp thành các vành đai theo độ cao.',
    note: 'Biểu hiện rõ nhất: sự phân bố các vành đai đất và thực vật theo độ cao.',
    try: 'Kéo thanh độ cao để “leo núi” và so sánh ba ngọn núi ở ba vĩ độ.',
    ctrl: [
      { type: 'seg', id: 'mt', label: 'Chọn núi', val: 'cap', opts: [['cap', 'Cáp-ca'], ['hls', 'Hoàng Liên Sơn'], ['kili', 'Ki-li-man-gia-rô']] },
      { type: 'range', id: 'alt', label: 'Độ cao', min: 0, max: 100, step: 0.5, val: 35 }
    ],
    items: [],
    src: ''
  },
  {
    id: 'viet-nam', part: 2, short: 'Liên hệ Việt Nam',
    title: 'Hai quy luật cùng tác động ở Việt Nam',
    lead: 'Việt Nam nằm trong đới nóng, nhưng miền Bắc vẫn có mùa đông lạnh. Các quy luật địa đới và phi địa đới diễn ra đồng thời, và từng nơi có quy luật chiếm ưu thế.',
    try: 'Chỉ vào từng địa điểm để tìm quy luật đang chi phối.',
    items: [
      { id: 'hn', name: 'Hà Nội', color: '#e5322d', at: [21, 105.8], info: 'Gió mùa Đông Bắc xuất phát từ áp cao Xi-bia tràn về, các cánh cung ở Đông Bắc mở ra như phễu hút gió. Tháng 1 trung bình chỉ khoảng 16 – 17 °C. Đây là yếu tố phi địa đới.' },
      { id: 'hcm', name: 'TP. Hồ Chí Minh', color: '#ff9d3c', at: [10.8, 106.7], info: 'Gần Xích đạo và hầu như không chịu ảnh hưởng của gió mùa Đông Bắc: nóng quanh năm, tháng 1 vẫn khoảng 26 °C. Tính địa đới thể hiện rõ.' },
      { id: 'fan', name: 'Phan-xi-păng', color: '#9ad0f5', at: [22.3, 103.8], info: 'Cao 3143 m, từ 2600 m trở lên đã có khí hậu ôn đới trên núi. Đây là biểu hiện của quy luật đai cao.' },
      { id: 'ts', name: 'Dãy Trường Sơn', color: '#5fd38a', at: [16.5, 107], info: 'Cùng vĩ độ nhưng hai sườn đông và tây có mùa mưa, mùa khô lệch nhau vì dãy núi chắn gió: phân hoá theo hướng đông – tây.' }
    ],
    compare: [
      ['Thay đổi theo', 'Vĩ độ', 'Kinh độ và độ cao'],
      ['Nguồn năng lượng', 'Bức xạ Mặt Trời', 'Năng lượng bên trong Trái Đất'],
      ['Biểu hiện', 'Vòng đai nhiệt, đai khí áp, đới gió, đới khí hậu, đới đất và thực vật', 'Địa ô, đai cao'],
      ['Ý nghĩa', 'Bố trí cây trồng, vật nuôi và mùa vụ hợp với từng đới', 'Khai thác thế mạnh riêng của từng vùng, từng độ cao']
    ],
    src: 'SGK Địa lí 10 Kết nối tri thức, Bài 18, phần Vận dụng.'
  },
  { id: 'thu-thach', part: 3, short: 'Trả lời câu hỏi', title: 'Thử thách: ai hiểu bài nhất?', quiz: true }
];

const MOUNTAINS = {
  cap: {
    name: 'Sườn tây dãy Cáp-ca', lat: 'khoảng 43°B', base: 0, top: 3600, t0: 14, shape: [1.25, 0.34, 7],
    belts: [
      { to: 500, name: 'Rừng lá cứng', soil: 'Đất đỏ nâu', c: '#7d8f3f', veg: 'broad' },
      { to: 1200, name: 'Rừng hỗn hợp', soil: 'Đất nâu', c: '#b0702f', veg: 'mixed' },
      { to: 1600, name: 'Rừng lá kim', soil: 'Đất pốt dôn', c: '#1f5b46', veg: 'conifer' },
      { to: 2000, name: 'Đồng cỏ núi', soil: 'Đất đồng cỏ núi', c: '#a5bf52', veg: 'grass' },
      { to: 2800, name: 'Địa y và cây bụi', soil: 'Đất sơ đẳng xen lẫn đá', c: '#8b8578', veg: 'lichen' },
      { to: 9999, name: 'Băng tuyết', soil: '', c: '#f4f9ff', veg: 'none' }
    ],
    src: 'Hình 16.3, Bài 16, Địa lí 10 Kết nối tri thức. Nhiệt độ tính theo mức giảm 0,6 °C/100 m từ khoảng 14 °C ở chân núi. Hình khối núi là mô phỏng.'
  },
  hls: {
    name: 'Hoàng Liên Sơn', lat: 'khoảng 22°B', base: 0, top: 3143, t0: 24, shape: [1.05, 0.42, 9],
    belts: [
      { to: 650, name: 'Nhiệt đới gió mùa', soil: 'Đất phù sa, đất feralit', c: '#2f8a45', veg: 'tropic' },
      { to: 2600, name: 'Cận nhiệt đới gió mùa trên núi', soil: 'Đất feralit có mùn, đất mùn', c: '#4c7f3a', veg: 'subtrop' },
      { to: 9999, name: 'Ôn đới gió mùa trên núi', soil: 'Đất mùn thô', c: '#8a9468', veg: 'lichen' }
    ],
    src: 'Ba đai cao của Việt Nam theo chương trình Địa lí 12 (ranh giới miền Bắc, 600 – 700 m được lấy là 650 m). Nhiệt độ tính từ khoảng 24 °C ở chân núi. Hình khối núi là mô phỏng.'
  },
  kili: {
    name: 'Núi Ki-li-man-gia-rô', lat: 'khoảng 3°N', base: 800, top: 5895, t0: 23, shape: [1.7, 0.16, 11],
    belts: [
      { to: 1800, name: 'Xa van và đất canh tác', soil: '', c: '#c3a243', veg: 'savanna' },
      { to: 2800, name: 'Rừng mưa trên núi', soil: '', c: '#1e6f3a', veg: 'tropic' },
      { to: 4000, name: 'Cây bụi và trảng cỏ núi cao', soil: '', c: '#8c9a52', veg: 'moor' },
      { to: 5000, name: 'Hoang mạc núi cao', soil: '', c: '#a08a70', veg: 'lichen' },
      { to: 9999, name: 'Băng tuyết và đá', soil: '', c: '#f4f9ff', veg: 'none' }
    ],
    src: 'NASA Earth Observatory, The Zones of Kilimanjaro; UNESCO. Nhiệt độ tính từ khoảng 23 °C ở độ cao 800 m. Hình khối núi là mô phỏng.'
  }
};

const QUIZ = [
  { q: 'Nguyên nhân chính tạo nên quy luật địa đới là gì?', a: ['Trái Đất hình cầu làm góc nhập xạ thay đổi theo vĩ độ', 'Sự phân chia lục địa và đại dương', 'Độ cao địa hình thay đổi giữa các vùng', 'Hoạt động của núi lửa và động đất'], ok: 0, why: 'Dạng cầu của Trái Đất làm góc nhập xạ, và do đó lượng bức xạ, giảm dần từ Xích đạo về hai cực.', step: 'goc-nhap-xa' },
  { q: 'Ngày 21/3, ở vĩ độ 60°B, góc nhập xạ lúc giữa trưa là bao nhiêu?', a: ['60°', '30°', '45°', '90°'], ok: 1, why: 'Ngày 21/3 Mặt Trời lên thiên đỉnh ở Xích đạo, nên góc nhập xạ = 90° − 60° = 30°.', step: 'goc-nhap-xa' },
  { q: 'Đai khí áp nào nằm ở khoảng vĩ độ 30° của hai bán cầu?', a: ['Áp thấp xích đạo', 'Áp thấp ôn đới', 'Áp cao cận chí tuyến', 'Áp cao cực'], ok: 2, why: 'Không khí từ Xích đạo di chuyển trên cao rồi hạ xuống ở khoảng 30°, tạo thành áp cao cận chí tuyến.', step: 'dai-khi-ap' },
  { q: 'Ở bán cầu Bắc, gió Mậu dịch thổi theo hướng nào?', a: ['Tây nam', 'Tây bắc', 'Đông nam', 'Đông bắc'], ok: 3, why: 'Gió thổi từ khoảng 30°B về Xích đạo và lệch sang phải, thành hướng đông bắc.', step: 'doi-gio' },
  { q: 'Đất pốt dôn hình thành chủ yếu dưới thảm thực vật nào?', a: ['Rừng lá kim', 'Xa van', 'Thảo nguyên ôn đới', 'Rừng nhiệt đới ẩm'], ok: 0, why: 'Dưới rừng lá kim ở vùng ôn đới lạnh, đất chua và có tầng rửa trôi xám trắng: đất pốt dôn.', step: 'tham-thuc-vat-va-dat' },
  { q: 'Đi dọc vĩ tuyến 40°B ở Bắc Mĩ, thảm thực vật đổi từ hoang mạc sang thảo nguyên rồi rừng lá rộng. Đó là biểu hiện của quy luật nào?', a: ['Quy luật địa đới', 'Quy luật đai cao', 'Quy luật địa ô', 'Quy luật thống nhất và hoàn chỉnh'], ok: 2, why: 'Vĩ độ không đổi, chỉ kinh độ thay đổi: đó là quy luật địa ô.', step: 'dia-o' },
  { q: 'Chân núi có nhiệt độ 24 °C. Theo mức giảm 0,6 °C/100 m, ở độ cao 2500 m nhiệt độ khoảng bao nhiêu?', a: ['15 °C', '9 °C', '12 °C', '6 °C'], ok: 1, why: 'Lên 2500 m, nhiệt độ giảm 25 × 0,6 = 15 °C, còn khoảng 9 °C.', step: 'dai-cao' },
  { q: 'Vì sao miền Bắc nước ta nằm trong vùng nhiệt đới mà vẫn có mùa đông lạnh?', a: ['Vì góc nhập xạ mùa đông bằng 0°', 'Vì toàn bộ miền Bắc là núi cao', 'Vì chịu gió Tây ôn đới quanh năm', 'Vì chịu tác động mạnh của gió mùa Đông Bắc'], ok: 3, why: 'Gió mùa Đông Bắc cùng địa hình đón gió làm nhiệt độ hạ thấp: một biểu hiện phi địa đới.', step: 'viet-nam' }
];
