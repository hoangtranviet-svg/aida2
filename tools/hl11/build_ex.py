# Bài tập "Phòng số liệu" – Địa lí 11 (KNTT). Số liệu chép đúng từ SGK; số liệu xử lí được tính tự động.
import json, math, sys, re
sys.path.insert(0, '/home/claude/hsg/tools')
import names
names.N.update({'I-xra-en': 'Israel', 'Gru-di-a': 'Georgia', 'A-déc-bai-gian': 'Azerbaijan', 'Gioóc-đa-ni': 'Jordan', 'Li-băng': 'Lebanon', 'Y-ê-men': 'Yemen',
  'Brúc-xen': 'Brussels', 'Phrăng-phuốc': 'Frankfurt', 'Đu-bai': 'Dubai', 'Ten A-víp': 'Tel Aviv', 'I-xtan-bun': 'Istanbul', 'Ri-ô đê Gia-nê-rô': 'Rio de Janeiro',
  'Bô-gô-ta': 'Bogotá', 'Li-ma': 'Lima', 'Ma-xtrích': 'Maastricht', 'Đô-ha': 'Doha', 'An-ca-ra': 'Ankara', 'Ba-cu': 'Baku', 'Chan-gi': 'Changi', 'Xu-va-na-bu-mi': 'Suvarnabhumi',
  'Ba-li': 'Bali', 'Ba-gan': 'Bagan', 'Ăng-co Vát': 'Angkor Wat', 'Băng Cốc': 'Bangkok', 'Y-an-gun': 'Yangon', 'Xi-ri': 'Syria', 'U-ru-goay': 'Uruguay', 'Pa-ra-goay': 'Paraguay',
  'Ri-át': 'Riyadh', 'Bát-đa': 'Baghdad', 'Tê-hê-ran': 'Tehran', 'Xuy-ê': 'Suez', 'Ca-xpi': 'Caspian', 'A-ráp': 'Arabian', 'Pa-le-xtin': 'Palestine', 'Ba-ranh': 'Bahrain',
  'Mi-xi-xi-pi': 'Mississippi', 'Mít-xu-ri': 'Missouri', 'Cô-lô-ra-đô': 'Colorado', 'Cô-lum-bi-a': 'Columbia', 'Ma-xcát': 'Muscat', 'Cô-pa-ca-ba-na': 'Copacabana'})
names.N.update({'Tô-ky-ô': 'Tokyo', 'Na-gô-i-a': 'Nagoya', 'Sin-can-xen': 'Shinkansen', 'Giô-han-ne-xbua': 'Johannesburg', 'Po Ê-li-da-bét': 'Port Elizabeth', 'Đrê-ken-béc': 'Drakensberg',
  'O-ran-giơ': 'Orange', 'Lim-pô-pô': 'Limpopo', 'A-đê-lai': 'Adelaide', 'Pớc': 'Perth', 'Hao-xtơn': 'Houston', 'Si-ca-gô': 'Chicago', 'Lốt An-giơ-lét': 'Los Angeles', 'Niu Oóc': 'New York',
  'Xan Phran-xi-xcô': 'San Francisco', 'Át-lan-ta': 'Atlanta', 'Đi-troi': 'Detroit', 'Bô-xtơn': 'Boston', 'Phi-la-đen-phi-a': 'Philadelphia', 'Xít-tơn': 'Seattle', 'Xit-tơn': 'Seattle', 'Đa-lát': 'Dallas',
  'Kha-ba-rốp': 'Khabarovsk', 'Ê-ca-tê-rin-bua': 'Yekaterinburg', 'Ba-ren': 'Barents', 'Ô-khốt': 'Okhotsk', 'Cư-rô-si-ô': 'Kuroshio', 'Ôi-a-si-ô': 'Oyashio', 'Si-na-nô': 'Shinano', 'Bi-oa': 'Biwa',
  'Ca-oa-xa-ki': 'Kawasaki', 'I-ô-cô-ha-ma': 'Yokohama', 'Cô-bê': 'Kobe', 'Ky-ô-tô': 'Kyoto', 'Phu-cu-ô-ca': 'Fukuoka', 'Xáp-pô-rô': 'Sapporo', 'Na-ga-xa-ki': 'Nagasaki', 'Can-bê-ra': 'Canberra',
  'U-lu-ru': 'Uluru', 'Can-dát Xi-ti': 'Kansas City', 'Mai-a-mi': 'Miami', 'Si-li-côn': 'Silicon', 'Niu Oóc-lin': 'New Orleans', 'Tếch-dát': 'Texas', 'Cu-si-rô': 'Kushiro', 'Mát-xu-ya-ma': 'Matsuyama',
  'Cô-chi': 'Kochi', 'Ma-nhi-tơ-gioóc': 'Magnitogorsk', 'Vô-rô-ne-giơ': 'Voronezh', 'Đông Luân Đôn': 'East London', 'Pri-tô-ri-a': 'Pretoria', 'Ken-bơ-lây': 'Kimberley', 'Đác-uyn': 'Darwin',
  'Ta-xma-ni-a': 'Tasmania', 'Ku-ri-lơ': 'Kuril', 'Ca-ra': 'Kara', 'Pha-ra-đây': 'Faraday', 'Kếp Tao': 'Cape Town', 'Tô-hô-cư': 'Tohoku', 'Can-tô': 'Kanto', 'Chu-bu': 'Chubu', 'Can-sai': 'Kansai',
  'Chu-gô-cư': 'Chugoku', 'Bê-gô-rốt': 'Belgorod', 'Xmô-len': 'Smolensk', 'Iếc-cút': 'Irkutsk', 'Nô-vô-xi-biếc': 'Novosibirsk', 'Quin-xlen': 'Queensland', 'Niu Xao Uên': 'New South Wales',
  'Vích-to-ri-a': 'Victoria', 'Mi-chi-gân': 'Michigan', 'Ca-li-phoóc-ni-a': 'California', 'Oa-sinh-tơn': 'Washington', 'Xắc-ra-men-tô': 'Sacramento', 'Ô-xa-ka': 'Osaka', 'Cư-xát-xư': 'Kusatsu', 'Ha-cô-nê': 'Hakone', 'Bép-pu': 'Beppu'})
names.KEYS = sorted([k for k in names.N if k not in names.SKIP], key=len, reverse=True)
names.RX = re.compile(r'(?<![\wÀ-ỹ-])(' + '|'.join(re.escape(k) for k in names.KEYS) + r')(?![\wÀ-ỹ-])(?!\s*\))')
en = names.en
UAE = 'UAE (Các TVQ A-rập Thống nhất)'
T = json.load(open('/home/claude/hl11/sgk11_tables.json'))

def f(v, dp=1):
    s = f'{abs(v):,.{dp}f}'.replace(',', ' ').replace('.', ',')
    return ('-' if v < 0 else '') + s
def lab(s): return UAE if 'TVQ' in s else en(s)

for k, t in T.items():
    t['rows'] = [[lab(r[0])] + r[1:] for r in t['rows']]
    t['title'] = en(t['title'])

CH = {'cot': 'Cột (đơn / ghép)', 'cotchong': 'Cột chồng (100%)', 'duong': 'Đường', 'tron': 'Tròn', 'mien': 'Miền', 'kethop': 'Kết hợp cột và đường'}
EX = []
def col(t, i): return [r[i + 1] for r in T[t]['rows']]
def rows(t): return [r[0] for r in T[t]['rows']]
def yrs(t): return [int(r) for r in rows(t)]

def add(**k):
    k['task'] = en(k['task']); k['model']['nx'] = [en(x) for x in k['model']['nx']]; k['model']['gt'] = [en(x) for x in k['model']['gt']]
    k['chart']['title'] = en(k['chart']['title'])
    EX.append(k)

# ---------- Bài 1 ----------
g = col('b1_1', 0)
add(id='e01', bai=1, tbl='b1_1', cols=[0], sgk=False, kind='bar',
    task='Dựa vào bảng 1.1, vẽ biểu đồ thể hiện GNI/người của một số nước năm 2020. Nêu nhận xét và giải thích.',
    choose={'key': 'cot', 'why': 'Đề yêu cầu so sánh <b>quy mô (độ lớn)</b> của một chỉ tiêu giữa nhiều đối tượng (6 nước) tại <b>một thời điểm</b> → biểu đồ cột đơn là phù hợp nhất.'},
    chart={'x': rows('b1_1'), 'xn': None, 'series': [{'n': 'GNI/người', 'v': g, 'ax': 0, 't': 'bar'}], 'u': ['USD'], 'title': 'Biểu đồ GNI/người của một số nước năm 2020'},
    model={'nx': [f'GNI/người có sự <b>chênh lệch rất lớn</b> giữa hai nhóm nước.',
                  f'Nhóm nước phát triển có GNI/người cao, đều trên 40 000 USD: Hoa Kỳ cao nhất ({f(g[1],0)} USD), Đức {f(g[0],0)} USD, Nhật Bản {f(g[2],0)} USD.',
                  f'Nhóm nước đang phát triển có GNI/người thấp, đều dưới 8 000 USD: Bra-xin {f(g[3],0)} USD, Cộng hoà Nam Phi {f(g[4],0)} USD, Việt Nam thấp nhất ({f(g[5],0)} USD).',
                  f'GNI/người của Hoa Kỳ gấp khoảng {f(g[1]/g[5])} lần Việt Nam.'],
           'gt': ['Các nước phát triển có trình độ phát triển kinh tế cao, công nghiệp hoá từ sớm, năng suất lao động cao, ngành dịch vụ chiếm tỉ trọng lớn và tập trung vào các sản phẩm có hàm lượng khoa học – công nghệ, tri thức cao.',
                  'Các nước đang phát triển có quy mô kinh tế nhỏ hơn, đang trong quá trình công nghiệp hoá – hiện đại hoá, năng suất lao động còn thấp.']})

a = [col('b1_3', i) for i in (1, 2, 3)]
add(id='e02', bai=1, tbl='b1_3', cols=[1, 2, 3], sgk=False, kind='stack',
    task='Dựa vào bảng 1.3, vẽ biểu đồ thể hiện cơ cấu dân số theo nhóm tuổi của một số nước năm 2020. Nêu nhận xét về sự khác biệt giữa hai nhóm nước.',
    choose={'key': 'cotchong', 'why': 'Đề yêu cầu thể hiện <b>cơ cấu</b> (tỉ lệ %, tổng 100%). Có tới <b>6 đối tượng</b> nên nếu vẽ tròn phải vẽ 6 hình tròn rất khó so sánh → chọn biểu đồ cột chồng 100% (mỗi nước một cột).'},
    chart={'x': rows('b1_3'), 'xn': None, 'series': [{'n': 'Dưới 15 tuổi', 'v': a[0]}, {'n': 'Từ 15 đến 64 tuổi', 'v': a[1]}, {'n': 'Từ 65 tuổi trở lên', 'v': a[2]}], 'u': ['%'], 'title': 'Biểu đồ cơ cấu dân số theo nhóm tuổi của một số nước năm 2020'},
    model={'nx': ['Cơ cấu dân số theo tuổi có sự khác biệt rõ giữa hai nhóm nước.',
                  f'Nhóm nước phát triển có <b>cơ cấu dân số già</b>: tỉ lệ dưới 15 tuổi thấp ({f(min(a[0][:3]))}–{f(max(a[0][:3]))}%), tỉ lệ từ 65 tuổi trở lên cao ({f(min(a[2][:3]))}–{f(max(a[2][:3]))}%); Nhật Bản già nhất ({f(a[2][2])}% từ 65 tuổi trở lên).',
                  f'Nhóm nước đang phát triển có <b>cơ cấu dân số trẻ</b> (đang có xu hướng già hoá): tỉ lệ dưới 15 tuổi cao ({f(min(a[0][3:]))}–{f(max(a[0][3:]))}%), tỉ lệ từ 65 tuổi trở lên thấp ({f(min(a[2][3:]))}–{f(max(a[2][3:]))}%).',
                  f'Tỉ lệ nhóm 15–64 tuổi của các nước đang phát triển ({f(min(a[1][3:]))}–{f(max(a[1][3:]))}%) nhìn chung cao hơn nước phát triển → nguồn lao động dồi dào.'],
           'gt': [f'Các nước phát triển có tỉ lệ tăng tự nhiên rất thấp, thậm chí âm (Nhật Bản {f(col("b1_3",0)[2])}%, Đức {f(col("b1_3",0)[0])}%), tuổi thọ trung bình cao (Nhật Bản {f(col("b1_3",5)[2])} năm) → dân số già.',
                  'Các nước đang phát triển có tỉ lệ tăng tự nhiên còn cao hơn, tuổi thọ thấp hơn → dân số trẻ.']})

# ---------- Bài 2 ----------
xk, nk = col('b2', 0), col('b2', 1); cc = [round(x - y, 1) for x, y in zip(xk, nk)]
add(id='e03', bai=2, tbl='b2', cols=[0, 1], sgk=False, kind='bar',
    task='Dựa vào bảng 2, vẽ biểu đồ thể hiện trị giá xuất khẩu và nhập khẩu hàng hoá, dịch vụ của thế giới giai đoạn 2000 – 2020. Nêu nhận xét.',
    choose={'key': 'cot', 'why': 'Hai chỉ tiêu <b>cùng đơn vị</b> (tỉ USD), thể hiện <b>quy mô</b> qua các năm, số năm không nhiều → biểu đồ cột ghép (mỗi năm 2 cột).'},
    proc={'q': 'Tính cán cân thương mại (xuất khẩu – nhập khẩu) của thế giới qua các năm.', 'f': 'Cán cân = Xuất khẩu – Nhập khẩu', 'u': 'tỉ USD', 'dp': 1, 'cells': [{'l': y, 'v': v} for y, v in zip(rows('b2'), cc)]},
    chart={'x': rows('b2'), 'xn': yrs('b2'), 'series': [{'n': 'Xuất khẩu', 'v': xk, 'ax': 0, 't': 'bar'}, {'n': 'Nhập khẩu', 'v': nk, 'ax': 0, 't': 'bar'}], 'u': ['tỉ USD'], 'title': 'Biểu đồ trị giá xuất khẩu và nhập khẩu hàng hoá, dịch vụ của thế giới giai đoạn 2000 – 2020'},
    model={'nx': [f'Giai đoạn 2000 – 2020, trị giá xuất khẩu và nhập khẩu của thế giới đều <b>tăng nhanh</b>: xuất khẩu tăng từ {f(xk[0])} lên {f(xk[-1])} tỉ USD (gấp {f(xk[-1]/xk[0],2)} lần), nhập khẩu tăng từ {f(nk[0])} lên {f(nk[-1])} tỉ USD (gấp {f(nk[-1]/nk[0],2)} lần).',
                  f'Tăng liên tục đến năm 2019 (xuất khẩu đạt {f(xk[4])} tỉ USD); năm 2020 giảm (xuất khẩu còn {f(xk[5])} tỉ USD).',
                  f'Trị giá xuất khẩu luôn lớn hơn nhập khẩu; cán cân thương mại dương và có xu hướng tăng (từ {f(cc[0])} lên {f(cc[-1])} tỉ USD).'],
           'gt': ['Toàn cầu hoá kinh tế: các dòng hàng hoá – dịch vụ, vốn được tự do dịch chuyển, các nước tham gia nhiều hiệp định thương mại song phương và đa phương, xuất hiện các hình thức thương mại mới (thương mại điện tử…).',
                  'Năm 2020 giảm do ảnh hưởng của dịch bệnh làm gián đoạn sản xuất và chuỗi cung ứng.']})

# ---------- Bài 6 ----------
d, r = col('h6_4', 0), col('h6_4', 1)
add(id='e04', bai=6, tbl='h6_4', cols=[0, 1], sgk=True, kind='combo',
    task='Dựa vào hình 6.4, vẽ biểu đồ thể hiện số dân và tỉ lệ tăng dân số của khu vực Mỹ La-tinh giai đoạn 2000 – 2020. Nhận xét sự thay đổi số dân và tỉ lệ tăng dân số.',
    choose={'key': 'kethop', 'why': 'Có <b>hai chỉ tiêu khác đơn vị</b> (triệu người và %) cần thể hiện trên cùng một biểu đồ theo thời gian → biểu đồ kết hợp: cột (số dân) và đường (tỉ lệ tăng), hai trục tung.'},
    chart={'x': rows('h6_4'), 'xn': yrs('h6_4'), 'series': [{'n': 'Số dân', 'v': d, 'ax': 0, 't': 'bar'}, {'n': 'Tỉ lệ tăng dân số', 'v': r, 'ax': 1, 't': 'line'}], 'u': ['triệu người', '%'], 'title': 'Biểu đồ số dân và tỉ lệ tăng dân số của khu vực Mỹ La-tinh giai đoạn 2000 – 2020'},
    model={'nx': [f'Số dân Mỹ La-tinh <b>tăng liên tục</b>: từ {f(d[0])} triệu người (2000) lên {f(d[-1])} triệu người (2020), tăng {f(d[-1]-d[0])} triệu người.',
                  f'Tỉ lệ tăng dân số <b>giảm liên tục</b>: từ {f(r[0],2)}% (2000) xuống {f(r[-1],2)}% (2020).',
                  'Số dân vẫn tăng vì quy mô dân số lớn, dù tỉ lệ tăng giảm.'],
           'gt': ['Tỉ lệ tăng giảm do mức sinh giảm, kết quả của chính sách dân số, trình độ phát triển kinh tế – xã hội và đô thị hoá cao.',
                  'Quy mô dân số lớn nên mỗi năm vẫn tăng thêm nhiều người.']})

s = [col('b6_1', i) for i in range(3)]
add(id='e05', bai=6, tbl='b6_1', cols=[0, 1, 2], sgk=False, kind='area',
    task='Dựa vào bảng 6.1, vẽ biểu đồ thể hiện sự chuyển dịch cơ cấu dân số theo tuổi ở khu vực Mỹ La-tinh giai đoạn 2000 – 2020. Nêu nhận xét.',
    choose={'key': 'mien', 'why': 'Từ khoá <b>“chuyển dịch cơ cấu”</b> với <b>4 năm</b> (nhiều hơn 3 thời điểm) → biểu đồ miền. Nếu chỉ có 1–3 năm thì dùng biểu đồ tròn.'},
    chart={'x': rows('b6_1'), 'xn': yrs('b6_1'), 'series': [{'n': 'Dưới 15 tuổi', 'v': s[0]}, {'n': 'Từ 15 đến 64 tuổi', 'v': s[1]}, {'n': 'Từ 65 tuổi trở lên', 'v': s[2]}], 'u': ['%'], 'title': 'Biểu đồ cơ cấu dân số theo tuổi ở khu vực Mỹ La-tinh giai đoạn 2000 – 2020'},
    model={'nx': ['Cơ cấu dân số theo tuổi của Mỹ La-tinh có sự chuyển dịch theo hướng <b>già hoá</b>.',
                  f'Tỉ lệ nhóm dưới 15 tuổi giảm liên tục: từ {f(s[0][0])}% xuống {f(s[0][-1])}% (giảm {f(s[0][0]-s[0][-1])} điểm %).',
                  f'Tỉ lệ nhóm 15–64 tuổi tăng: từ {f(s[1][0])}% lên {f(s[1][-1])}% (tăng {f(s[1][-1]-s[1][0])} điểm %), chiếm tỉ lệ lớn nhất → cơ cấu dân số vàng.',
                  f'Tỉ lệ nhóm từ 65 tuổi trở lên tăng: từ {f(s[2][0])}% lên {f(s[2][-1])}%.'],
           'gt': ['Tỉ lệ sinh giảm (tỉ lệ tăng dân số năm 2020 chỉ còn 0,94%) nên nhóm trẻ giảm.',
                  'Chất lượng cuộc sống, y tế được cải thiện, tuổi thọ trung bình tăng nên nhóm già tăng.']})

# ---------- Bài 7 ----------
v = col('b7_2', 0)
add(id='e06', bai=7, tbl='b7_2', cols=[0], sgk=True, kind='line',
    task='Dựa vào bảng 7.2, vẽ biểu đồ thể hiện tốc độ tăng GDP của khu vực Mỹ La-tinh giai đoạn 1961 – 2020. Nêu nhận xét.',
    choose={'key': 'duong', 'why': 'Từ khoá <b>“tốc độ tăng”</b> qua <b>nhiều năm</b> → biểu đồ đường. Lưu ý: có giá trị âm (năm 2020) nên trục tung phải có phần âm; khoảng cách năm phải đúng tỉ lệ (1961 → 1980 dài hơn 2019 → 2020).'},
    chart={'x': rows('b7_2'), 'xn': yrs('b7_2'), 'series': [{'n': 'Tốc độ tăng GDP', 'v': v, 'ax': 0, 't': 'line'}], 'u': ['%'], 'title': 'Biểu đồ tốc độ tăng GDP của khu vực Mỹ La-tinh giai đoạn 1961 – 2020'},
    model={'nx': ['Tốc độ tăng GDP của Mỹ La-tinh <b>không ổn định</b>, có xu hướng giảm.',
                  f'Giai đoạn 1961 – 1980 tăng khá cao ({f(v[0])}% → {f(v[1])}%); năm 2000 giảm còn {f(v[2])}%, năm 2010 tăng lại {f(v[3])}%.',
                  f'Năm 2019 rất thấp ({f(v[4])}%), năm 2020 tăng trưởng âm ({f(v[5])}%).'],
           'gt': ['Nền kinh tế phần lớn các nước phụ thuộc nhiều vào nước ngoài (vốn, công nghệ, thị trường).',
                  'Bất ổn về chính trị, xã hội; ảnh hưởng của thiên tai, dịch bệnh (năm 2020).',
                  'Một số nước đã cải cách kinh tế, hội nhập, tự do hoá thương mại nên có giai đoạn tăng trưởng khá (2010).']})

g0, g1 = col('b7_1', 2), col('b7_1', 3); ti = [round(b / a_, 2) for a_, b in zip(g0, g1)]
add(id='e07', bai=7, tbl='b7_1', cols=[2, 3], sgk=False, kind='bar',
    task='Dựa vào bảng 7.1, vẽ biểu đồ thể hiện GDP/người của một số quốc gia Mỹ La-tinh năm 2000 và năm 2020. Nêu nhận xét.',
    choose={'key': 'cot', 'why': 'So sánh <b>độ lớn</b> của một chỉ tiêu giữa <b>4 nước</b> ở <b>2 năm</b> → biểu đồ cột ghép (mỗi nước 2 cột).'},
    proc={'q': 'Tính GDP/người năm 2020 gấp bao nhiêu lần năm 2000 ở mỗi nước.', 'f': 'Số lần = GDP/người 2020 : GDP/người 2000', 'u': 'lần', 'dp': 2, 'cells': [{'l': n, 'v': x} for n, x in zip(rows('b7_1'), ti)]},
    chart={'x': rows('b7_1'), 'xn': None, 'series': [{'n': 'Năm 2000', 'v': g0, 'ax': 0, 't': 'bar'}, {'n': 'Năm 2020', 'v': g1, 'ax': 0, 't': 'bar'}], 'u': ['USD'], 'title': 'Biểu đồ GDP/người của một số quốc gia Mỹ La-tinh năm 2000 và năm 2020'},
    model={'nx': ['GDP/người của cả 4 nước đều <b>tăng</b> trong giai đoạn 2000 – 2020 nhưng mức tăng khác nhau.',
                  f'Chi-lê tăng nhanh nhất (gấp {f(ti[3],2)} lần), từ {f(g0[3],0)} USD lên {f(g1[3],0)} USD, trở thành nước có GDP/người cao nhất năm 2020.',
                  f'Bra-xin gấp {f(ti[1],2)} lần; Mê-hi-cô ({f(ti[2],2)} lần) và Ác-hen-ti-na ({f(ti[0],2)} lần) tăng chậm.',
                  f'Năm 2020, Bra-xin có GDP/người thấp nhất ({f(g1[1],0)} USD) dù có quy mô GDP lớn nhất khu vực.'],
           'gt': ['Các nước có nguồn lực phát triển khác nhau; một số nước cải cách kinh tế, tích cực hội nhập nên tăng nhanh.',
                  'Bra-xin có số dân rất đông (211,8 triệu người) nên GDP/người thấp.']})

# ---------- Bài 8 ----------
gd, tg = col('b8_1', 0), col('b8_1', 1)
add(id='e08', bai=8, tbl='b8_1', cols=[0, 1], sgk=False, kind='combo',
    task='Dựa vào bảng 8.1, vẽ biểu đồ thể hiện quy mô GDP và tốc độ tăng GDP của Bra-xin giai đoạn 2000 – 2020. Nêu nhận xét.',
    choose={'key': 'kethop', 'why': '<b>Hai chỉ tiêu khác đơn vị</b> (tỉ USD và %) theo thời gian → biểu đồ kết hợp: cột (quy mô GDP), đường (tốc độ tăng GDP). Trục % phải có phần âm.'},
    chart={'x': rows('b8_1'), 'xn': yrs('b8_1'), 'series': [{'n': 'Quy mô GDP', 'v': gd, 'ax': 0, 't': 'bar'}, {'n': 'Tốc độ tăng GDP', 'v': tg, 'ax': 1, 't': 'line'}], 'u': ['tỉ USD', '%'], 'title': 'Biểu đồ quy mô và tốc độ tăng GDP của Bra-xin giai đoạn 2000 – 2020'},
    model={'nx': [f'Quy mô GDP của Bra-xin <b>tăng nhưng không ổn định</b>: tăng từ {f(gd[0])} tỉ USD (2000) lên cao nhất {f(gd[2])} tỉ USD (2010), sau đó giảm còn {f(gd[-1])} tỉ USD (2020).',
                  f'Tốc độ tăng GDP <b>biến động mạnh</b>: cao nhất {f(tg[2])}% (2010), âm vào năm 2015 ({f(tg[3])}%) và 2020 ({f(tg[5])}%).'],
           'gt': ['Kinh tế phụ thuộc nhiều vào nước ngoài (vốn, công nghệ, thị trường), xuất khẩu chủ yếu nông sản, khoáng sản nên dễ chịu tác động của giá cả thế giới.',
                  'Bất ổn chính trị – xã hội; năm 2020 chịu ảnh hưởng của dịch bệnh.']})

b8 = [col('b8_2', i) for i in range(4)]
add(id='e09', bai=8, tbl='b8_2', cols=[0, 1, 2, 3], sgk=False, kind='area',
    task='Dựa vào bảng 8.2, vẽ biểu đồ thể hiện sự chuyển dịch cơ cấu GDP của Bra-xin giai đoạn 2000 – 2020. Nêu nhận xét.',
    choose={'key': 'mien', 'why': '<b>“Chuyển dịch cơ cấu”</b> qua <b>6 năm</b> → biểu đồ miền (khoảng cách năm đúng tỉ lệ: 2019 – 2020 chỉ cách 1 năm).'},
    chart={'x': rows('b8_2'), 'xn': yrs('b8_2'), 'series': [{'n': 'Nông nghiệp, lâm nghiệp và thuỷ sản', 'v': b8[0]}, {'n': 'Công nghiệp và xây dựng', 'v': b8[1]}, {'n': 'Dịch vụ', 'v': b8[2]}, {'n': 'Thuế sản phẩm trừ trợ cấp', 'v': b8[3]}], 'u': ['%'], 'title': 'Biểu đồ cơ cấu GDP của Bra-xin giai đoạn 2000 – 2020'},
    model={'nx': ['Cơ cấu GDP của Bra-xin chuyển dịch theo hướng <b>tăng tỉ trọng dịch vụ, giảm tỉ trọng công nghiệp và xây dựng</b>.',
                  f'Dịch vụ chiếm tỉ trọng lớn nhất và tăng từ {f(b8[2][0])}% lên {f(b8[2][-1])}%.',
                  f'Công nghiệp và xây dựng giảm từ {f(b8[1][0])}% xuống {f(b8[1][-1])}%.',
                  f'Nông nghiệp, lâm nghiệp và thuỷ sản chiếm tỉ trọng nhỏ nhất, dao động {f(min(b8[0]))}–{f(max(b8[0]))}%.'],
           'gt': ['Phù hợp xu hướng chung của khu vực Mỹ La-tinh: ngành dịch vụ (ngoại thương, du lịch) được đẩy mạnh.',
                  'Năm 2020 tỉ trọng nông nghiệp tăng do công nghiệp, dịch vụ bị ảnh hưởng mạnh bởi dịch bệnh.']})

# ---------- Bài 9 ----------
ds, gp = col('b9_1', 1), col('b9_1', 2)
ids = [round(x / ds[0] * 100, 1) for x in ds]; igp = [round(x / gp[0] * 100, 1) for x in gp]
add(id='e10', bai=9, tbl='b9_1', cols=[1, 2], sgk=False, kind='line',
    task='Dựa vào bảng 9.1, vẽ biểu đồ thể hiện tốc độ tăng trưởng số dân và GDP của EU giai đoạn 1957 – 2021 (lấy năm 1957 = 100%). Nêu nhận xét.',
    choose={'key': 'duong', 'why': 'Từ khoá <b>“tốc độ tăng trưởng”</b> của hai chỉ tiêu khác đơn vị → phải <b>xử lí thành % (năm gốc = 100%)</b> rồi vẽ biểu đồ đường, mỗi chỉ tiêu một đường, cùng xuất phát từ 100%.'},
    proc={'q': 'Tính tốc độ tăng trưởng (năm 1957 = 100%).', 'f': 'Tốc độ tăng trưởng năm n = (Giá trị năm n : Giá trị năm 1957) × 100', 'u': '%', 'dp': 1,
          'cells': [{'l': f'Số dân {y}', 'v': x} for y, x in zip(rows('b9_1')[1:], ids[1:])] + [{'l': f'GDP {y}', 'v': x} for y, x in zip(rows('b9_1')[1:], igp[1:])]},
    chart={'x': rows('b9_1'), 'xn': yrs('b9_1'), 'series': [{'n': 'Số dân', 'v': ids, 'ax': 0, 't': 'line'}, {'n': 'GDP', 'v': igp, 'ax': 0, 't': 'line'}], 'u': ['%'], 'title': 'Biểu đồ tốc độ tăng trưởng số dân và GDP của EU giai đoạn 1957 – 2021'},
    model={'nx': [f'Giai đoạn 1957 – 2021, số dân và GDP của EU đều tăng nhưng <b>GDP tăng nhanh hơn rất nhiều</b>.',
                  f'GDP tăng liên tục, năm 2021 đạt {f(igp[-1])}% so với 1957 (gấp {f(gp[-1]/gp[0])} lần).',
                  f'Số dân tăng chậm, năm 2021 đạt {f(ids[-1])}% (gấp {f(ds[-1]/ds[0])} lần); tăng mạnh nhất giai đoạn 1957 – 1993 khi số thành viên tăng từ 6 lên 12.',
                  'Giai đoạn 2013 – 2021 số thành viên giảm từ 28 xuống 27 (Anh rời EU) nhưng số dân và GDP vẫn tăng.'],
           'gt': ['EU liên tục mở rộng thành viên (6 → 27 nước), quy mô ngày càng lớn.',
                  'Hợp tác, liên kết chặt chẽ (thị trường chung, đồng tiền chung, bốn quyền tự do) thúc đẩy kinh tế tăng trưởng; trình độ khoa học – công nghệ cao.',
                  'Dân số tăng chậm do tỉ lệ sinh thấp; chủ yếu tăng nhờ kết nạp thêm thành viên.']})

eu = T['b9_2']['rows']; pdt = round(eu[0][2] / eu[4][2] * 100, 1); pxk = round(eu[0][3] / eu[4][3] * 100, 1)
add(id='e11', bai=9, tbl='b9_2', cols=[1, 2], sgk=True, kind='pie',
    task='Dựa vào bảng 9.2, vẽ biểu đồ thể hiện tỉ lệ giá trị đầu tư ra nước ngoài và trị giá xuất khẩu hàng hoá và dịch vụ của EU so với thế giới năm 2021. Nêu nhận xét.',
    choose={'key': 'tron', 'why': 'Từ khoá <b>“tỉ lệ … so với thế giới”</b>: thể hiện phần của EU trong tổng thể thế giới (100%) ở <b>một thời điểm</b>, 2 chỉ tiêu → 2 biểu đồ tròn.'},
    proc={'q': 'Tính tỉ lệ của EU so với thế giới (%).', 'f': 'Tỉ lệ = Giá trị của EU : Giá trị của thế giới × 100', 'u': '%', 'dp': 1,
          'cells': [{'l': 'Đầu tư ra nước ngoài', 'v': pdt}, {'l': 'Xuất khẩu hàng hoá và dịch vụ', 'v': pxk}]},
    chart={'pies': [{'lab': 'Đầu tư ra nước ngoài', 'v': [pdt, round(100 - pdt, 1)], 'r': 1}, {'lab': 'Xuất khẩu hàng hoá và dịch vụ', 'v': [pxk, round(100 - pxk, 1)], 'r': 1}],
           'names': ['EU', 'Các nước còn lại'], 'u': ['%'], 'title': 'Biểu đồ tỉ lệ giá trị đầu tư ra nước ngoài và trị giá xuất khẩu của EU so với thế giới năm 2021'},
    model={'nx': [f'EU chiếm tỉ lệ rất lớn trong đầu tư ra nước ngoài ({f(pdt)}%) và xuất khẩu hàng hoá, dịch vụ ({f(pxk)}%) của thế giới, tức khoảng <b>1/3</b> thế giới.',
                  f'Các tỉ lệ này cao hơn nhiều so với tỉ lệ dân số (5,7%) và GDP (17,8%) của EU trong thế giới.',
                  f'Giá trị đầu tư ra nước ngoài của EU ({f(eu[0][2])} tỉ USD) và xuất khẩu ({f(eu[0][3])} tỉ USD) đều lớn nhất, vượt Hoa Kỳ, Trung Quốc, Nhật Bản.'],
           'gt': ['EU là trung tâm kinh tế lớn, trình độ phát triển cao, nhiều ngành sản xuất dẫn đầu thế giới (dược phẩm, máy bay, ô tô…).',
                  'Thị trường chung, tự do lưu thông hàng hoá, tiền vốn trong khối; tài chính – ngân hàng mạnh (Frankfurt, Paris, Amsterdam).']})

# ---------- Bài 10 ----------
cn, tl = col('b10', 0), col('b10', 1)
add(id='e12', bai=10, tbl='b10', cols=[0, 1], sgk=False, kind='combo',
    task='Dựa vào bảng 10, vẽ biểu đồ thể hiện giá trị sản xuất công nghiệp và tỉ lệ đóng góp trong công nghiệp của EU của Cộng hoà Liên bang Đức giai đoạn 2000 – 2021. Nêu nhận xét.',
    choose={'key': 'kethop', 'why': '<b>Hai chỉ tiêu khác đơn vị</b> (tỉ USD và %) theo thời gian → biểu đồ kết hợp cột – đường.'},
    chart={'x': rows('b10'), 'xn': yrs('b10'), 'series': [{'n': 'Giá trị sản xuất công nghiệp', 'v': cn, 'ax': 0, 't': 'bar'}, {'n': 'Tỉ lệ đóng góp trong công nghiệp của EU', 'v': tl, 'ax': 1, 't': 'line'}], 'u': ['tỉ USD', '%'], 'title': 'Biểu đồ giá trị sản xuất công nghiệp và tỉ lệ đóng góp trong công nghiệp EU của Đức giai đoạn 2000 – 2021'},
    model={'nx': [f'Giá trị sản xuất công nghiệp của Đức <b>tăng</b> (từ {f(cn[0])} lên {f(cn[-1])} tỉ USD, gấp {f(cn[-1]/cn[0],2)} lần), riêng 2010 – 2015 giảm nhẹ.',
                  f'Đức luôn đóng góp khoảng <b>1/4 – 1/3</b> giá trị công nghiệp của EU ({f(min(tl))}–{f(max(tl))}%), cao nhất năm 2015 ({f(tl[3])}%).'],
           'gt': ['Đức là cường quốc công nghiệp hàng đầu EU: công nghiệp hoá sớm, trình độ khoa học – công nghệ cao, lao động có tay nghề.',
                  'Tỉ lệ dao động do sự phát triển công nghiệp của các thành viên khác và biến động kinh tế chung.']})

# ---------- Bài 11 ----------
q = col('b11_1', 0); c3 = [col('b11_1', i) for i in (1, 2, 3)]
R = [1.0, round(math.sqrt(q[1] / q[0]), 2), round(math.sqrt(q[2] / q[0]), 2)]
add(id='e13', bai=11, tbl='b11_1', cols=[0, 1, 2, 3], sgk=False, kind='pie',
    task='Dựa vào bảng 11.1, vẽ biểu đồ thể hiện quy mô và cơ cấu dân số theo nhóm tuổi của khu vực Đông Nam Á năm 2000, 2010 và 2020. Nêu nhận xét.',
    choose={'key': 'tron', 'why': 'Thể hiện <b>cơ cấu</b> ở <b>3 thời điểm</b> (không quá 3) → biểu đồ tròn. Có cả <b>quy mô</b> khác nhau nên bán kính các hình tròn phải khác nhau theo tỉ lệ √(quy mô).'},
    proc={'q': 'Tính bán kính hình tròn năm 2010 và 2020 (coi R₂₀₀₀ = 1).', 'f': 'R<sub>n</sub> = √(Quy mô năm n : Quy mô năm 2000) × R₂₀₀₀', 'u': 'lần R₂₀₀₀', 'dp': 2,
          'cells': [{'l': 'R₂₀₁₀', 'v': R[1]}, {'l': 'R₂₀₂₀', 'v': R[2]}]},
    chart={'pies': [{'lab': y, 'v': [c3[0][i], c3[1][i], c3[2][i]], 'r': R[i]} for i, y in enumerate(rows('b11_1'))], 'names': ['Dưới 15 tuổi', 'Từ 15 đến 64 tuổi', 'Từ 65 tuổi trở lên'], 'u': ['%'],
           'title': 'Biểu đồ quy mô và cơ cấu dân số theo nhóm tuổi của khu vực Đông Nam Á năm 2000, 2010 và 2020'},
    model={'nx': [f'Quy mô dân số Đông Nam Á lớn và <b>tăng</b>: từ {f(q[0])} triệu người (2000) lên {f(q[2])} triệu người (2020).',
                  'Cơ cấu dân số chuyển dịch theo hướng <b>già hoá</b> nhưng vẫn thuộc loại trẻ, đang trong thời kì cơ cấu dân số vàng.',
                  f'Nhóm dưới 15 tuổi giảm từ {f(c3[0][0])}% xuống {f(c3[0][2])}%; nhóm 15–64 tuổi tăng từ {f(c3[1][0])}% lên {f(c3[1][2])}%; nhóm từ 65 tuổi trở lên tăng từ {f(c3[2][0])}% lên {f(c3[2][2])}%.'],
           'gt': [f'Tỉ lệ tăng tự nhiên giảm ({f(col("b11_1",4)[0])}% → {f(col("b11_1",4)[2])}%) do kết quả chính sách dân số, kinh tế – xã hội phát triển.',
                  'Chất lượng cuộc sống, y tế được nâng cao nên tuổi thọ tăng, tỉ lệ người già tăng.']})

e0, e1 = col('b11_2', 2), col('b11_2', 3)
add(id='e14', bai=11, tbl='b11_2', cols=[2, 3], sgk=True, kind='bar',
    task='Dựa vào bảng 11.2, vẽ biểu đồ thể hiện số năm đi học trung bình của người từ 25 tuổi trở lên của một số nước Đông Nam Á và thế giới năm 2000 và 2020. So sánh và rút ra nhận xét.',
    choose={'key': 'cot', 'why': 'So sánh <b>độ lớn</b> của một chỉ tiêu giữa nhiều nước ở <b>2 năm</b> → biểu đồ cột ghép.'},
    chart={'x': rows('b11_2'), 'xn': None, 'series': [{'n': 'Năm 2000', 'v': e0, 'ax': 0, 't': 'bar'}, {'n': 'Năm 2020', 'v': e1, 'ax': 0, 't': 'bar'}], 'u': ['năm'], 'title': 'Biểu đồ số năm đi học trung bình của người từ 25 tuổi trở lên của một số nước Đông Nam Á và thế giới'},
    model={'nx': ['Số năm đi học trung bình của tất cả các nước đều <b>tăng</b> trong giai đoạn 2000 – 2020.',
                  f'Có sự <b>chênh lệch lớn</b> giữa các nước: năm 2020 cao nhất là Xin-ga-po ({f(e1[3])} năm), thấp nhất là Lào ({f(e1[1])} năm).',
                  f'Xin-ga-po, Bru-nây cao hơn mức trung bình thế giới ({f(e1[5])} năm); Việt Nam ({f(e1[4])} năm) gần bằng thế giới; Lào, Mi-an-ma thấp hơn thế giới.',
                  f'Mi-an-ma tăng nhanh ({f(e0[2])} → {f(e1[2])} năm); Việt Nam tăng {f(e1[4]-e0[4])} năm.'],
           'gt': ['Trình độ phát triển kinh tế – xã hội khác nhau dẫn đến mức đầu tư cho giáo dục khác nhau.',
                  'Các nước đều chú trọng phát triển giáo dục, nâng cao chất lượng nguồn lao động.']})

# ---------- Bài 12 ----------
gd1, gt1 = col('b12_1', 2), col('b12_1', 3); tt = [round(a_ / b * 100, 1) for a_, b in zip(col('b12_1', 0), col('b12_1', 1))]
add(id='e15', bai=12, tbl='b12_1', cols=[2, 3], sgk=False, kind='line',
    task='Dựa vào bảng 12.1, vẽ biểu đồ thể hiện tốc độ tăng GDP của khu vực Đông Nam Á và thế giới giai đoạn 2000 – 2020. Nêu nhận xét.',
    choose={'key': 'duong', 'why': '<b>“Tốc độ tăng”</b> của 2 đối tượng qua các năm → biểu đồ đường (2 đường). Trục tung có phần âm (năm 2020).'},
    proc={'q': 'Tính tỉ trọng GDP của Đông Nam Á trong GDP thế giới qua các năm (để làm dẫn chứng khi nhận xét).', 'f': 'Tỉ trọng = GDP Đông Nam Á : GDP thế giới × 100', 'u': '%', 'dp': 1, 'cells': [{'l': y, 'v': x} for y, x in zip(rows('b12_1'), tt)]},
    chart={'x': rows('b12_1'), 'xn': yrs('b12_1'), 'series': [{'n': 'Đông Nam Á', 'v': gd1, 'ax': 0, 't': 'line'}, {'n': 'Thế giới', 'v': gt1, 'ax': 0, 't': 'line'}], 'u': ['%'], 'title': 'Biểu đồ tốc độ tăng GDP của khu vực Đông Nam Á và thế giới giai đoạn 2000 – 2020'},
    model={'nx': [f'Tốc độ tăng GDP của Đông Nam Á <b>luôn cao hơn thế giới</b>: năm 2000 là {f(gd1[0])}% (TG {f(gt1[0])}%), năm 2010 là {f(gd1[1])}% (TG {f(gt1[1])}%).',
                  f'Cả hai đều giảm mạnh vào năm 2020; Đông Nam Á giảm ít hơn ({f(gd1[3])}%, TG {f(gt1[3])}%).',
                  f'Nhờ tăng nhanh, tỉ trọng GDP Đông Nam Á trong thế giới tăng từ {f(tt[0])}% (2000) lên {f(tt[3])}% (2020).'],
           'gt': ['Đông Nam Á tận dụng lợi thế vị trí địa lí, tài nguyên, lực lượng lao động đông và thu hút mạnh đầu tư nước ngoài; là khu vực kinh tế năng động bậc nhất thế giới.',
                  'Năm 2020 suy giảm do ảnh hưởng của dịch bệnh.']})

vi = [col('h12_1_vn', i) for i in range(4)]
add(id='e16', bai=12, tbl='h12_1_vn', cols=[0, 1, 2, 3], sgk=False, kind='area',
    task='Dựa vào hình 12.1, vẽ biểu đồ miền thể hiện sự chuyển dịch cơ cấu GDP của Việt Nam giai đoạn 2005 – 2020. Nêu nhận xét.',
    choose={'key': 'mien', 'why': '<b>Chuyển dịch cơ cấu</b> qua <b>4 năm</b> → biểu đồ miền.'},
    chart={'x': rows('h12_1_vn'), 'xn': yrs('h12_1_vn'), 'series': [{'n': 'Nông nghiệp, lâm nghiệp và thuỷ sản', 'v': vi[0]}, {'n': 'Công nghiệp và xây dựng', 'v': vi[1]}, {'n': 'Dịch vụ', 'v': vi[2]}, {'n': 'Thuế sản phẩm trừ trợ cấp', 'v': vi[3]}], 'u': ['%'], 'title': 'Biểu đồ cơ cấu GDP của Việt Nam giai đoạn 2005 – 2020'},
    model={'nx': ['Cơ cấu GDP của Việt Nam chuyển dịch theo hướng <b>công nghiệp hoá, hiện đại hoá</b>.',
                  f'Tỉ trọng nông nghiệp, lâm nghiệp và thuỷ sản giảm liên tục: từ {f(vi[0][0])}% xuống {f(vi[0][-1])}%.',
                  f'Công nghiệp và xây dựng giảm giai đoạn 2005 – 2010 ({f(vi[1][0])}% → {f(vi[1][1])}%) rồi tăng lại ({f(vi[1][-1])}% năm 2020).',
                  f'Dịch vụ chiếm tỉ trọng lớn nhất, dao động {f(min(vi[2]))}–{f(max(vi[2]))}%.'],
           'gt': ['Chính sách công nghiệp hoá – hiện đại hoá, thu hút đầu tư nước ngoài vào công nghiệp (điện tử – tin học…).',
                  'Nông nghiệp vẫn tăng về giá trị nhưng chậm hơn công nghiệp, dịch vụ nên tỉ trọng giảm.']})

cs, ct = col('b12_2', 2), col('b12_2', 3); tcs = [round(a_ / b * 100, 1) for a_, b in zip(cs, ct)]
add(id='e17', bai=12, tbl='b12_2', cols=[2, 3], sgk=True, kind='bar',
    task='Dựa vào bảng 12.2, hãy vẽ biểu đồ thể hiện sản lượng cao su của khu vực Đông Nam Á và thế giới trong giai đoạn 2000 – 2020. Nêu nhận xét.',
    choose={'key': 'cot', 'why': 'Thể hiện <b>sản lượng (quy mô)</b> của 2 đối tượng cùng đơn vị ở 3 năm → biểu đồ cột ghép.'},
    proc={'q': 'Tính tỉ trọng sản lượng cao su của Đông Nam Á so với thế giới.', 'f': 'Tỉ trọng = Sản lượng ĐNA : Sản lượng thế giới × 100', 'u': '%', 'dp': 1, 'cells': [{'l': y, 'v': x} for y, x in zip(rows('b12_2'), tcs)]},
    chart={'x': rows('b12_2'), 'xn': yrs('b12_2'), 'series': [{'n': 'Đông Nam Á', 'v': cs, 'ax': 0, 't': 'bar'}, {'n': 'Thế giới', 'v': ct, 'ax': 0, 't': 'bar'}], 'u': ['triệu tấn'], 'title': 'Biểu đồ sản lượng cao su của khu vực Đông Nam Á và thế giới giai đoạn 2000 – 2020'},
    model={'nx': [f'Sản lượng cao su của Đông Nam Á và thế giới đều <b>tăng liên tục</b>: Đông Nam Á từ {f(cs[0])} lên {f(cs[2])} triệu tấn (gấp {f(cs[2]/cs[0],2)} lần), thế giới từ {f(ct[0])} lên {f(ct[2])} triệu tấn.',
                  f'Đông Nam Á chiếm <b>khoảng 3/4</b> sản lượng cao su thế giới ({f(tcs[0])}% năm 2000, {f(tcs[2])}% năm 2020) – đứng đầu thế giới.'],
           'gt': ['Khí hậu nhiệt đới, đất feralit (đất đỏ badan) thích hợp với cây cao su; lao động dồi dào, có kinh nghiệm.',
                  'Nhu cầu thị trường thế giới lớn; cao su được trồng nhiều ở Ma-lai-xi-a, In-đô-nê-xi-a, Thái Lan, Việt Nam.']})

# ---------- Bài 14 ----------
x3, n3 = col('b12_3', 0), col('b12_3', 1); c3b = [round(a_ - b, 1) for a_, b in zip(x3, n3)]
add(id='e18', bai=14, tbl='b12_3', cols=[0, 1], sgk=True, kind='bar',
    task='Dựa vào bảng 12.3, vẽ biểu đồ thể hiện trị giá xuất khẩu, nhập khẩu hàng hoá và dịch vụ của khu vực Đông Nam Á giai đoạn 2010 – 2020. Nêu nhận xét và giải thích.',
    choose={'key': 'cot', 'why': '<b>Hai chỉ tiêu cùng đơn vị</b> (tỉ USD) qua 3 năm → biểu đồ cột ghép.'},
    proc={'q': 'Tính cán cân xuất nhập khẩu của Đông Nam Á.', 'f': 'Cán cân = Xuất khẩu – Nhập khẩu', 'u': 'tỉ USD', 'dp': 1, 'cells': [{'l': y, 'v': x} for y, x in zip(rows('b12_3'), c3b)]},
    chart={'x': rows('b12_3'), 'xn': yrs('b12_3'), 'series': [{'n': 'Xuất khẩu', 'v': x3, 'ax': 0, 't': 'bar'}, {'n': 'Nhập khẩu', 'v': n3, 'ax': 0, 't': 'bar'}], 'u': ['tỉ USD'], 'title': 'Biểu đồ trị giá xuất khẩu, nhập khẩu hàng hoá và dịch vụ của khu vực Đông Nam Á giai đoạn 2010 – 2020'},
    model={'nx': [f'Trị giá xuất khẩu và nhập khẩu của Đông Nam Á đều <b>tăng liên tục</b>: xuất khẩu từ {f(x3[0])} lên {f(x3[2])} tỉ USD, nhập khẩu từ {f(n3[0])} lên {f(n3[2])} tỉ USD.',
                  f'Xuất khẩu luôn lớn hơn nhập khẩu → khu vực <b>xuất siêu</b>, giá trị xuất siêu năm 2020 là {f(c3b[2])} tỉ USD.'],
           'gt': ['Ngoại thương đóng vai trò then chốt; các nước đẩy mạnh xuất khẩu nông sản, thuỷ sản, khoáng sản, dệt may, điện tử.',
                  'Tham gia sâu vào chuỗi giá trị toàn cầu, hội nhập (ASEAN, các hiệp định thương mại); đối tác lớn là Trung Quốc, Hoa Kỳ, Hàn Quốc.']})

kh, dt = col('b14', 0), col('b14', 1); bq = [round(b * 1000 / a_, 1) for a_, b in zip(kh, dt)]
add(id='e19', bai=14, tbl='b14', cols=[0, 1], sgk=False, kind='combo',
    task='Dựa vào bảng 14, vẽ biểu đồ thể hiện số lượt khách du lịch quốc tế đến và doanh thu du lịch ở khu vực Đông Nam Á giai đoạn 2005 – 2019. Nêu nhận xét.',
    choose={'key': 'kethop', 'why': '<b>Hai chỉ tiêu khác đơn vị</b> (triệu lượt người và tỉ USD) theo thời gian → biểu đồ kết hợp (cột: số khách, đường: doanh thu).'},
    proc={'q': 'Tính chi tiêu bình quân của một lượt khách du lịch quốc tế (USD/lượt).', 'f': 'Chi tiêu bình quân = Doanh thu (tỉ USD) × 1 000 : Số khách (triệu lượt)', 'u': 'USD/lượt', 'dp': 1, 'cells': [{'l': y, 'v': x} for y, x in zip(rows('b14'), bq)]},
    chart={'x': rows('b14'), 'xn': yrs('b14'), 'series': [{'n': 'Số lượt khách', 'v': kh, 'ax': 0, 't': 'bar'}, {'n': 'Doanh thu du lịch', 'v': dt, 'ax': 1, 't': 'line'}], 'u': ['triệu lượt', 'tỉ USD'], 'title': 'Biểu đồ số lượt khách du lịch quốc tế đến và doanh thu du lịch ở khu vực Đông Nam Á giai đoạn 2005 – 2019'},
    model={'nx': [f'Số lượt khách quốc tế <b>tăng nhanh</b>: từ {f(kh[0])} lên {f(kh[-1])} triệu lượt (gấp {f(kh[-1]/kh[0])} lần).',
                  f'Doanh thu du lịch tăng nhanh hơn số khách: từ {f(dt[0])} lên {f(dt[-1])} tỉ USD (gấp {f(dt[-1]/dt[0])} lần).',
                  f'Chi tiêu bình quân của một lượt khách tăng từ {f(bq[0])} lên {f(bq[-1])} USD.'],
           'gt': ['Đông Nam Á có tài nguyên du lịch phong phú (biển đảo, di sản như Ăng-co Vát, vịnh Hạ Long, Ba-li…), văn hoá đa dạng.',
                  'Các nước đầu tư cơ sở hạ tầng, nâng cao chất lượng dịch vụ nên khách chi tiêu nhiều hơn.']})

# ---------- Bài 15 ----------
p2 = [col('b15_2', i) for i in (1, 2, 3)]; q2 = col('b15_2', 0); R2 = round(math.sqrt(q2[1] / q2[0]), 2)
add(id='e20', bai=15, tbl='b15_2', cols=[0, 1, 2, 3], sgk=True, kind='pie',
    task='Dựa vào bảng 15.2, vẽ biểu đồ thể hiện cơ cấu dân số theo tuổi của khu vực Tây Nam Á năm 2000 và 2020. Nêu nhận xét.',
    choose={'key': 'tron', 'why': '<b>Cơ cấu</b> ở <b>2 thời điểm</b> → 2 biểu đồ tròn. Bảng có số dân khác nhau nên vẽ bán kính khác nhau theo tỉ lệ √(số dân).'},
    proc={'q': 'Tính bán kính hình tròn năm 2020 (coi R₂₀₀₀ = 1).', 'f': 'R₂₀₂₀ = √(Số dân 2020 : Số dân 2000) × R₂₀₀₀', 'u': 'lần R₂₀₀₀', 'dp': 2, 'cells': [{'l': 'R₂₀₂₀', 'v': R2}]},
    chart={'pies': [{'lab': '2000', 'v': [p2[0][0], p2[1][0], p2[2][0]], 'r': 1}, {'lab': '2020', 'v': [p2[0][1], p2[1][1], p2[2][1]], 'r': R2}], 'names': ['Dưới 15 tuổi', 'Từ 15 đến 64 tuổi', 'Từ 65 tuổi trở lên'], 'u': ['%'],
           'title': 'Biểu đồ cơ cấu dân số theo tuổi của khu vực Tây Nam Á năm 2000 và 2020'},
    model={'nx': [f'Số dân Tây Nam Á tăng nhanh: từ {f(q2[0])} lên {f(q2[1])} triệu người.',
                  '<b>Cơ cấu dân số trẻ</b>, đang chuyển dịch theo hướng già hoá và bước vào thời kì cơ cấu dân số vàng.',
                  f'Nhóm dưới 15 tuổi giảm ({f(p2[0][0])}% → {f(p2[0][1])}%); nhóm 15–64 tuổi tăng ({f(p2[1][0])}% → {f(p2[1][1])}%), chiếm tỉ lệ lớn nhất; nhóm từ 65 tuổi trở lên tăng nhẹ ({f(p2[2][0])}% → {f(p2[2][1])}%).'],
           'gt': ['Tỉ lệ tăng tự nhiên còn khá cao (1,6% năm 2020) nên tỉ lệ trẻ em vẫn lớn; mức sinh đang giảm dần.',
                  'Chất lượng cuộc sống được nâng cao, tuổi thọ tăng nên tỉ lệ người già tăng.', 'Lực lượng lao động dồi dào là nguồn lực quan trọng để phát triển kinh tế.']})

# ---------- Bài 16 ----------
a6, w6 = col('b16_3', 0), col('b16_3', 1)
add(id='e21', bai=16, tbl='b16_3', cols=[0, 1], sgk=True, kind='line',
    task='Dựa vào bảng 16.3, vẽ biểu đồ thể hiện tốc độ tăng GDP của khu vực Tây Nam Á (so sánh với thế giới) giai đoạn 2010 – 2020 và nêu nhận xét, giải thích.',
    choose={'key': 'duong', 'why': '<b>“Tốc độ tăng”</b> qua nhiều năm → biểu đồ đường; trục tung có phần âm; khoảng cách năm đúng tỉ lệ (2015 → 2019 cách 4 năm, 2019 → 2020 cách 1 năm).'},
    chart={'x': rows('b16_3'), 'xn': yrs('b16_3'), 'series': [{'n': 'Tây Nam Á', 'v': a6, 'ax': 0, 't': 'line'}, {'n': 'Thế giới', 'v': w6, 'ax': 0, 't': 'line'}], 'u': ['%'], 'title': 'Biểu đồ tốc độ tăng GDP của khu vực Tây Nam Á và thế giới giai đoạn 2010 – 2020'},
    model={'nx': ['Tốc độ tăng GDP của Tây Nam Á <b>biến động mạnh, thiếu ổn định</b> và có xu hướng giảm.',
                  f'Năm 2010 tăng cao ({f(a6[0])}%, cao hơn thế giới {f(w6[0])}%); năm 2015 và 2019 thấp ({f(a6[1])}%, {f(a6[2])}%), thấp hơn thế giới.',
                  f'Năm 2020 tăng trưởng âm ({f(a6[3])}%), giảm sâu hơn thế giới ({f(w6[3])}%).'],
           'gt': ['Kinh tế phụ thuộc nhiều vào dầu khí nên chịu tác động mạnh của giá dầu thế giới không ổn định.',
                  'Bất ổn xã hội, xung đột kéo dài; năm 2020 chịu thêm tác động của dịch bệnh.']})

# ---------- Bài 19 ----------
u9 = col('b19_2', 0)
add(id='e30', bai=19, tbl='b19_2', cols=[0], sgk=False, kind='pie',
    task='Dựa vào bảng số liệu, vẽ biểu đồ thể hiện cơ cấu GDP của Hoa Kỳ năm 2020. Nêu nhận xét.',
    choose={'key': 'tron', 'why': 'Thể hiện <b>cơ cấu</b> (tổng 100%) của <b>một năm</b> → một biểu đồ tròn.'},
    chart={'pies': [{'lab': '2020', 'v': u9, 'r': 1}], 'names': rows('b19_2'), 'u': ['%'], 'title': 'Biểu đồ cơ cấu GDP của Hoa Kỳ năm 2020'},
    model={'nx': [f'Cơ cấu GDP Hoa Kỳ thể hiện nền kinh tế phát triển trình độ cao: <b>dịch vụ chiếm tỉ trọng rất lớn</b> ({f(u9[2])}%).',
                  f'Công nghiệp, xây dựng chiếm {f(u9[1])}%; nông, lâm nghiệp, thuỷ sản rất nhỏ ({f(u9[0])}%); thuế sản phẩm trừ trợ cấp {f(u9[3])}%.',
                  'So với năm 2000 (dịch vụ 71,8%), tỉ trọng dịch vụ tăng 8,3 điểm %.'],
           'gt': ['Hoa Kỳ là nền kinh tế tri thức, dịch vụ (tài chính, thương mại, du lịch, giao thông) phát triển hàng đầu thế giới.',
                  'Nông nghiệp có năng suất cao nhưng sử dụng ít lao động và đóng góp nhỏ vào GDP.']})

# ---------- Bài 21 ----------
r0, r1 = col('b21_1', 0), col('b21_1', 1)
add(id='e22', bai=21, tbl='b21_1', cols=[0, 1], sgk=True, kind='pie',
    task='Dựa vào bảng 21.1, vẽ biểu đồ thể hiện cơ cấu GDP của Liên bang Nga năm 2000 và năm 2020. Nêu nhận xét.',
    choose={'key': 'tron', 'why': '<b>Cơ cấu</b> ở <b>2 thời điểm</b>, không có số liệu tổng → vẽ 2 biểu đồ tròn có bán kính bằng nhau.'},
    chart={'pies': [{'lab': '2000', 'v': r0, 'r': 1}, {'lab': '2020', 'v': r1, 'r': 1}], 'names': rows('b21_1'), 'u': ['%'], 'title': 'Biểu đồ cơ cấu GDP của Liên bang Nga năm 2000 và 2020'},
    model={'nx': [f'Dịch vụ luôn chiếm tỉ trọng lớn nhất và tăng ({f(r0[2])}% → {f(r1[2])}%).',
                  f'Công nghiệp, xây dựng giảm ({f(r0[1])}% → {f(r1[1])}%); nông, lâm nghiệp, thuỷ sản giảm ({f(r0[0])}% → {f(r1[0])}%).',
                  f'Thuế sản phẩm trừ trợ cấp giảm nhẹ ({f(r0[3])}% → {f(r1[3])}%).'],
           'gt': ['Cơ cấu chuyển dịch theo hướng tăng dịch vụ và các ngành có hàm lượng khoa học – kĩ thuật cao.',
                  'Công nghiệp vẫn giữ vai trò quan trọng (dầu khí, luyện kim, quốc phòng) nhưng tỉ trọng giảm do dịch vụ phát triển nhanh hơn.']})

# ---------- Bài 22 ----------
o2 = col('b22_1', 0)
add(id='e23', bai=22, tbl='b22_1', cols=[0], sgk=False, kind='line',
    task='Dựa vào bảng số liệu, vẽ biểu đồ thể hiện sản lượng dầu mỏ khai thác của Liên bang Nga giai đoạn 2000 – 2020. Nhận xét sự phát triển của công nghiệp khai thác dầu.',
    choose={'key': 'duong', 'why': 'Thể hiện <b>sự thay đổi</b> sản lượng qua <b>5 năm</b>, khoảng cách năm đều → biểu đồ đường (cũng có thể dùng cột).'},
    chart={'x': rows('b22_1'), 'xn': yrs('b22_1'), 'series': [{'n': 'Dầu mỏ', 'v': o2, 'ax': 0, 't': 'line'}], 'u': ['triệu tấn'], 'title': 'Biểu đồ sản lượng dầu mỏ khai thác của Liên bang Nga giai đoạn 2000 – 2020'},
    model={'nx': [f'Sản lượng dầu mỏ lớn và nhìn chung tăng: từ {f(o2[0],0)} triệu tấn (2000) lên {f(o2[-1])} triệu tấn (2020), gấp {f(o2[-1]/o2[0],2)} lần.',
                  f'Tăng nhanh nhất giai đoạn 2000 – 2005 (+{f(o2[1]-o2[0],0)} triệu tấn); đạt cao nhất năm 2015 trong các năm của bảng ({f(o2[3],0)} triệu tấn).',
                  'Năm 2020 sản lượng giảm.'],
           'gt': ['Trữ lượng dầu khí lớn (Tây Xi-bia, U-ran); đầu tư công nghệ khai thác; nhu cầu xuất khẩu lớn (châu Âu, Trung Quốc).',
                  'Năm 2020 giảm do dịch bệnh làm nhu cầu giảm và thoả thuận cắt giảm sản lượng của OPEC+.']})

# ---------- Bài 24 ----------
j1, j2 = col('b24_1', 0), col('b24_1', 1)
add(id='e24', bai=24, tbl='b24_1', cols=[0, 1], sgk=False, kind='bar',
    task='Vẽ biểu đồ so sánh cơ cấu GDP và cơ cấu lao động theo ngành của Nhật Bản năm 2020. Nêu nhận xét.',
    choose={'key': 'cot', 'why': 'So sánh <b>hai cơ cấu</b> (GDP, lao động) theo <b>ba ngành</b> → biểu đồ cột ghép (mỗi ngành 2 cột). Có thể dùng 2 biểu đồ tròn nhưng khó so sánh từng ngành.'},
    chart={'x': rows('b24_1'), 'xn': None, 'series': [{'n': 'GDP', 'v': j1, 'ax': 0, 't': 'bar'}, {'n': 'Lao động', 'v': j2, 'ax': 0, 't': 'bar'}], 'u': ['%'], 'title': 'Biểu đồ cơ cấu GDP và lao động theo ngành của Nhật Bản năm 2020'},
    model={'nx': [f'Dịch vụ chiếm tỉ trọng lớn nhất cả về GDP ({f(j1[2])}%) và lao động ({f(j2[2])}%).',
                  f'Công nghiệp chiếm {f(j1[1],0)}% GDP, {f(j2[1],0)}% lao động; nông nghiệp rất nhỏ ({f(j1[0],0)}% GDP, {f(j2[0],0)}% lao động).',
                  'Nông nghiệp có tỉ trọng lao động lớn hơn tỉ trọng GDP → năng suất lao động thấp hơn các ngành khác.'],
           'gt': ['Nhật Bản là nước công nghiệp phát triển, kinh tế dịch vụ, tri thức chiếm ưu thế.', 'Nông nghiệp quy mô nhỏ do ít đất canh tác (4/5 là đồi núi).']})

# ---------- Bài 26 ----------
c26 = [col('b26_1', i) for i in (0, 1, 2)]
add(id='e29', bai=26, tbl='b26_1', cols=[0, 1, 2], sgk=False, kind='stack',
    task='Vẽ biểu đồ thể hiện sự thay đổi cơ cấu dân số theo tuổi của Trung Quốc giai đoạn 1990 – 2020. Nêu nhận xét.',
    choose={'key': 'cotchong', 'why': '<b>Cơ cấu</b> (tổng 100%) qua <b>4 năm</b> → biểu đồ cột chồng 100% (hoặc miền nếu nhiều năm hơn).'},
    chart={'x': rows('b26_1'), 'xn': None, 'series': [{'n': 'Dưới 15 tuổi', 'v': c26[0]}, {'n': 'Từ 15 đến 64 tuổi', 'v': c26[1]}, {'n': 'Từ 65 tuổi trở lên', 'v': c26[2]}], 'u': ['%'],
           'title': 'Biểu đồ cơ cấu dân số theo tuổi của Trung Quốc giai đoạn 1990 – 2020'},
    model={'nx': [f'Nhóm dưới 15 tuổi giảm liên tục ({f(c26[0][0])}% → {f(c26[0][-1])}%).',
                  f'Nhóm 15 – 64 tuổi chiếm tỉ lệ lớn nhất, tăng đến 2010 ({f(c26[1][2])}%) rồi giảm còn {f(c26[1][-1])}% năm 2020.',
                  f'Nhóm từ 65 tuổi trở lên tăng nhanh ({f(c26[2][0])}% → {f(c26[2][-1])}%) → dân số Trung Quốc đang già hoá.'],
           'gt': ['Chính sách dân số (kế hoạch hoá gia đình) làm tỉ lệ sinh giảm mạnh.', 'Chất lượng cuộc sống, y tế cải thiện nên tuổi thọ tăng.']})

# ---------- Bài 27 ----------
g27 = col('b27_1', 0)
add(id='e25', bai=27, tbl='b27_1', cols=[0], sgk=True, kind='line',
    task='Dựa vào bảng 27.1, vẽ biểu đồ thể hiện tốc độ tăng GDP của Trung Quốc giai đoạn 1978 – 2020. Nêu nhận xét.',
    choose={'key': 'duong', 'why': '<b>Tốc độ tăng</b> qua nhiều năm → biểu đồ đường; chú ý khoảng cách năm <b>không đều</b> (1978 → 2000 là 22 năm, 2019 → 2020 là 1 năm).'},
    chart={'x': rows('b27_1'), 'xn': yrs('b27_1'), 'series': [{'n': 'Tốc độ tăng GDP', 'v': g27, 'ax': 0, 't': 'line'}], 'u': ['%'], 'title': 'Biểu đồ tốc độ tăng GDP của Trung Quốc giai đoạn 1978 – 2020'},
    model={'nx': ['Tốc độ tăng GDP của Trung Quốc <b>luôn ở mức cao</b> nhưng có biến động.',
                  f'Giảm từ {f(g27[0])}% (1978) xuống {f(g27[1])}% (2000), tăng lên {f(g27[2])}% (2010), sau đó giảm còn {f(g27[3])}% (2019).',
                  f'Năm 2020 giảm mạnh, chỉ còn {f(g27[4])}% nhưng vẫn tăng trưởng dương.'],
           'gt': ['Cải cách, mở cửa, thu hút FDI giúp kinh tế tăng trưởng cao trong thời gian dài.', 'Quy mô kinh tế lớn dần nên tốc độ tăng chậm lại; năm 2020 chịu tác động của dịch bệnh.']})

x7, n7 = col('b27_2', 0), col('b27_2', 1); c7 = [round(a - b, 1) for a, b in zip(x7, n7)]
add(id='e26', bai=27, tbl='b27_2', cols=[0, 1], sgk=True, kind='bar',
    task='Vẽ biểu đồ thể hiện trị giá xuất khẩu, nhập khẩu hàng hoá và dịch vụ của Trung Quốc giai đoạn 1978 – 2020. Nhận xét sự thay đổi.',
    choose={'key': 'cot', 'why': 'Hai chỉ tiêu <b>cùng đơn vị</b> (tỉ USD), thể hiện <b>giá trị</b> qua 4 năm → biểu đồ cột ghép.'},
    proc={'q': 'Tính cán cân xuất nhập khẩu (xuất khẩu – nhập khẩu) của Trung Quốc.', 'f': 'Cán cân = Xuất khẩu – Nhập khẩu', 'u': 'tỉ USD', 'dp': 1, 'cells': [{'l': y, 'v': v} for y, v in zip(rows('b27_2'), c7)]},
    chart={'x': rows('b27_2'), 'xn': yrs('b27_2'), 'series': [{'n': 'Xuất khẩu', 'v': x7, 'ax': 0, 't': 'bar'}, {'n': 'Nhập khẩu', 'v': n7, 'ax': 0, 't': 'bar'}], 'u': ['tỉ USD'],
           'title': 'Biểu đồ trị giá xuất khẩu, nhập khẩu hàng hoá và dịch vụ của Trung Quốc giai đoạn 1978 – 2020'},
    model={'nx': [f'Trị giá xuất khẩu và nhập khẩu đều <b>tăng rất nhanh</b>: xuất khẩu từ {f(x7[0])} lên {f(x7[-1])} tỉ USD, nhập khẩu từ {f(n7[0])} lên {f(n7[-1])} tỉ USD.',
                  f'Tăng mạnh nhất giai đoạn 2000 – 2010 (xuất khẩu tăng {f(x7[2]-x7[1])} tỉ USD).',
                  f'Năm 1978 nhập siêu ({f(c7[0])} tỉ USD); từ 2000 đến 2020 xuất siêu, năm 2020 xuất siêu {f(c7[-1])} tỉ USD.'],
           'gt': ['Chính sách cải cách, mở cửa; gia nhập WTO (2001); trở thành “công xưởng của thế giới”.', 'Thị trường nội địa lớn, nhu cầu nhập nguyên liệu, năng lượng, công nghệ cao.']})

# ---------- Bài 29 ----------
a29 = col('b29_1', 0)
add(id='e27', bai=29, tbl='b29_1', cols=[0], sgk=False, kind='bar',
    task='Vẽ biểu đồ thể hiện quy mô GDP của Ô-xtrây-li-a qua các năm 2000, 2015, 2020. Nêu nhận xét.',
    choose={'key': 'cot', 'why': 'Thể hiện <b>quy mô</b> một chỉ tiêu qua ít năm → biểu đồ cột đơn; khoảng cách các cột theo đúng khoảng cách năm.'},
    chart={'x': rows('b29_1'), 'xn': yrs('b29_1'), 'series': [{'n': 'GDP', 'v': a29, 'ax': 0, 't': 'bar'}], 'u': ['tỉ USD'], 'title': 'Biểu đồ quy mô GDP của Ô-xtrây-li-a năm 2000, 2015 và 2020'},
    model={'nx': [f'GDP tăng nhanh giai đoạn 2000 – 2015: từ {f(a29[0])} lên {f(a29[1])} tỉ USD (gấp {f(a29[1]/a29[0],2)} lần).',
                  f'Giai đoạn 2015 – 2020 giảm nhẹ, còn {f(a29[2])} tỉ USD.'],
           'gt': ['Giá khoáng sản tăng, nhu cầu lớn từ châu Á (Trung Quốc) thúc đẩy xuất khẩu.', 'Giai đoạn sau giảm do biến động giá hàng hoá, tỉ giá và tác động của dịch bệnh (2020).']})

# ---------- Bài 30 ----------
z0, z1 = col('b30_1', 0), col('b30_1', 1); R30 = round(math.sqrt(z1[0] / z0[0]), 2)
add(id='e28', bai=30, tbl='b30_1', cols=[0, 1], sgk=False, kind='pie',
    task='Dựa vào bảng 30.2, vẽ biểu đồ thể hiện quy mô và cơ cấu dân số theo tuổi của Cộng hoà Nam Phi năm 2000 và 2020. Nêu nhận xét.',
    choose={'key': 'tron', 'why': 'Thể hiện cả <b>quy mô</b> (số dân) và <b>cơ cấu</b> ở 2 thời điểm → 2 biểu đồ tròn có bán kính khác nhau theo √(số dân).'},
    proc={'q': 'Tính bán kính hình tròn năm 2020 (coi R₂₀₀₀ = 1).', 'f': 'R₂₀₂₀ = √(Số dân 2020 : Số dân 2000) × R₂₀₀₀', 'u': 'lần R₂₀₀₀', 'dp': 2, 'cells': [{'l': 'R₂₀₂₀', 'v': R30}]},
    chart={'pies': [{'lab': '2000', 'v': z0[1:], 'r': 1}, {'lab': '2020', 'v': z1[1:], 'r': R30}], 'names': ['Dưới 15 tuổi', 'Từ 15 đến 64 tuổi', 'Từ 65 tuổi trở lên'], 'u': ['%'],
           'title': 'Biểu đồ quy mô và cơ cấu dân số theo tuổi của Cộng hoà Nam Phi năm 2000 và 2020'},
    model={'nx': [f'Số dân tăng từ {f(z0[0])} lên {f(z1[0])} triệu người (thêm {f(z1[0]-z0[0])} triệu).',
                  f'Cơ cấu dân số <b>trẻ</b>: nhóm dưới 15 tuổi giảm ({f(z0[1],0)}% → {f(z1[1],0)}%); nhóm 15 – 64 tuổi tăng ({f(z0[2],0)}% → {f(z1[2],0)}%), chiếm tỉ lệ lớn nhất; nhóm từ 65 tuổi trở lên tăng nhẹ ({f(z0[3],0)}% → {f(z1[3],0)}%).'],
           'gt': ['Tỉ lệ tăng tự nhiên còn khá cao nhưng đang giảm (1,6% năm 2010 → 1,2% năm 2020).', 'Lực lượng lao động dồi dào nhưng tạo việc làm là thách thức lớn.']})

# ---------- Bài 31 ----------
x1, n1 = col('b31_1', 0), col('b31_1', 1); c1 = [round(a - b, 1) for a, b in zip(x1, n1)]
add(id='e31', bai=31, tbl='b31_1', cols=[0, 1], sgk=True, kind='bar',
    task='Dựa vào bảng 31.4, vẽ biểu đồ thể hiện trị giá xuất khẩu, nhập khẩu hàng hoá và dịch vụ của Cộng hoà Nam Phi giai đoạn 2000 – 2020. Nêu nhận xét.',
    choose={'key': 'cot', 'why': 'Hai chỉ tiêu <b>cùng đơn vị</b>, thể hiện <b>giá trị</b> qua các năm → biểu đồ cột ghép.'},
    proc={'q': 'Tính cán cân xuất nhập khẩu của Cộng hoà Nam Phi.', 'f': 'Cán cân = Xuất khẩu – Nhập khẩu', 'u': 'tỉ USD', 'dp': 1, 'cells': [{'l': y, 'v': v} for y, v in zip(rows('b31_1'), c1)]},
    chart={'x': rows('b31_1'), 'xn': yrs('b31_1'), 'series': [{'n': 'Xuất khẩu', 'v': x1, 'ax': 0, 't': 'bar'}, {'n': 'Nhập khẩu', 'v': n1, 'ax': 0, 't': 'bar'}], 'u': ['tỉ USD'],
           'title': 'Biểu đồ trị giá xuất khẩu, nhập khẩu hàng hoá và dịch vụ của Cộng hoà Nam Phi giai đoạn 2000 – 2020'},
    model={'nx': [f'Giai đoạn 2000 – 2010 xuất, nhập khẩu đều tăng nhanh (xuất khẩu {f(x1[0])} → {f(x1[1])} tỉ USD; nhập khẩu {f(n1[0])} → {f(n1[1])} tỉ USD).',
                  f'Giai đoạn 2010 – 2020 đều giảm (xuất khẩu còn {f(x1[2])}, nhập khẩu còn {f(n1[2])} tỉ USD).',
                  f'Các năm trong bảng đều xuất siêu; năm 2020 xuất siêu {f(c1[2])} tỉ USD.'],
           'gt': ['Xuất khẩu dựa nhiều vào khoáng sản nên phụ thuộc giá hàng hoá thế giới.', 'Năm 2020 nhập khẩu giảm mạnh do dịch bệnh làm nhu cầu trong nước giảm.']})

# số thứ tự bài trong SGK để nhóm
CHAP = {1: 'Bài 1. Sự khác biệt về trình độ phát triển kinh tế – xã hội của các nhóm nước', 2: 'Bài 2. Toàn cầu hoá và khu vực hoá kinh tế', 6: 'Bài 6. Vị trí địa lí, điều kiện tự nhiên, dân cư, xã hội khu vực Mỹ La-tinh',
        7: 'Bài 7. Kinh tế khu vực Mỹ La-tinh', 8: 'Bài 8. Thực hành: Cộng hoà Liên bang Bra-xin', 9: 'Bài 9. Liên minh châu Âu – một liên kết kinh tế khu vực lớn', 10: 'Bài 10. Thực hành: Công nghiệp Cộng hoà Liên bang Đức',
        11: 'Bài 11. Vị trí địa lí, điều kiện tự nhiên, dân cư, xã hội khu vực Đông Nam Á', 12: 'Bài 12. Kinh tế khu vực Đông Nam Á', 14: 'Bài 14. Thực hành: Hoạt động kinh tế đối ngoại của khu vực Đông Nam Á',
        15: 'Bài 15. Vị trí địa lí, điều kiện tự nhiên, dân cư, xã hội khu vực Tây Nam Á', 16: 'Bài 16. Kinh tế khu vực Tây Nam Á',
        19: 'Bài 19. Kinh tế Hoa Kỳ', 21: 'Bài 21. Kinh tế Liên bang Nga', 22: 'Bài 22. Thực hành: Công nghiệp khai thác dầu khí của Liên bang Nga', 24: 'Bài 24. Kinh tế Nhật Bản',
        26: 'Bài 26. Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Trung Quốc', 27: 'Bài 27. Kinh tế Trung Quốc', 29: 'Bài 29. Thực hành: Kinh tế Ô-xtrây-li-a',
        30: 'Bài 30. Vị trí địa lí, điều kiện tự nhiên, dân cư và xã hội Cộng hoà Nam Phi', 31: 'Bài 31. Kinh tế Cộng hoà Nam Phi'}
CHAP = {k: en(v) for k, v in CHAP.items()}
json.dump({'tables': T, 'ex': EX, 'chap': CHAP, 'types': CH}, open('/home/claude/hl11/ex.json', 'w'), ensure_ascii=False)
print(len(EX), 'bài tập')
for e in EX:
    if e.get('proc'): print(e['id'], [c['v'] for c in e['proc']['cells']])
