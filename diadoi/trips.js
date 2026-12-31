// Nội dung và ảnh thực địa của từng chặng trong Hành trình.
// photo: ground = ranh giới mặt đất (0 dưới, 1 trên), sway = độ lay của cây cỏ, sky = phía trên mức này mây trôi, fx = hiệu ứng thời tiết
const TRIPS = {
  sea: {
    title: 'Từ Thái Bình Dương vào sâu trong lục địa',
    zones: [
      { rows: [['Khí hậu', 'Gió ẩm từ đại dương gặp núi ven biển, sương mù và mưa nhiều.'], ['Thực vật', 'Cây lá kim cao lớn, xanh quanh năm nhờ đủ ẩm.'], ['Vì sao', 'Ở ngay sát biển và ở sườn đón gió.']] },
      { rows: [['Khí hậu', 'Khô hạn: núi phía tây đã chặn gần hết hơi ẩm.'], ['Thực vật', 'Cây bụi thấp, lá nhỏ, mọc thưa, để lộ mặt đất.'], ['Vì sao', 'Nằm khuất gió sau dãy Xi-ê-ra Nê-va-đa: bóng mưa.']] },
      { rows: [['Khí hậu', 'Lạnh và ẩm hơn vùng thấp hai bên nhờ địa hình cao.'], ['Thực vật', 'Rừng lá kim trên sườn, đồng cỏ và tuyết ở gần đỉnh.'], ['Vì sao', 'Địa ô và đai cao cùng tác động ở một nơi.']] },
      { rows: [['Khí hậu', 'Nửa khô hạn, mưa thất thường.'], ['Thực vật', 'Cỏ thấp mọc thành cụm, gần như không có cây gỗ.'], ['Vì sao', 'Trong bóng mưa của dãy Rốc-ki, xa cả hai đại dương.']] },
      { rows: [['Khí hậu', 'Ẩm dần lên về phía đông.'], ['Thực vật', 'Cỏ cao, dày, phủ kín mặt đất.'], ['Con người', 'Đất đen giàu mùn: nhiều nơi đã thành vùng trồng ngô, lúa mì, đậu tương.']] },
      { rows: [['Khí hậu', 'Mưa đều và nhiều, bốn mùa rõ rệt.'], ['Thực vật', 'Sồi, phong, dẻ: rụng lá vào mùa đông.'], ['Vì sao', 'Nhận ẩm từ vịnh Mê-hi-cô và Đại Tây Dương.']] }
    ]
  },
  cap: {
    title: 'Leo sườn tây dãy Cáp-ca',
    zones: [
      { rows: [['Khí hậu', 'Cận nhiệt, ấm nhờ gần Biển Đen.'], ['Thực vật', 'Rừng lá cứng, cây giữ lá xanh.'], ['Đất', 'Đất đỏ nâu.']] },
      { rows: [['Khí hậu', 'Mát hơn, mưa nhiều ở sườn đón gió từ Biển Đen.'], ['Thực vật', 'Cây lá rộng mọc xen cây lá kim.'], ['Đất', 'Đất nâu.']] },
      { rows: [['Khí hậu', 'Lạnh, ẩm, mùa đông tuyết dày.'], ['Thực vật', 'Rừng lá kim: tán hình nón giúp tuyết trượt xuống.'], ['Đất', 'Đất pốt dôn, chua, nghèo dinh dưỡng.']] },
      { rows: [['Khí hậu', 'Mùa ấm ngắn, gió mạnh, cây gỗ khó tồn tại.'], ['Thực vật', 'Đồng cỏ núi, nhiều hoa vào mùa hạ.'], ['Con người', 'Bãi chăn thả gia súc trong mùa hạ.']] },
      { rows: [['Khí hậu', 'Rất lạnh, có tuyết phần lớn năm.'], ['Thực vật', 'Địa y và cây bụi thấp bám sát mặt đất để tránh gió.'], ['Đất', 'Đất sơ đẳng xen lẫn đá.']] },
      { rows: [['Khí hậu', 'Nhiệt độ thấp, tuyết tích tụ thành băng hà.'], ['Thực vật', 'Hầu như không có.'], ['Ý nghĩa', 'Băng tan là nguồn nước của sông suối dưới chân núi.']] }
    ]
  },
  hls: {
    title: 'Leo dãy Hoàng Liên Sơn',
    zones: [
      { rows: [['Khí hậu', 'Mùa hạ nóng, nhiệt độ trung bình các tháng mùa hạ trên 25 °C.'], ['Thực vật', 'Rừng nhiệt đới; nay phần lớn là ruộng lúa, nương và rừng trồng.'], ['Đất', 'Đất phù sa ở thung lũng, đất feralit ở đồi thấp.']] },
      { rows: [['Khí hậu', 'Mát mẻ, không tháng nào trên 25 °C, mưa và độ ẩm tăng.'], ['Thực vật', 'Rừng cận nhiệt lá rộng; lên cao rêu và địa y phủ kín thân cây.'], ['Đất', 'Đất feralit có mùn, lên cao là đất mùn.']] },
      { rows: [['Khí hậu', 'Quanh năm dưới 15 °C, mùa đông có thể dưới 5 °C.'], ['Thực vật', 'Đỗ quyên, lãnh sam, thiết sam và trúc lùn.'], ['Đất', 'Chủ yếu là đất mùn thô.']] }
    ]
  },
  kili: {
    title: 'Leo núi Ki-li-man-gia-rô',
    zones: [
      { rows: [['Khí hậu', 'Nóng, có mùa khô kéo dài.'], ['Thực vật', 'Xa van cỏ và cây keo tán dẹt; phía cao hơn là nương rẫy.'], ['Con người', 'Trồng cà phê, ngô, đậu trên đất núi lửa.']] },
      { rows: [['Khí hậu', 'Ẩm nhất trên núi: mây và mưa tập trung ở đai này.'], ['Thực vật', 'Rừng thường xanh nhiều tầng, dây leo, rêu và dương xỉ.'], ['Ý nghĩa', 'Rừng giữ nước cho cả vùng chân núi.']] },
      { rows: [['Khí hậu', 'Mát lạnh, hay có sương mù.'], ['Thực vật', 'Cây bụi thạch nam và cây cúc thân gỗ khổng lồ.'], ['Thích nghi', 'Lá khô không rụng mà bọc quanh thân để giữ ấm.']] },
      { rows: [['Khí hậu', 'Rất khô, ngày nắng gắt, đêm đóng băng.'], ['Thực vật', 'Chỉ còn rêu, địa y và vài bụi cỏ.'], ['Đất', 'Đá và tro núi lửa lộ trên mặt.']] },
      { rows: [['Khí hậu', 'Nhiệt độ trung bình dưới 0 °C dù chỉ cách Xích đạo khoảng 330 km.'], ['Cảnh quan', 'Vách băng đứng trên nền đá núi lửa.'], ['Cần biết', 'Các vùng băng này đang thu hẹp nhanh.']] }
    ]
  }
};

const PHOTOS = {
  sea0: { cap: 'Rừng lá kim trong sương mù ven Thái Bình Dương, bang Ca-li-pho-ni-a', credit: 'Ảnh: Z3lvs, CC0', ground: .36, sway: .0026, fx: 'fog', focus: [.5, .66] },
  sea1: { cap: 'Cây bụi ngải trên đất khô; phía xa là dãy Xi-ê-ra Nê-va-đa đã chặn gió ẩm', credit: 'Ảnh: Cục Cá và Động vật hoang dã Hoa Kỳ (USFWS), phạm vi công cộng', ground: .4, sway: .0014, sky: .54, fx: 'dust' },
  sea2: { cap: 'Rừng lá kim và đỉnh núi còn tuyết, Vườn quốc gia Núi Rốc-ki, bang Cô-lô-ra-đô', credit: 'Ảnh: Cole Schubert, Cục Địa chất Hoa Kỳ (USGS), phạm vi công cộng', ground: .42, sway: .0014, sky: .74 },
  sea3: { cap: 'Đồng cỏ thấp, thưa ở Cô-man-chi, bang Cô-lô-ra-đô', credit: 'Ảnh: Cục Công viên Quốc gia Hoa Kỳ (NPS)', ground: .42, sway: .002, sky: .5, fx: 'dust' },
  sea4: { cap: 'Thảo nguyên cỏ cao ở vùng đồi Phlin, bang Can-dớt', credit: 'Ảnh: Lưu trữ Quốc gia Hoa Kỳ (NARA), phạm vi công cộng', ground: .3, sway: .0026, sky: .74, fx: 'seeds' },
  sea5: { cap: 'Rừng sồi, phong mùa thu ở Vườn quốc gia Shenandoah, bang Vơ-gi-ni-a', credit: 'Ảnh: Vườn quốc gia Shenandoah (NPS), phạm vi công cộng', ground: 1.1, sway: .0016, fx: 'leaves' },
  cap0: { cap: 'Đồi rừng xanh ở vùng thấp Xô-chi, gần Biển Đen; phía xa là các đỉnh núi có tuyết', credit: 'Ảnh: SKas, CC BY-SA 4.0', ground: .2, sway: .0012, sky: .82 },
  cap1: { cap: 'Cây lá rộng mọc xen cây lá kim trong thung lũng vùng Xva-nê-ti', credit: 'Ảnh: Alen Ištoković, CC BY 3.0', ground: .5, sway: .0014, sky: .74 },
  cap2: { cap: 'Vân sam và thông dưới chân núi Ushba, dãy Cáp-ca', credit: 'Ảnh: FingerWiki, CC BY-SA 4.0', ground: 1.1, sway: .0009, fx: 'fog', focus: [.5, .4] },
  cap3: { cap: 'Đồng cỏ núi cao ở dãy Cáp-ca', credit: 'Ảnh: SKas, CC BY-SA 4.0', ground: .4, sway: .003, sky: .75, fx: 'seeds' },
  cap4: { cap: 'Đỗ quyên Cáp-ca, cây bụi thấp ở Rosa Khutor, vùng Xô-chi', credit: 'Ảnh: SKas, CC BY-SA 4.0', ground: 1.1, sway: .002, fx: 'fog' },
  cap5: { cap: 'Đỉnh Ushba phủ băng tuyết, cao khoảng 4700 m, dãy Cáp-ca', credit: 'Ảnh: Alexey Komarov, CC BY-SA 4.0', sky: .72, focus: [.62, .5] },
  hls0: { cap: 'Sông Hồng đỏ phù sa và đồi thấp ở Lào Cai, phía dưới dãy Hoàng Liên Sơn', credit: 'Ảnh: Casablanca1911, CC BY-SA 3.0', sky: .84 },
  hls1: { cap: 'Rừng cận nhiệt trên dãy Hoàng Liên Sơn', credit: 'Ảnh: Christophe95, CC BY-SA 4.0', ground: .72, sway: .002, fx: 'fog' },
  hls2: { cap: 'Đỗ quyên cổ thụ và biển mây gần đỉnh Phan-xi-păng, cao 3143 m', credit: 'Ảnh: Vivu Vietnam, CC BY-SA 4.0', ground: .3, sway: .002, fx: 'fog' },
  kili0: { cap: 'Xa van và cây keo tán dẹt, nhìn từ Am-bô-xê-li về đỉnh Ki-li-man-gia-rô', credit: 'Ảnh: Sergey Pesterev, CC BY-SA 4.0', ground: .34, sway: .001, sky: .62 },
  kili1: { cap: 'Rừng mưa trên sườn Ki-li-man-gia-rô', credit: 'Ảnh: Jorge Láscar, CC BY 2.0', ground: 1.1, sway: .0018, fx: 'rain' },
  kili2: { cap: 'Cây cúc thân gỗ khổng lồ trong sương mù, thung lũng Barranco', credit: 'Ảnh: Brendon, CC BY 2.5', ground: .8, sway: .0011, fx: 'fog' },
  kili3: { cap: 'Hoang mạc núi cao giữa hai đỉnh Ki-bô và Ma-uen-di, nhìn từ trạm Kibo', credit: 'Ảnh: ProfessorX, CC BY-SA 3.0', fx: 'dust', sky: .78 },
  kili4: { cap: 'Vách băng phía nam trên đỉnh Ki-li-man-gia-rô, tháng 9 năm 2012', credit: 'Ảnh: Kimberly Casey, NASA Earth Observatory', sky: .76 }
};
for (const k in TRIPS) TRIPS[k].zones.forEach((z, i) => { const p = PHOTOS[k + i]; if (p) z.photo = { src: `anh/${k + i}.jpg`, ...p }; });
