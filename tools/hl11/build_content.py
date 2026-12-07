# Ghép dữ liệu Học liệu Địa 11: bài tập biểu đồ + Atlas số + Mô phỏng ra quyết định + Bản đồ kể chuyện → aida2/hl11/data.json
import json, sys, re
sys.path.insert(0, '/home/claude/hl11')
exec(open('/home/claude/hl11/build_ex.py').read().split("CH = {")[0])  # names, en, T, f
D = json.load(open('/home/claude/hl11/ex.json'))
M = json.load(open('/home/claude/hl11/maps.json'))
M['story'] = M['story'].replace('Kênh Suez (Xuy-ê)', 'Suez Canal (kênh Xuy-ê)')
E = lambda x: en(x) if isinstance(x, str) else x

# ---------------- ATLAS ----------------
ATLAS = {
 'mlt': {'n': 'Khu vực Mỹ La-tinh', 'bai': 'Bài 6 – 8', 'color': '#e0782a',
   'facts': [['Diện tích', 'khoảng 20 triệu km²'], ['Số dân (2020)', '652,3 triệu người'], ['Tỉ lệ tăng dân số (2020)', '0,94%'], ['Mật độ dân số (2020)', 'khoảng 33 người/km²'],
             ['Tỉ lệ dân đô thị (2020)', 'khoảng 80%'], ['Đóng góp vào GDP thế giới (2020)', 'khoảng 6%'], ['Xuất khẩu / nhập khẩu (2020)', '1 189,1 / 1 146,5 tỉ USD'], ['Khách du lịch quốc tế (2019)', 'gần 202 triệu lượt, doanh thu hơn 75,6 tỉ USD']],
   'notes': ['Nước đông dân nhất: Bra-xin (211,8 triệu người), Mê-hi-cô (127,8 triệu người).', 'Năm 2020 có khoảng 60 đô thị trên 1 triệu dân; 6 siêu đô thị trên 10 triệu dân: Xao Pao-lô (22,0 triệu), Mê-hi-cô Xi-ti (21,8 triệu), Bu-ê-nốt Ai-rét (15,2 triệu), Ri-ô đê Gia-nê-rô (13,5 triệu), Bô-gô-ta (11 triệu), Li-ma (10,7 triệu).',
             'Quy mô GDP lớn nhất khu vực (2020): Bra-xin 1 448,6 tỉ USD, Mê-hi-cô 1 090,5 tỉ USD.', 'Tốc độ tăng GDP không ổn định (năm 2020: -6,6%); cơ cấu kinh tế chuyển dịch theo hướng tăng tỉ trọng dịch vụ.', 'Đô thị hoá tự phát gây thất nghiệp, ô nhiễm môi trường, vấn đề an ninh trật tự.'],
   'ex': ['e04', 'e05', 'e06', 'e07', 'e08', 'e09']},
 'eu': {'n': 'Liên minh châu Âu (EU)', 'bai': 'Bài 9 – 10', 'color': '#3b6fb6', 'deck': '11-09',
   'facts': [['Số thành viên (2021)', '27 quốc gia'], ['Trụ sở', 'Brúc-xen (Bỉ)'], ['Số dân (2021)', '447,1 triệu người – khoảng 5,7% thế giới'], ['GDP (2021)', '17 177,4 tỉ USD – 17,8% thế giới'],
             ['Đầu tư ra nước ngoài (2021)', '687,1 tỉ USD'], ['Trị giá xuất khẩu (2021)', '8 670,6 tỉ USD'], ['Viện trợ ODA (2021)', '19,0 tỉ USD – cao nhất thế giới']],
   'notes': ['1957: Cộng đồng kinh tế châu Âu thành lập với 6 thành viên; 1-11-1993 Hiệp ước Ma-xtrích có hiệu lực, đánh dấu sự thành lập chính thức của EU.', 'Anh rời EU tháng 1-2020 sau 47 năm là thành viên; Cộng hoà Síp về mặt địa lí thuộc Tây Nam Á nhưng gia nhập EU từ 2004.',
             'Thị phần xuất khẩu thế giới (2021): dược phẩm 62,9%, máy bay 69,3%, ô tô 49,7%, máy công cụ 55,1%.', 'Trung tâm tài chính lớn: Phrăng-phuốc (Đức), Pa-ri (Pháp), Am-xtéc-đam (Hà Lan).',
             'Bốn quyền tự do: tự do di chuyển, tự do lưu thông dịch vụ, hàng hoá và tiền vốn.', 'Thoả thuận Xanh (2020): đến năm 2030 giảm phát thải khí nhà kính ít nhất 55% so với năm 1990.'],
   'ex': ['e10', 'e11', 'e12']},
 'dna': {'n': 'Khu vực Đông Nam Á', 'bai': 'Bài 11 – 14', 'color': '#2a9d6f', 'deck': '11-11', 'sim': True,
   'facts': [['Số dân (2020)', '668,4 triệu người'], ['Tỉ lệ tăng tự nhiên (2020)', '1,1%'], ['GDP (2020)', 'khoảng 3 083 tỉ USD – 3,6% thế giới'], ['Tốc độ tăng GDP (2019)', '4,5%'],
             ['Xuất khẩu / nhập khẩu (2020)', '1 676,3 / 1 526,6 tỉ USD'], ['Khách du lịch quốc tế (2019)', '138,5 triệu lượt – doanh thu 147,6 tỉ USD'], ['Đường sắt (2020)', 'khoảng 20 000 km'], ['Cảng biển (2020)', 'hơn 500 cảng']],
   'notes': ['In-đô-nê-xi-a có sản lượng lúa gạo lớn nhất khu vực (54,6 triệu tấn, thứ ba thế giới năm 2020); Thái Lan và Việt Nam là hai nước xuất khẩu gạo hàng đầu thế giới.', 'Cao su trồng nhiều ở Ma-lai-xi-a, In-đô-nê-xi-a, Thái Lan và Việt Nam; năm 2020 Đông Nam Á chiếm khoảng 3/4 sản lượng cao su thế giới.',
             'Năm 2020, Đông Nam Á đóng góp khoảng 25% tổng sản lượng thuỷ sản toàn cầu; sản lượng gỗ tròn 302,0 triệu m³ (khoảng 7,7% thế giới).', 'Điện tử – tin học là ngành mũi nhọn của Xin-ga-po, Thái Lan, Ma-lai-xi-a, Việt Nam.',
             'Thương mại nội khối ASEAN tăng từ 500 tỉ USD (2010) lên 630 tỉ USD (2020).', 'Năm 2019 du lịch đóng góp hơn 393 tỉ USD vào GDP khu vực, thu hút khoảng 10% khách du lịch toàn cầu.'],
   'ex': ['e13', 'e14', 'e15', 'e16', 'e17', 'e18', 'e19']},
 'tna': {'n': 'Khu vực Tây Nam Á', 'bai': 'Bài 15 – 17', 'color': '#c9a227', 'story': True,
   'facts': [['Diện tích', 'khoảng 7 triệu km²'], ['Số dân (2020)', '402,5 triệu người – 5,2% thế giới'], ['Tỉ lệ tăng tự nhiên (2020)', '1,6%'], ['Mật độ dân số (2020)', 'khoảng 58 người/km²'],
             ['Tỉ lệ dân thành thị (2020)', '72% (thế giới 56,2%)'], ['GDP (2020)', '3 184,2 tỉ USD – 3,8% thế giới'], ['Trữ lượng dầu mỏ (2020)', '113,2 tỉ tấn'], ['Khách du lịch (2019)', '146 triệu lượt, đứng đầu là Thổ Nhĩ Kỳ (45 triệu)']],
   'notes': ['Hơn 50% dân số là người Ả-rập; năm 2020 nam chiếm 52%, nữ 48% tổng số dân.', 'Tỉ lệ dân thành thị cao nhất: Cô-oét (100%), I-xra-en (92,6%), Gioóc-đa-ni (91,4%); thấp nhất Y-ê-men (37,9%).',
             'Dầu khí là động lực phát triển kinh tế nhưng cũng là một trong những nguyên nhân chính dẫn đến mâu thuẫn, tranh chấp kéo dài.', 'Tăng trưởng kinh tế nhiều biến động (năm 2020: -6,3%) do bất ổn xã hội, giá dầu không ổn định, dịch bệnh.',
             'Ca-ta, Các Tiểu vương quốc A-rập Thống nhất đang giảm dần sự lệ thuộc vào dầu khí, đẩy mạnh kinh tế tri thức.'],
   'ex': ['e20', 'e21']},
 'usa': {'n': 'Hợp chúng quốc Hoa Kỳ', 'bai': 'Bài 18 – 20', 'color': '#8e44ad',
   'facts': [['Diện tích', 'khoảng 9,8 triệu km²'], ['Số dân (2020)', '331,5 triệu người'], ['GNI/người (2020)', '64 140 USD'], ['Quy mô GDP (2021)', '23 315,1 tỉ USD'], ['Diện tích rừng (2020)', '309,8 triệu ha – 7,6% thế giới'],
             ['Trữ lượng dầu mỏ / khí tự nhiên (2020)', '8,2 tỉ tấn / 12,6 nghìn tỉ m³'], ['Trữ lượng than đá (2020)', '248,9 tỉ tấn']],
   'notes': ['Sông lớn: Mi-xi-xi-pi, Mít-xu-ri, Cô-lô-ra-đô, Cô-lum-bi-a; vùng Ngũ Hồ (biên giới với Ca-na-đa) gồm 5 hồ, tổng diện tích khoảng 245 000 km².', 'Khoáng sản năng lượng tập trung ở phía đông bắc và ven vịnh Mê-hi-cô; kim loại đen ở phía nam vùng Ngũ Hồ; kim loại màu chủ yếu ở phía tây.',
             'Đài nguyên ở A-la-xca; rừng lá kim ở phía tây ven Thái Bình Dương; rừng lá rộng ở phía đông ven Đại Tây Dương.'],
   'ex': ['e01']},
}
for k, a in ATLAS.items():
    a['n'] = en(a['n']); a['facts'] = [[x, en(y)] for x, y in a['facts']]; a['notes'] = [en(x) for x in a['notes']]
INCOME = [['Thu nhập cao', 1], ['Trung bình cao', 2], ['Trung bình thấp', 3], ['Thấp', 4]]

# ---------------- MÔ PHỎNG RA QUYẾT ĐỊNH (Bài 12 – Đông Nam Á) ----------------
EV = {
 'k1': 'Cao su được trồng nhiều ở Ma-lai-xi-a, In-đô-nê-xi-a, Thái Lan và Việt Nam.',
 'k2': 'Năm 2020, Đông Nam Á sản xuất 10,7 triệu tấn cao su trên tổng số 14,0 triệu tấn của thế giới.',
 'k3': 'Các trung tâm tài chính lớn trong khu vực là Xin-ga-po, Cu-a-la Lăm-pơ, Băng Cốc, Gia-các-ta, Thành phố Hồ Chí Minh.',
 'k4': 'Xin-ga-po là một trong những cảng biển nhộn nhịp nhất thế giới; sân bay lớn nhất khu vực là Chan-gi (Xin-ga-po).',
 'k5': 'Năm 2020, số năm đi học trung bình của người từ 25 tuổi trở lên ở Xin-ga-po là 11,9 năm – cao nhất khu vực.',
 'k6': 'Công nghiệp chế biến thực phẩm, sản xuất hàng tiêu dùng phân bố ở tất cả các nước, nhất là các nước đông dân như In-đô-nê-xi-a, Thái Lan, Việt Nam và Phi-líp-pin.',
 'k7': 'Năm 2020 nhóm 15–64 tuổi chiếm 67,7% dân số Đông Nam Á – nguồn lao động dồi dào, thị trường tiêu thụ lớn.',
 'k8': 'Các quốc gia sản xuất thuỷ sản lớn trong khu vực là In-đô-nê-xi-a, Việt Nam và Phi-líp-pin; sản phẩm xuất khẩu chủ lực là tôm, cá ngừ đại dương, cá da trơn.',
 'k9': 'Thái Lan, Việt Nam, Phi-líp-pin đang chú trọng phát triển nuôi trồng thuỷ sản.',
 'k10': 'Điện tử – tin học là ngành mũi nhọn của Xin-ga-po, Thái Lan, Ma-lai-xi-a, Việt Nam; phát triển dựa trên nguồn lao động trẻ, có trình độ kĩ thuật và thu hút đầu tư nước ngoài.',
 'k11': 'Khai thác thiếc trong khu vực chiếm hơn một nửa sản lượng thế giới.',
 'k12': 'Lào là quốc gia không giáp biển (Đông Nam Á lục địa).',
 'k13': 'Năm 2020, số năm đi học trung bình của người từ 25 tuổi trở lên ở Lào là 5,4 năm, Mi-an-ma 6,4 năm.',
 'k14': 'Năm 2019, ngành du lịch đóng góp hơn 393 tỉ USD vào GDP của khu vực.',
}
SIM = {'intro': 'Em là chuyên viên tư vấn của một tập đoàn muốn mở rộng đầu tư vào Đông Nam Á. Với mỗi dự án, hãy <b>chọn địa điểm</b> phù hợp và <b>chọn 2 bằng chứng</b> (lấy từ SGK Địa lí 11, Bài 11 – 12) để thuyết phục ban giám đốc.',
 'rounds': [
  {'id': 'r1', 'icon': 'pin', 't': 'Nhà máy chế biến mủ cao su', 'need': 'Dự án cần đặt <b>gần vùng nguyên liệu cao su lớn</b> để giảm chi phí vận chuyển.',
   'opts': [['Việt Nam', 2], ['Thái Lan', 2], ['Xin-ga-po', 0], ['Lào', 0]], 'ev': ['k1', 'k2', 'k5', 'k12'], 'good': ['k1', 'k2'],
   'fb': 'Cao su được trồng nhiều ở Ma-lai-xi-a, In-đô-nê-xi-a, Thái Lan, Việt Nam và khu vực chiếm khoảng 3/4 sản lượng cao su thế giới → đặt nhà máy ở Việt Nam hoặc Thái Lan là hợp lí. Xin-ga-po không có vùng trồng cao su lớn.'},
  {'id': 'r2', 'icon': 'bank', 't': 'Trụ sở điều hành tài chính – logistics khu vực', 'need': 'Cần nơi có <b>dịch vụ tài chính phát triển</b>, kết nối giao thông quốc tế tốt và lao động trình độ cao.',
   'opts': [['Xin-ga-po', 2], ['Thành phố Hồ Chí Minh', 1], ['Viêng Chăn (Lào)', 0], ['Đi-li (Đông Ti-mo)', 0]], 'ev': ['k3', 'k4', 'k5', 'k12'], 'good': ['k3', 'k4', 'k5'],
   'fb': 'Xin-ga-po hội tụ đủ: trung tâm tài chính lớn, cảng biển nhộn nhịp bậc nhất thế giới, sân bay Chan-gi, lao động có số năm đi học cao nhất khu vực. Thành phố Hồ Chí Minh cũng là trung tâm tài chính lớn (lựa chọn chấp nhận được).'},
  {'id': 'r3', 'icon': 'users', 't': 'Nhà máy thực phẩm và hàng tiêu dùng', 'need': 'Sản phẩm bán chủ yếu ở thị trường nội địa → cần <b>thị trường tiêu thụ lớn</b> và <b>nguồn lao động dồi dào</b>.',
   'opts': [['In-đô-nê-xi-a', 2], ['Phi-líp-pin', 2], ['Bru-nây', 0], ['Xin-ga-po', 0]], 'ev': ['k6', 'k7', 'k4', 'k11'], 'good': ['k6', 'k7'],
   'fb': 'SGK nêu ngành thực phẩm, hàng tiêu dùng phát triển dựa trên nông sản nhiệt đới, thị trường tiêu thụ lớn và lao động dồi dào; phân bố nhiều ở các nước đông dân như In-đô-nê-xi-a, Thái Lan, Việt Nam, Phi-líp-pin.'},
  {'id': 'r4', 'icon': 'pulse', 't': 'Doanh nghiệp chế biến thuỷ sản xuất khẩu', 'need': 'Cần <b>vùng nguyên liệu thuỷ sản lớn</b>, ổn định (khai thác và nuôi trồng).',
   'opts': [['Việt Nam', 2], ['Phi-líp-pin', 2], ['Lào', 0], ['Mi-an-ma', 1]], 'ev': ['k8', 'k9', 'k12', 'k14'], 'good': ['k8', 'k9'],
   'fb': 'In-đô-nê-xi-a, Việt Nam, Phi-líp-pin là các nước sản xuất thuỷ sản lớn; Thái Lan, Việt Nam, Phi-líp-pin chú trọng nuôi trồng → nguồn nguyên liệu ổn định. Lào không giáp biển.'},
  {'id': 'r5', 'icon': 'settings', 't': 'Nhà máy lắp ráp linh kiện điện tử', 'need': 'Cần <b>lao động trẻ có trình độ kĩ thuật</b>, môi trường thu hút đầu tư nước ngoài, đã tham gia chuỗi giá trị điện tử.',
   'opts': [['Việt Nam', 2], ['Ma-lai-xi-a', 2], ['Lào', 0], ['Mi-an-ma', 0]], 'ev': ['k10', 'k7', 'k13', 'k11'], 'good': ['k10', 'k7'],
   'fb': 'Điện tử – tin học là ngành mũi nhọn của Xin-ga-po, Thái Lan, Ma-lai-xi-a, Việt Nam nhờ lao động trẻ, có trình độ kĩ thuật và đầu tư nước ngoài. Lào, Mi-an-ma có số năm đi học trung bình thấp (5,4 và 6,4 năm).'},
 ],
 'end': ['Thành tựu kinh tế Đông Nam Á có được nhờ tận dụng lợi thế vị trí địa lí, tài nguyên, lao động và thu hút đầu tư nước ngoài.', 'Tuy nhiên, giữa các nước còn chênh lệch lớn về trình độ phát triển (ví dụ: số năm đi học, cơ sở hạ tầng) – nhà đầu tư cần cân nhắc khi lựa chọn.']}
SIM['intro'] = en(SIM['intro']); SIM['end'] = [en(x) for x in SIM['end']]
for r in SIM['rounds']:
    r['opts'] = [[en(a), b] for a, b in r['opts']]; r['fb'] = en(r['fb'])
EV = {k: en(v) for k, v in EV.items()}

# ---------------- BẢN ĐỒ KỂ CHUYỆN (Bài 15 – 17) ----------------
b15 = T['b15_1']['rows']
STORY = {'t': 'Dầu khí Tây Nam Á: từ lòng đất ra thế giới', 'bai': 'Bài 15 – 17',
 'scenes': [
  {'t': '1. “Kho dầu” của thế giới', 'hi': ['SAU', 'IRN', 'IRQ', 'KWT', 'ARE', 'QAT'], 'pts': [],
   'p': ['Năm 2020, tổng trữ lượng dầu mỏ của Tây Nam Á là <b>113,2 tỉ tấn</b>, khí tự nhiên <b>75,8 nghìn tỉ m³</b> (Tập đoàn dầu khí BP, 2022).', 'Dầu khí tập trung chủ yếu quanh <b>vịnh Péc-xích</b>: A-rập Xê-út, I-ran, I-rắc, Cô-oét, Các Tiểu vương quốc A-rập Thống nhất, Ca-ta.'],
   'chart': {'t': 'Trữ lượng dầu mỏ năm 2020 (tỉ tấn)', 'l': [r[0] for r in b15], 'v': [r[1] for r in b15]}},
  {'t': '2. Ai giữ nhiều nhất?', 'hi': ['SAU', 'IRN', 'QAT'], 'pts': [],
   'p': ['A-rập Xê-út có trữ lượng dầu mỏ lớn nhất khu vực: <b>40,9 tỉ tấn</b>, bằng <b>17,2%</b> thế giới.', 'Về khí tự nhiên, I-ran đứng đầu (<b>32,1 nghìn tỉ m³</b>, 17,1% thế giới), tiếp theo là Ca-ta (<b>24,7 nghìn tỉ m³</b>, 13,1%) – một quốc gia rất nhỏ về diện tích.'],
   'chart': {'t': 'Trữ lượng khí tự nhiên năm 2020 (nghìn tỉ m³)', 'l': [r[0] for r in b15], 'v': [r[3] for r in b15]}},
  {'t': '3. Khai thác và xuất khẩu', 'hi': ['SAU', 'IRN', 'IRQ', 'KWT', 'ARE', 'QAT', 'OMN'], 'pts': [],
   'p': ['Năm 2020, khu vực khai thác <b>1 297,3 triệu tấn</b> dầu mỏ, xuất khẩu <b>874,9 triệu tấn</b> (khoảng 67% sản lượng khai thác).', 'Khí tự nhiên: khai thác <b>686,6 tỉ m³</b>, xuất khẩu <b>134,6 tỉ m³</b>.', 'Khai thác, chế biến dầu khí là ngành <b>then chốt</b>, đóng góp lớn vào GDP của nhiều quốc gia; hoạt động ngoại thương nổi bật nhất là xuất khẩu sản phẩm từ dầu mỏ và khí tự nhiên.'],
   'chart': {'t': 'Dầu mỏ năm 2020 (triệu tấn)', 'l': ['Khai thác', 'Xuất khẩu'], 'v': [1297.3, 874.9]}},
  {'t': '4. Con đường ra thế giới', 'hi': ['EGY', 'TUR', 'YEM'], 'pts': ['suz', 'tlv', 'kwi', 'ist', 'ade'], 'route': True,
   'p': ['Tây Nam Á giáp nhiều biển: Địa Trung Hải, Biển Đen, Biển Đỏ, biển A-ráp…', 'Tuyến đường biển từ <b>Địa Trung Hải qua Biển Đỏ đến Ấn Độ Dương</b> là tuyến thương mại quan trọng; qua Biển Đen và biển Ca-xpi kết nối với các khu vực khác của châu Á và châu Âu.', 'Cảng lớn: Tel Aviv (Ten A-víp) – I-xra-en, Kuwait City – Cô-oét, Istanbul (I-xtan-bun) – Thổ Nhĩ Kỳ, Aden (A-đen) – Y-ê-men. Đối tác thương mại chủ yếu: các nước châu Á, EU, Hoa Kỳ.']},
  {'t': '5. Mặt trái của “vàng đen”', 'hi': ['IRQ', 'SYR', 'YEM'], 'pts': [],
   'p': ['Dầu khí là động lực phát triển kinh tế nhưng cũng là <b>một trong những nguyên nhân chính dẫn đến mâu thuẫn, tranh chấp kéo dài</b>.', 'Tăng trưởng kinh tế nhiều biến động do bất ổn xã hội, <b>giá dầu thế giới không ổn định</b>, dịch bệnh: năm 2020 tốc độ tăng GDP của khu vực là <b>-6,3%</b> (thế giới -3,3%).'],
   'chart': {'t': 'Tốc độ tăng GDP của Tây Nam Á (%)', 'l': ['2010', '2015', '2019', '2020'], 'v': T['b16_3'] and [r[1] for r in T['b16_3']['rows']]}},
  {'t': '6. Hướng đi mới', 'hi': ['QAT', 'ARE', 'SAU', 'TUR'], 'pts': ['dxb', 'doh'],
   'p': ['Ca-ta, Các Tiểu vương quốc A-rập Thống nhất… đang <b>giảm dần sự lệ thuộc vào dầu khí</b> thông qua đẩy mạnh phát triển nền kinh tế tri thức.', 'Nhiều nước đầu tư mạnh vào <b>năng lượng tái tạo</b> (nhất là năng lượng mặt trời) như Các Tiểu vương quốc A-rập Thống nhất, A-rập Xê-út.', 'Du lịch phát triển: năm 2019 khu vực đón 146 triệu lượt khách; Đu-bai nổi tiếng với quần đảo Cây Cọ. Quy mô GDP của Ca-ta tăng từ 17,7 tỉ USD (2000) lên 144,4 tỉ USD (2020).'],
   'chart': {'t': 'Quy mô GDP năm 2000 và 2020 (tỉ USD)', 'l': ['Qatar 2000', 'Qatar 2020', 'UAE 2000', 'UAE 2020'], 'v': [17.7, 144.4, 104.3, 358.8]}},
 ],
 'quiz': [
  {'q': 'Quốc gia có trữ lượng dầu mỏ lớn nhất Tây Nam Á năm 2020 là', 'o': ['I-ran', 'A-rập Xê-út', 'I-rắc', 'Cô-oét'], 'k': 1, 'why': 'A-rập Xê-út: 40,9 tỉ tấn (17,2% thế giới).'},
  {'q': 'Năm 2020, Tây Nam Á xuất khẩu khoảng bao nhiêu phần trăm sản lượng dầu mỏ khai thác được?', 'o': ['Khoảng 25%', 'Khoảng 45%', 'Khoảng 67%', 'Khoảng 90%'], 'k': 2, 'why': '874,9 : 1 297,3 × 100 ≈ 67,4%.'},
  {'q': 'Tốc độ tăng GDP của Tây Nam Á không ổn định chủ yếu do', 'o': ['khí hậu khô hạn', 'thiếu lao động', 'bất ổn xã hội và giá dầu thế giới không ổn định', 'không có cảng biển'], 'k': 2, 'why': 'SGK: tăng trưởng nhiều biến động do sự bất ổn xã hội, giá dầu trên thế giới không ổn định, dịch bệnh…'},
  {'q': 'Hướng phát triển nào giúp Ca-ta, Các Tiểu vương quốc A-rập Thống nhất giảm lệ thuộc vào dầu khí?', 'o': ['Mở rộng diện tích trồng lúa', 'Đẩy mạnh kinh tế tri thức, năng lượng tái tạo, du lịch', 'Tăng khai thác than đá', 'Hạn chế ngoại thương'], 'k': 1, 'why': 'SGK Bài 16: đẩy mạnh phát triển nền kinh tế tri thức; đầu tư năng lượng tái tạo.'},
 ]}
for s in STORY['scenes']:
    s['t'] = en(s['t']); s['p'] = [en(x) for x in s['p']]
    if s.get('chart'): s['chart']['t'] = en(s['chart']['t'])
for q in STORY['quiz']:
    q['q'] = en(q['q']); q['o'] = [en(x) for x in q['o']]; q['why'] = en(q['why'])

out = {'v': 1, 'tables': D['tables'], 'ex': D['ex'], 'chap': D['chap'], 'types': D['types'], 'maps': M, 'atlas': ATLAS, 'income': INCOME, 'ev': EV, 'sim': SIM, 'story': STORY}
import os; os.makedirs('/home/claude/aida2/hl11', exist_ok=True)
json.dump(out, open('/home/claude/aida2/hl11/data.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(os.path.getsize('/home/claude/aida2/hl11/data.json') // 1024, 'KB')
