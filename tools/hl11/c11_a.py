# Nội dung mô-đun Địa lí 11 (KNTT) – Bài 1 – 5. Bám sát SGK (bản OCR từ tệp SGK thầy gửi).
# Mỗi bài: goals (mã YCCĐ, nội dung), slides, câu hỏi (mc/ds/tln/tu), sơ đồ tóm tắt, mã lỗi sai.
L = []

L.append(dict(n=1, hook='Thế giới có hơn 200 quốc gia và vùng lãnh thổ. Dựa vào chỉ tiêu nào để chia thành các nhóm nước, và các nhóm nước khác nhau như thế nào?',
 goals=[('01', 'Phân biệt được các nước phát triển và đang phát triển về các chỉ tiêu: tổng thu nhập quốc gia bình quân đầu người (GNI/người), cơ cấu kinh tế và chỉ số phát triển con người (HDI).'),
        ('02', 'Trình bày được sự khác biệt về kinh tế – xã hội giữa nhóm nước phát triển và nhóm nước đang phát triển.'),
        ('03', 'Đọc bản đồ, phân tích bảng số liệu về GNI/người, cơ cấu GDP, HDI và các chỉ tiêu xã hội của một số nước.')],
 err=[('1', 'Nhầm các chỉ tiêu phân chia nhóm nước (GNI/người, cơ cấu kinh tế, HDI)'), ('2', 'Nhầm đặc điểm kinh tế – xã hội của nước phát triển và đang phát triển')],
 slides=[
  ('c', 'Ba chỉ tiêu phân chia nhóm nước', [
     '<b>GNI/người</b> = tổng thu nhập quốc gia : số dân → phản ánh <b>mức sống</b>. Ngân hàng Thế giới chia 4 nhóm: thu nhập cao, trung bình cao, trung bình thấp, thấp.',
     '<b>Cơ cấu kinh tế</b> (quan trọng nhất là cơ cấu ngành) → phản ánh trình độ khoa học – công nghệ, lực lượng sản xuất.',
     '<b>HDI</b> – thước đo tổng hợp về <b>sức khoẻ, học vấn và thu nhập</b>; Liên hợp quốc chia 4 nhóm: rất cao, cao, trung bình, thấp.'],
   'Phân loại năm 2022 (GNI/người năm 2021): thu nhập thấp ≤ 1 085 USD; trung bình thấp 1 086 – 4 255 USD; trung bình cao 4 256 – 13 205 USD; cao ≥ 13 206 USD.', '01'),
  ('chart', 'b1_1', 'bar', [0], 'GNI/người của một số nước năm 2020 (USD)', '01'),
  ('c', 'Khác biệt về kinh tế', [
     'Nước phát triển: quy mô GDP <b>lớn</b>, tốc độ tăng <b>khá ổn định</b>; công nghiệp hoá từ sớm, dẫn đầu các cuộc cách mạng công nghiệp; <b>dịch vụ</b> đóng góp nhiều nhất; tập trung sản phẩm hàm lượng khoa học – công nghệ, tri thức cao.',
     'Nước đang phát triển: quy mô GDP <b>trung bình và thấp</b> nhưng tốc độ tăng <b>khá cao</b>; cơ cấu chuyển dịch theo hướng công nghiệp hoá – hiện đại hoá, tỉ trọng công nghiệp – xây dựng, dịch vụ tăng.'], None, '02'),
  ('chart', 'b1_2', 'bar', [0], 'Quy mô GDP năm 2021 (tỉ USD)', '03'),
  ('c', 'Khác biệt về xã hội', [
     'Nước phát triển: tỉ lệ tăng tự nhiên <b>thấp</b>, cơ cấu dân số <b>già</b> → thiếu lao động, tăng chi phí phúc lợi; đô thị hoá sớm, tỉ lệ dân thành thị cao; tuổi thọ, số năm đi học cao; y tế, giáo dục chất lượng tốt.',
     'Nước đang phát triển: tỉ lệ tăng tự nhiên giảm nhưng một số nước còn cao; cơ cấu dân số <b>trẻ</b>, đang già hoá; đô thị hoá nhanh nhưng tỉ lệ dân thành thị chưa cao; y tế, giáo dục đang được cải thiện.'], None, '02'),
  ('table', 'b1_3', 'Một số chỉ tiêu xã hội năm 2020', '03'),
 ],
 mc=[
  ('01', 'B', 'Chỉ tiêu nào sau đây <b>không</b> dùng để phân chia nước phát triển và đang phát triển?', ['GNI/người', 'Cơ cấu kinh tế', 'Chỉ số phát triển con người (HDI)', 'Diện tích lãnh thổ'], 3, '1', 'Ba chỉ tiêu chủ yếu: GNI/người, cơ cấu kinh tế, HDI. Diện tích không phản ánh trình độ phát triển.'),
  ('01', 'B', 'HDI là thước đo tổng hợp phản ánh sự phát triển của con người trên các phương diện', ['sức khoẻ, học vấn và thu nhập', 'dân số, lao động và việc làm', 'GDP, GNI và FDI', 'đô thị hoá, công nghiệp hoá, hiện đại hoá'], 0, '1', 'HDI gồm 3 phương diện: sức khoẻ (tuổi thọ), học vấn (số năm đi học) và thu nhập.'),
  ('01', 'H', 'GNI/người chủ yếu phản ánh', ['mức sống của người dân', 'quy mô nền kinh tế', 'tốc độ tăng trưởng kinh tế', 'trình độ đô thị hoá'], 0, '1', 'GNI/người = tổng thu nhập quốc gia : số dân → phản ánh mức sống. Quy mô nền kinh tế phản ánh qua GDP/GNI tổng.'),
  ('02', 'H', 'Trong cơ cấu GDP của các nước phát triển, ngành chiếm tỉ trọng lớn nhất là', ['dịch vụ', 'công nghiệp và xây dựng', 'nông nghiệp, lâm nghiệp và thuỷ sản', 'thuế sản phẩm trừ trợ cấp'], 0, '2', 'Ví dụ năm 2020: dịch vụ chiếm 80,1% GDP Hoa Kỳ, 69,5% Nhật Bản, 63,3% Đức.'),
  ('02', 'H', 'Đặc điểm nào sau đây đúng với phần lớn các nước đang phát triển?', ['Cơ cấu dân số trẻ, đang có xu hướng già hoá', 'Tỉ lệ dân thành thị rất cao, đô thị hoá sớm', 'Tốc độ tăng GDP thấp và rất ổn định', 'Tỉ lệ tăng tự nhiên âm'], 0, '2', 'Nước đang phát triển: dân số trẻ, đang già hoá; đô thị hoá nhanh nhưng tỉ lệ dân thành thị chưa cao.'),
  ('03', 'V', 'Theo bảng 1.1, năm 2020 GNI/người của Hoa Kỳ gấp khoảng bao nhiêu lần Việt Nam?', ['18,9 lần', '8,2 lần', '12,4 lần', '24,1 lần'], 0, '1', '64 140 : 3 390 ≈ 18,9 lần.'),
 ],
 ds=('02', 'H', 'Cho thông tin: Năm 2020, Nhật Bản có tỉ lệ tăng tự nhiên -0,3%, tỉ lệ người từ 65 tuổi trở lên 28,4%, tuổi thọ trung bình 84,7 năm; Việt Nam có các chỉ số tương ứng là 1,0%, 8,0% và 75,4 năm.',
     ['Nhật Bản có cơ cấu dân số già.', 'Việt Nam có tỉ lệ người già cao hơn Nhật Bản.', 'Dân số Nhật Bản có xu hướng giảm do tỉ lệ tăng tự nhiên âm.', 'Cơ cấu dân số già giúp Nhật Bản có nguồn lao động dồi dào, chi phí phúc lợi xã hội thấp.'],
     [True, False, True, False], 'Dân số già dẫn đến thiếu hụt lao động và tăng chi phí phúc lợi xã hội.'),
 tln=('03', 'V', 'Dựa vào bảng 1.1, tính tỉ trọng ngành dịch vụ của Hoa Kỳ gấp bao nhiêu lần Việt Nam năm 2020 (làm tròn đến một chữ số thập phân)?', '1.9', 0.05, 'lần', '80,1 : 41,8 ≈ 1,9 lần.'),
 tu=('02', 'H', 'Trình bày sự khác biệt về kinh tế giữa nhóm nước phát triển và nhóm nước đang phát triển.',
     [('Quy mô GDP: nước phát triển lớn; đang phát triển trung bình và thấp.', 0.5, ['quy mo', 'gdp', 'lon', 'thap']),
      ('Tốc độ tăng: nước phát triển khá ổn định; đang phát triển khá cao.', 0.5, ['toc do', 'on dinh', 'cao']),
      ('Cơ cấu: nước phát triển dịch vụ đóng góp nhiều nhất, công nghiệp hoá sớm; đang phát triển chuyển dịch theo hướng CNH – HĐH.', 0.5, ['dich vu', 'cong nghiep hoa', 'chuyen dich']),
      ('Nước phát triển tập trung sản phẩm hàm lượng khoa học – công nghệ, tri thức cao; một số nước đang phát triển bắt đầu chú trọng.', 0.5, ['khoa hoc', 'cong nghe', 'tri thuc'])],
     'Nêu đủ 4 tiêu chí: quy mô, tốc độ, cơ cấu, hướng phát triển; có số liệu bảng 1.2 càng tốt.'),
 sum=('Nhóm nước', [('Chỉ tiêu', 'GNI/người · cơ cấu kinh tế · HDI'), ('Kinh tế', 'Quy mô, tốc độ tăng, cơ cấu ngành')], [('Xã hội', 'Dân số, đô thị hoá, chất lượng cuộc sống'), ('Kĩ năng', 'Đọc bản đồ HDI, bảng 1.1 – 1.3')]),
 links=dict(ex=['e01', 'e02'], atlas='inc', hsg='11-01')))

L.append(dict(n=2, hook='Toàn cầu hoá và khu vực hoá kinh tế là gì? Quá trình này ảnh hưởng thế nào đến kinh tế thế giới và từng quốc gia?',
 goals=[('01', 'Trình bày được các biểu hiện và hệ quả của toàn cầu hoá kinh tế.'), ('02', 'Phân tích được ảnh hưởng của toàn cầu hoá kinh tế đối với các nước trên thế giới.'),
        ('03', 'Trình bày được các biểu hiện, hệ quả của khu vực hoá kinh tế; phân tích được ý nghĩa của khu vực hoá kinh tế đối với các nước.')],
 err=[('1', 'Nhầm biểu hiện với hệ quả của toàn cầu hoá'), ('2', 'Nhầm toàn cầu hoá với khu vực hoá, tên các tổ chức liên kết')],
 slides=[
  ('c', 'Biểu hiện của toàn cầu hoá kinh tế', [
     'Hàng hoá – dịch vụ, vốn, lao động, tri thức ngày càng <b>tự do dịch chuyển</b>; nhiều hiệp định thương mại song phương, đa phương.',
     'Giao dịch quốc tế về thương mại, đầu tư, tài chính <b>tăng nhanh</b>; xuất hiện thương mại điện tử, đầu tư phát triển bền vững…',
     'Hình thành và phát triển các <b>tổ chức kinh tế toàn cầu</b>: WTO, IMF, WB…',
     '<b>Công ty đa quốc gia</b> chi phối các chuỗi giá trị toàn cầu.', 'Các <b>tiêu chuẩn toàn cầu</b> được áp dụng rộng rãi: ISO 22000, ISO 14001, ISO 13485, Global GAP…'],
   'Theo WTO, đến 1-11-2022 thế giới có 320 hiệp định thương mại song phương và 35 hiệp định đa phương có hiệu lực.', '01'),
  ('chart', 'b2', 'bar', [0, 1], 'Trị giá xuất, nhập khẩu hàng hoá và dịch vụ toàn thế giới (tỉ USD)', '01'),
  ('c', 'Hệ quả và ảnh hưởng', [
     'Hệ quả: tăng chuyên môn hoá, hợp tác hoá, phân công lao động; dịch chuyển lao động, vốn, công nghệ, tri thức; chuỗi liên kết toàn cầu; chuyển dịch cơ cấu kinh tế theo hướng công nghệ, tri thức cao, xanh; <b>gia tăng phân hoá giàu nghèo</b>.',
     ['Ảnh hưởng tích cực', 'Khai thác lợi thế cạnh tranh, thúc đẩy tăng trưởng', 'Thúc đẩy cải cách, cải thiện môi trường đầu tư', 'Gia tăng nguồn lực bên ngoài (vốn, lao động, công nghệ)'],
     ['Ảnh hưởng tiêu cực', 'Phụ thuộc lẫn nhau → biến động thế giới ảnh hưởng mỗi nước', 'Vấn đề môi trường: phát thải khí nhà kính, ô nhiễm, rác thải nhựa']],
   'Năm 2021 Việt Nam vào top 20 nền thương mại hàng hoá lớn nhất thế giới, thu hút hơn 15,66 tỉ USD vốn FDI.', '02'),
  ('c', 'Khu vực hoá kinh tế', [
     'Là quá trình liên kết, hợp tác kinh tế giữa các nước trong khu vực trên cơ sở <b>tương đồng</b> về địa lí, văn hoá, xã hội hoặc chung mục tiêu, lợi ích.',
     'Biểu hiện: tổ chức khu vực tăng về số lượng và quy mô; hợp tác ngày càng đa dạng – APEC, MERCOSUR, ASEAN, EU…',
     'Hệ quả: thị trường rộng lớn, thúc đẩy đầu tư, thương mại nội khối; mở cửa thị trường, tạo việc làm.',
     'Ý nghĩa: rút ngắn khoảng cách phát triển, giải quyết vấn đề chung, nâng vị thế và sức cạnh tranh; <b>bổ sung cho toàn cầu hoá</b>.'], None, '03'),
 ],
 mc=[
  ('01', 'B', 'Biểu hiện nào sau đây thuộc toàn cầu hoá kinh tế?', ['Các dòng hàng hoá, vốn, lao động, tri thức ngày càng tự do dịch chuyển', 'Gia tăng khoảng cách giàu nghèo giữa các nước', 'Chuyển dịch cơ cấu kinh tế theo hướng xanh', 'Lực lượng sản xuất phát triển mạnh mẽ'], 0, '1', 'Ba phương án còn lại là hệ quả của toàn cầu hoá, không phải biểu hiện.'),
  ('01', 'B', 'Tổ chức nào sau đây là tổ chức kinh tế toàn cầu?', ['Tổ chức Thương mại Thế giới (WTO)', 'Hiệp hội các quốc gia Đông Nam Á (ASEAN)', 'Thị trường chung Nam Mỹ (MERCOSUR)', 'Liên minh châu Âu (EU)'], 0, '2', 'WTO, IMF, WB là tổ chức toàn cầu; ASEAN, MERCOSUR, EU là tổ chức khu vực.'),
  ('01', 'H', 'Hệ quả <b>tiêu cực</b> của toàn cầu hoá kinh tế là', ['gia tăng sự phân hoá trình độ phát triển và khoảng cách giàu nghèo', 'tăng cường chuyên môn hoá và hợp tác hoá', 'hình thành các chuỗi liên kết toàn cầu', 'thúc đẩy phân công lao động quốc tế'], 0, '1', 'SGK: toàn cầu hoá làm gia tăng phân hoá trình độ phát triển và khoảng cách giàu nghèo trong từng nước và giữa các nước.'),
  ('02', 'H', 'Vì sao toàn cầu hoá làm gia tăng sự phụ thuộc lẫn nhau giữa các nền kinh tế?', ['Các nước liên kết chặt chẽ nên biến động kinh tế lớn ở một nơi ảnh hưởng tới nhiều nước', 'Các nước đóng cửa thị trường trong nước', 'Các công ty đa quốc gia rút khỏi các nước đang phát triển', 'Thương mại quốc tế giảm mạnh'], 0, '1', 'Bất kì biến động lớn nào về kinh tế trên thế giới cũng ảnh hưởng tới kinh tế của một quốc gia.'),
  ('03', 'B', 'Khu vực hoá kinh tế là quá trình liên kết giữa các nước dựa trên cơ sở', ['tương đồng về địa lí, văn hoá, xã hội hoặc chung mục tiêu, lợi ích', 'cùng trình độ phát triển kinh tế', 'cùng thể chế chính trị', 'cùng sử dụng một đồng tiền'], 0, '2', 'Định nghĩa trong SGK: tương đồng về địa lí, văn hoá, xã hội hoặc có chung mục tiêu và lợi ích phát triển.'),
  ('03', 'H', 'Ý nghĩa nào sau đây là của khu vực hoá kinh tế đối với nền kinh tế thế giới?', ['Bổ sung cho toàn cầu hoá, từng bước làm kinh tế thế giới thành một thể thống nhất', 'Làm suy yếu các tổ chức toàn cầu', 'Hạn chế thương mại giữa các khu vực', 'Xoá bỏ hoàn toàn chênh lệch giàu nghèo'], 0, '2', 'SGK: khu vực hoá bổ sung cho toàn cầu hoá kinh tế.'),
 ],
 ds=('01', 'V', 'Dựa vào bảng 2: trị giá xuất khẩu hàng hoá, dịch vụ toàn thế giới năm 2000 là 8 034,8 tỉ USD, năm 2019 là 24 791,1 tỉ USD, năm 2020 là 22 350,6 tỉ USD.',
     ['Trị giá xuất khẩu năm 2019 gấp hơn 3 lần năm 2000.', 'Trị giá xuất khẩu tăng liên tục trong giai đoạn 2000 – 2020.', 'Sự tăng nhanh của thương mại là một biểu hiện của toàn cầu hoá kinh tế.', 'Năm 2020 trị giá xuất khẩu giảm so với năm 2019.'],
     [True, False, True, True], '24 791,1 : 8 034,8 ≈ 3,09 lần; năm 2020 giảm nên không tăng liên tục.'),
 tln=('01', 'V', 'Dựa vào bảng 2, tính cán cân xuất nhập khẩu (xuất khẩu – nhập khẩu) của thế giới năm 2020 (tỉ USD, làm tròn một chữ số thập phân).', '629.9', 0.05, 'tỉ USD', '22 350,6 – 21 720,7 = 629,9 tỉ USD.'),
 tu=('02', 'H', 'Phân tích ảnh hưởng tích cực và tiêu cực của toàn cầu hoá kinh tế đối với các nước.',
     [('Khai thác lợi thế cạnh tranh, tăng chuyên môn hoá, phân công lao động quốc tế → thúc đẩy tăng trưởng.', 0.5, ['loi the', 'chuyen mon hoa', 'tang truong']),
      ('Thúc đẩy cải cách kinh tế, hoàn thiện hạ tầng, thể chế; gia tăng nguồn lực bên ngoài (vốn, lao động, công nghệ).', 0.5, ['cai cach', 'von', 'cong nghe']),
      ('Tiêu cực: phụ thuộc lẫn nhau, biến động thế giới ảnh hưởng tới từng nước.', 0.5, ['phu thuoc', 'bien dong']),
      ('Tiêu cực: vấn đề môi trường (khí nhà kính, ô nhiễm, hệ sinh thái, rác thải nhựa).', 0.5, ['moi truong', 'o nhiem', 'rac thai'])], 'Chia rõ tích cực – tiêu cực, mỗi ý có giải thích ngắn.'),
 sum=('Toàn cầu hoá & khu vực hoá', [('Biểu hiện TCH', 'Tự do dịch chuyển, WTO – IMF – WB, công ty đa quốc gia'), ('Hệ quả TCH', 'Chuyên môn hoá, chuỗi giá trị; phân hoá giàu nghèo')], [('Khu vực hoá', 'APEC, MERCOSUR, ASEAN, EU'), ('Ý nghĩa', 'Thị trường chung, vị thế khu vực, bổ sung TCH')]),
 links=dict(ex=['e03'], hsg='11-01')))

L.append(dict(n=3, hook='Toàn cầu hoá và khu vực hoá mang lại những cơ hội và thách thức gì cho các nước đang phát triển như Việt Nam?',
 goals=[('01', 'Sưu tầm, hệ thống hoá tư liệu, số liệu về toàn cầu hoá và khu vực hoá kinh tế.'), ('02', 'Viết được báo cáo về cơ hội và thách thức của toàn cầu hoá, khu vực hoá đối với các nước đang phát triển.')],
 err=[('1', 'Nhầm cơ hội với thách thức của toàn cầu hoá đối với nước đang phát triển')],
 slides=[
  ('c', 'Nhiệm vụ thực hành', ['Sưu tầm và hệ thống hoá tư liệu, số liệu về toàn cầu hoá, khu vực hoá kinh tế.', 'Viết báo cáo về <b>cơ hội, thách thức</b> đối với các nước đang phát triển.',
     'Nguồn tin cậy: unctadstat.unctad.org (thương mại, đầu tư toàn cầu), trungtamwto.vn (WTO, các FTA liên quan đến Việt Nam).'], None, '01'),
  ('c', 'Gợi ý cấu trúc báo cáo', ['1. Cơ hội và thách thức của <b>toàn cầu hoá</b> đối với các nước đang phát triển.', '2. Cơ hội và thách thức của <b>khu vực hoá</b> đối với các nước đang phát triển.',
     ['Gợi ý ý tưởng (từ Bài 2)', 'Cơ hội: thị trường rộng, thu hút vốn, công nghệ, việc làm; thúc đẩy cải cách', 'Thách thức: cạnh tranh gay gắt, phụ thuộc bên ngoài, phân hoá giàu nghèo, môi trường']], None, '02'),
 ],
 mc=[
  ('02', 'H', 'Cơ hội lớn nhất mà toàn cầu hoá mang lại cho các nước đang phát triển là', ['thu hút vốn, công nghệ, mở rộng thị trường', 'tránh được mọi biến động của kinh tế thế giới', 'giảm sự cạnh tranh trong nước', 'không cần cải cách thể chế'], 0, '1', 'Toàn cầu hoá gia tăng các nguồn lực bên ngoài (vốn, công nghệ…) và mở rộng thị trường.'),
  ('02', 'H', 'Thách thức của toàn cầu hoá đối với các nước đang phát triển là', ['cạnh tranh gay gắt, phụ thuộc nhiều vào bên ngoài', 'thị trường xuất khẩu được mở rộng', 'tiếp cận công nghệ mới', 'nhận được nhiều vốn đầu tư'], 0, '1', 'Ba phương án còn lại là cơ hội.'),
  ('01', 'B', 'Nguồn tư liệu nào được SGK gợi ý để tìm số liệu thương mại và đầu tư toàn cầu?', ['unctadstat.unctad.org', 'Trang mạng xã hội cá nhân', 'Diễn đàn trao đổi không rõ nguồn', 'Quảng cáo trên báo'], 0, '1', 'Cần dùng các trang web có độ tin cậy cao của các tổ chức quốc tế.'),
 ],
 tu=('02', 'V', 'Viết đoạn báo cáo ngắn (8 – 10 câu) về cơ hội và thách thức của khu vực hoá kinh tế đối với Việt Nam.',
     [('Nêu bối cảnh: Việt Nam tham gia ASEAN, các FTA khu vực.', 0.5, ['asean', 'hiep dinh', 'fta']), ('Cơ hội: thị trường nội khối, ưu đãi thương mại, thu hút đầu tư, việc làm.', 0.75, ['thi truong', 'uu dai', 'dau tu', 'viec lam']),
      ('Thách thức: cạnh tranh, chênh lệch trình độ, yêu cầu tiêu chuẩn cao.', 0.75, ['canh tranh', 'chenh lech', 'tieu chuan'])], 'Báo cáo cần có số liệu, dẫn chứng cụ thể.'),
 sum=('Cơ hội – thách thức', [('Cơ hội', 'Thị trường, vốn, công nghệ, việc làm')], [('Thách thức', 'Cạnh tranh, phụ thuộc, môi trường')]),
 links=dict(ex=['e03'])))

L.append(dict(n=4, hook='Các tổ chức quốc tế và khu vực có vai trò gì? Thế giới đang phải đối mặt với những vấn đề an ninh toàn cầu nào?',
 goals=[('01', 'Trình bày được một số tổ chức quốc tế và khu vực: Liên hợp quốc (UN), Tổ chức Thương mại Thế giới (WTO), Quỹ Tiền tệ Quốc tế (IMF), Diễn đàn Hợp tác Kinh tế châu Á – Thái Bình Dương (APEC).'),
        ('02', 'Trình bày được một số vấn đề an ninh toàn cầu hiện nay (an ninh lương thực, năng lượng, nguồn nước, an ninh mạng).'), ('03', 'Giải thích được sự cần thiết phải bảo vệ hoà bình trên thế giới.')],
 err=[('1', 'Nhầm năm thành lập, số thành viên, mục tiêu, năm Việt Nam gia nhập của UN, WTO, IMF, APEC'), ('2', 'Nhầm an ninh truyền thống với an ninh phi truyền thống')],
 slides=[
  ('html', 'Bốn tổ chức quốc tế và khu vực', '<table class="dtab"><thead><tr><th>Tổ chức</th><th>Thành lập</th><th>Thành viên (2021)</th><th>Việt Nam gia nhập</th><th>Tôn chỉ</th></tr></thead><tbody>'
     '<tr><td><b>UN</b> – Liên hợp quốc</td><td>1945</td><td>193</td><td>1977</td><td>Bảo đảm nền hoà bình và trật tự thế giới bền vững</td></tr>'
     '<tr><td><b>WTO</b> – Tổ chức Thương mại Thế giới</td><td>1995</td><td>164</td><td>2007 (thành viên thứ 150)</td><td>Nền thương mại toàn cầu tự do, thuận lợi, minh bạch</td></tr>'
     '<tr><td><b>IMF</b> – Quỹ Tiền tệ Quốc tế</td><td>1944</td><td>190</td><td>1976</td><td>Hợp tác tiền tệ, ổn định tài chính, tăng trưởng bền vững, giảm nghèo</td></tr>'
     '<tr><td><b>APEC</b> – Diễn đàn Hợp tác Kinh tế châu Á – Thái Bình Dương</td><td>1989</td><td>21 nền kinh tế</td><td>1998</td><td>Tự do thương mại, đầu tư, mở cửa khu vực châu Á – Thái Bình Dương</td></tr></tbody></table>', '01'),
  ('c', 'Mục tiêu hoạt động', [
     '<b>UN</b>: duy trì hoà bình, an ninh quốc tế; thúc đẩy quan hệ hữu nghị; hợp tác quốc tế tôn trọng quyền con người; trung tâm điều hoà nỗ lực quốc tế.',
     '<b>WTO</b>: thúc đẩy tăng trưởng thương mại; giải quyết tranh chấp thương mại trong hệ thống đa phương; nâng cao mức sống, tạo việc làm.',
     '<b>IMF</b>: hợp tác tiền tệ, hỗ trợ tài chính tạm thời cho thành viên gặp khó khăn; ổn định hệ thống tiền tệ quốc tế (tỉ giá, thanh toán).',
     '<b>APEC</b>: giữ vững tăng trưởng khu vực; tăng cường hệ thống đa phương mở; đẩy mạnh giao lưu hàng hoá – dịch vụ, vốn, công nghệ.'], None, '01'),
  ('c', 'An ninh toàn cầu', [
     'An ninh toàn cầu: trạng thái bình yên, ổn định, hoà bình của toàn thế giới; nhân tố quan trọng là <b>an ninh con người</b>.',
     '<b>An ninh truyền thống</b>: chính trị, quân sự (chiến tranh, xung đột vũ trang). <b>Phi truyền thống</b>: kinh tế, lương thực, năng lượng, nguồn nước, mạng…',
     '<b>Lương thực</b>: năm 2020 thế giới có khoảng 768 triệu người thiếu dinh dưỡng (FAO); nguyên nhân: xung đột, biến đổi khí hậu, thiên tai, dịch bệnh.',
     '<b>Năng lượng</b>: năng lượng hoá thạch chiếm 64,8% tổng tiêu thụ (IEA); giải pháp: tiết kiệm, năng lượng tái tạo, hợp tác (OPEC, UN).',
     '<b>Nguồn nước</b>: sử dụng kém hiệu quả, ô nhiễm, biến đổi khí hậu. <b>An ninh mạng</b>: thông tin sai, vi-rút, lộ dữ liệu cá nhân.'], None, '02'),
  ('c', 'Vì sao phải bảo vệ hoà bình?', [
     'Thế giới vẫn tồn tại chiến tranh, xung đột vũ trang, nội chiến, tranh chấp lãnh thổ, đói nghèo, biến đổi khí hậu… đe doạ hoà bình.',
     'Bảo vệ hoà bình giúp các nước <b>giải quyết các vấn đề an ninh toàn cầu</b> và bảo vệ đất nước ngày càng thịnh vượng.',
     'Cần tăng cường đối thoại, hợp tác trên cơ sở tôn trọng chủ quyền; nâng vai trò các tổ chức quốc tế.'],
   'Việt Nam là Uỷ viên không thường trực Hội đồng Bảo an Liên hợp quốc nhiệm kì 2020 – 2021 và tham gia lực lượng gìn giữ hoà bình.', '03'),
 ],
 mc=[
  ('01', 'B', 'Việt Nam là thành viên thứ 150 của Tổ chức Thương mại Thế giới (WTO) từ năm', ['2007', '1995', '1998', '1977'], 0, '1', 'WTO thành lập 1995; Việt Nam gia nhập năm 2007 (thành viên thứ 150). 1998 – APEC; 1977 – UN.'),
  ('01', 'B', 'Tổ chức có tôn chỉ “bảo đảm một nền hoà bình và trật tự thế giới bền vững” là', ['Liên hợp quốc (UN)', 'Quỹ Tiền tệ Quốc tế (IMF)', 'Tổ chức Thương mại Thế giới (WTO)', 'APEC'], 0, '1', 'UN thành lập năm 1945 với tôn chỉ bảo đảm hoà bình và trật tự thế giới bền vững.'),
  ('01', 'H', 'Hỗ trợ tài chính tạm thời cho các nước thành viên khi gặp khó khăn là mục tiêu của', ['IMF', 'WTO', 'APEC', 'UN'], 0, '1', 'IMF thúc đẩy hợp tác tiền tệ và hỗ trợ tài chính tạm thời cho thành viên.'),
  ('02', 'B', 'Vấn đề nào sau đây thuộc an ninh <b>truyền thống</b>?', ['Xung đột vũ trang', 'An ninh lương thực', 'An ninh nguồn nước', 'An ninh mạng'], 0, '2', 'An ninh truyền thống liên quan chính trị, quân sự; ba phương án còn lại là an ninh phi truyền thống.'),
  ('02', 'H', 'Giải pháp nào giúp đảm bảo an ninh năng lượng toàn cầu?', ['Tiết kiệm năng lượng và phát triển năng lượng tái tạo', 'Tăng khai thác than đá bằng mọi giá', 'Mỗi nước tự giải quyết, không hợp tác', 'Hạn chế tìm kiếm nguồn năng lượng mới'], 0, '2', 'SGK: tiết kiệm năng lượng, phát triển năng lượng tái tạo, khai thác hợp lí, hợp tác quốc tế.'),
  ('03', 'H', 'Bảo vệ hoà bình thế giới là cần thiết chủ yếu vì', ['hoà bình là điều kiện để giải quyết các vấn đề an ninh toàn cầu và phát triển', 'hoà bình giúp mọi nước có cùng trình độ phát triển', 'hoà bình xoá bỏ hoàn toàn các tổ chức quốc tế', 'các nước không còn cần hợp tác với nhau'], 0, '2', 'Bảo vệ hoà bình giúp các nước giải quyết các vấn đề an ninh toàn cầu, bảo vệ đất nước thịnh vượng.'),
 ],
 ds=('01', 'H', 'Về Diễn đàn Hợp tác Kinh tế châu Á – Thái Bình Dương (APEC):',
     ['APEC được thành lập năm 1989.', 'APEC có 21 nền kinh tế thành viên.', 'Việt Nam gia nhập APEC năm 2007.', 'Tôn chỉ của APEC là thúc đẩy tự do thương mại, đầu tư và mở cửa trong khu vực.'],
     [True, True, False, True], 'Việt Nam gia nhập APEC năm 1998 (năm 2007 là WTO).'),
 tln=('01', 'B', 'Tính đến năm 2021, Liên hợp quốc có bao nhiêu quốc gia thành viên?', '193', 0, 'thành viên', 'Năm 2021 UN có 193 thành viên.'),
 tu=('02', 'H', 'Trình bày vấn đề an ninh lương thực: khái niệm, nguyên nhân mất an ninh lương thực và giải pháp.',
     [('Khái niệm: mọi người có quyền tiếp cận nguồn lương thực đầy đủ, an toàn để duy trì cuộc sống khoẻ mạnh.', 0.5, ['tiep can', 'luong thuc', 'day du', 'an toan']),
      ('Nguyên nhân: xung đột vũ trang, chiến tranh, biến đổi khí hậu, thiên tai, dịch bệnh làm gián đoạn sản xuất, cung ứng.', 0.75, ['xung dot', 'bien doi khi hau', 'thien tai', 'dich benh']),
      ('Giải pháp: cứu trợ nhân đạo; đẩy mạnh sản xuất, cơ cấu lại, đầu tư nông nghiệp; nâng vai trò FAO, WFP, WBG.', 0.75, ['cuu tro', 'san xuat', 'fao', 'to chuc'])], 'Có thể dẫn số liệu: năm 2020 khoảng 768 triệu người thiếu dinh dưỡng.'),
 sum=('Tổ chức & an ninh', [('Tổ chức', 'UN 1945 · IMF 1944 · WTO 1995 · APEC 1989'), ('Việt Nam', 'IMF 1976 · UN 1977 · APEC 1998 · WTO 2007')], [('An ninh phi truyền thống', 'Lương thực, năng lượng, nguồn nước, mạng'), ('Hoà bình', 'Đối thoại, hợp tác, tôn trọng chủ quyền')]),
 links=dict(hsg='11-01')))

L.append(dict(n=5, hook='Vì sao tri thức được coi là “lực lượng sản xuất trực tiếp” trong nền kinh tế hiện đại?',
 goals=[('01', 'Trình bày được khái niệm và đặc điểm của nền kinh tế tri thức.'), ('02', 'Viết được báo cáo về đặc điểm và biểu hiện của nền kinh tế tri thức.')],
 err=[('1', 'Nhầm đặc điểm, biểu hiện của nền kinh tế tri thức')],
 slides=[
  ('c', 'Kinh tế tri thức là gì?', ['Nền kinh tế phát triển dựa trên <b>sức mạnh của tri thức</b> để sử dụng hiệu quả các nguồn lực kinh tế.',
     'Bao gồm hoạt động chuyển giao, cải tiến, nghiên cứu công nghệ nhằm tạo ra nhiều của cải vật chất, nâng cao chất lượng sống.'], None, '01'),
  ('c', 'Năm đặc điểm', ['Tri thức là <b>lực lượng sản xuất trực tiếp</b> – nguồn lực quyết định nhất.', 'Dựa ngày càng nhiều vào thành tựu <b>khoa học – công nghệ</b>, nhất là công nghệ cao.',
     'Cơ cấu lao động chuyển dịch: giảm lao động trực tiếp, tăng <b>lao động trí tuệ</b>; học tập, sáng tạo thành nhu cầu thường xuyên.', '<b>Quyền sở hữu trí tuệ</b> ngày càng quan trọng.', 'Là nền kinh tế <b>toàn cầu</b> – phân công lao động quốc tế, chuỗi giá trị kết nối các quốc gia.'], None, '01'),
  ('c', 'Biểu hiện & gợi ý báo cáo', ['Cơ cấu ngành chuyển đổi nhanh theo hướng tăng giá trị gia tăng.', 'Tốc độ đổi mới nhanh; sản xuất công nghệ trở thành ngành sản xuất đặc biệt.', 'Đặc tính, cơ cấu và chất lượng nguồn nhân lực thay đổi.',
     'Cấu trúc báo cáo: 1. Khái niệm · 2. Đặc điểm · 3. Biểu hiện. Nguồn: scholar.google.com (từ khoá “kinh tế tri thức”), sách, báo cáo.'], None, '02'),
 ],
 mc=[
  ('01', 'B', 'Trong nền kinh tế tri thức, nguồn lực có vị trí quyết định nhất của sản xuất là', ['tri thức', 'tài nguyên thiên nhiên', 'vốn vay nước ngoài', 'lao động giản đơn'], 0, '1', 'Tri thức là lực lượng sản xuất trực tiếp, nguồn lực quyết định nhất.'),
  ('01', 'H', 'Cơ cấu lao động trong nền kinh tế tri thức chuyển dịch theo hướng', ['tăng lao động trí tuệ, giảm lao động trực tiếp làm ra sản phẩm', 'tăng lao động nông nghiệp', 'tăng lao động giản đơn', 'giảm vai trò của học tập, sáng tạo'], 0, '1', 'Nguồn nhân lực nhanh chóng được tri thức hoá.'),
  ('01', 'H', 'Vì sao quyền sở hữu trí tuệ ngày càng quan trọng trong nền kinh tế tri thức?', ['Là bảo đảm pháp lí để tri thức và đổi mới sáng tạo tiếp tục được tạo ra, duy trì, phát triển', 'Giúp hạn chế phổ biến công nghệ', 'Giảm chi phí nghiên cứu khoa học', 'Thay thế lao động trí tuệ'], 0, '1', 'Bảo hộ quyền sở hữu trí tuệ là nguyên tắc cơ bản của nền kinh tế tri thức.'),
 ],
 tu=('02', 'V', 'Nêu các đặc điểm của nền kinh tế tri thức và lấy một ví dụ biểu hiện ở Việt Nam.',
     [('Tri thức là lực lượng sản xuất trực tiếp; dựa vào thành tựu khoa học – công nghệ.', 0.5, ['tri thuc', 'luc luong san xuat', 'khoa hoc', 'cong nghe']),
      ('Lao động trí tuệ tăng; quyền sở hữu trí tuệ quan trọng; kinh tế toàn cầu.', 0.75, ['lao dong tri tue', 'so huu tri tue', 'toan cau']),
      ('Ví dụ phù hợp (công nghệ thông tin, chuyển đổi số, khởi nghiệp sáng tạo…).', 0.75, ['cong nghe thong tin', 'chuyen doi so', 'khoi nghiep', 'phan mem'])], 'Đủ 5 đặc điểm, có ví dụ thực tế.'),
 sum=('Kinh tế tri thức', [('Đặc điểm', 'Tri thức · KH-CN · lao động trí tuệ'), ('', 'Sở hữu trí tuệ · toàn cầu')], [('Biểu hiện', 'Giá trị gia tăng cao, đổi mới nhanh, nhân lực chất lượng')]),
 links=dict()))
