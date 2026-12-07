# Sinh mô-đun Địa lí 11 (Bài 1 – 31): bài giảng web (deck/decks/11-XX.js), ngân hàng câu hỏi + YCCĐ + mã lỗi (app/bank11.js), cập nhật khung chương trình.
import json, re, random, math, sys
sys.path.insert(0, '/home/claude/hl11')
exec(open('/home/claude/hl11/build_ex.py').read().split("CH = {")[0])   # en(), T (bảng SGK đã đổi tên), f()
LS = []
for part in 'abcdefg':
    g = {}; exec(open(f'/home/claude/hl11/c11_{part}.py').read(), g); LS += g['L']
LS.sort(key=lambda x: x['n'])
MAPS = json.load(open('/home/claude/hsg/maps11.json'))
REPO = '/home/claude/aida2'
TITLES = {}
for m in re.finditer(r"\[(\d+), '([^']+)'", open(f'{REPO}/app/curriculum.js').read().split('const P1 =')[0]): TITLES[int(m.group(1))] = m.group(2)
esc = lambda s: str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
js = lambda s: json.dumps(s, ensure_ascii=False)
PAL = ['#1b6f84', '#c4561f', '#2e8b57', '#8e5bb5', '#c9a227']
def dec(v): return len(str(v).split('.')[1]) if isinstance(v, float) and '.' in str(v) else 0
def fm(v, dp): return f(v, dp)
def E(x):  # đổi tên nước ngoài: tên quốc tế (phiên âm)
    if isinstance(x, str): return en(x)
    if isinstance(x, list): return [E(y) for y in x]
    if isinstance(x, tuple): return tuple(E(y) for y in x)
    return x

# ---------- biểu đồ tĩnh cho slide ----------
def nice(lo, hi):
    raw = (hi - lo) / 5 or 1; p = 10 ** math.floor(math.log10(raw)); st = next(k * p for k in [1, 2, 2.5, 5, 10] if k * p >= raw)
    return math.floor(lo / st) * st, math.ceil(hi / st - 1e-9) * st, st
def chart(tk, kind, cols, title):
    t = T[tk]; xs = [r[0] for r in t['rows']]; ser = [(t['cols'][c], [r[c + 1] for r in t['rows']]) for c in cols]
    W, H, L, R, TT, B = 1380, 600, 110, 1250 if kind == 'combo' else 1330, 40, 500
    years = all(re.fullmatch(r'\d{4}', x) for x in xs); xn = [int(x) for x in xs] if years else None
    o = [f'<svg viewBox="0 0 {W} {H}" class="chart" role="img" aria-label="{esc(title)}">']
    axes = [0, 1] if kind == 'combo' else [0]
    A = []
    for a in axes:
        vals = [v for i, (n, vs) in enumerate(ser) if (i if kind == 'combo' else 0) == a for v in vs]
        A.append(nice(min(0, min(vals)), max(vals) * 1.1))
    Y = lambda v, a=0: B - (v - A[a][0]) / (A[a][1] - A[a][0]) * (B - TT)
    n = len(xs)
    if xn and kind in ('line', 'combo') and len(set(b - a for a, b in zip(xn, xn[1:]))) > 1:
        X = [L + 50 + (v - xn[0]) / (xn[-1] - xn[0]) * (R - L - 100) for v in xn]
    else: X = [L + (i + .5) * (R - L) / n for i in range(n)]
    for a in axes:
        lo, hi, st = A[a]; v = lo
        while v <= hi + 1e-9:
            y = Y(v, a)
            if a == 0: o.append(f'<line x1="{L}" y1="{y:.1f}" x2="{R}" y2="{y:.1f}" class="g{" z" if abs(v) < 1e-9 else ""}"/>')
            o.append(f'<text x="{R + 10 if a else L - 10}" y="{y + 7:.1f}" text-anchor="{"start" if a else "end"}" class="ax">{fm(v, dec(st))}</text>'); v += st
        o.append(f'<line x1="{R if a else L}" y1="{TT - 10}" x2="{R if a else L}" y2="{B}" class="a"/>')
    alt = 0; last = -999
    for i, x in enumerate(xs):
        alt = 1 - alt if X[i] - last < 60 else 0; last = X[i]
        o.append(f'<text x="{X[i]:.1f}" y="{B + 32 + alt * 24}" text-anchor="middle" class="xl">{esc(x.split(" (")[0])}</text>')
    gap = min([b - a for a, b in zip(X, X[1:])] or [R - L])
    bars = [(i, s) for i, s in enumerate(ser) if not (kind == 'line' or (kind == 'combo' and i == 1))]
    bw = min(70, gap * .7 / max(1, len(bars)))
    for bi, (si, (nm, vs)) in enumerate(bars):
        for i, v in enumerate(vs):
            x = X[i] + (bi - (len(bars) - 1) / 2) * bw; y = Y(v); y0 = Y(0)
            o.append(f'<rect x="{x - bw / 2 + 2:.1f}" y="{min(y, y0):.1f}" width="{bw - 4:.1f}" height="{abs(y0 - y):.1f}" fill="{PAL[si]}"/>')
            o.append(f'<text x="{x:.1f}" y="{(y - 8) if v >= 0 else (y + 22):.1f}" text-anchor="middle" class="vl">{fm(v, dec(v) if isinstance(v, float) else 0)}</text>')
    for si, (nm, vs) in enumerate(ser):
        if not (kind == 'line' or (kind == 'combo' and si == 1)): continue
        a = 1 if kind == 'combo' else 0
        o.append(f'<polyline points="{" ".join(f"{X[i]:.1f},{Y(v, a):.1f}" for i, v in enumerate(vs))}" fill="none" stroke="{PAL[si]}" stroke-width="4"/>')
        for i, v in enumerate(vs):
            o.append(f'<circle cx="{X[i]:.1f}" cy="{Y(v, a):.1f}" r="7" fill="#fff" stroke="{PAL[si]}" stroke-width="3"/><text x="{X[i]:.1f}" y="{Y(v, a) - (14 if si % 2 == 0 else -30):.1f}" text-anchor="middle" class="vl" fill="{PAL[si]}">{fm(v, dec(v))}</text>')
    o.append('</svg>')
    leg = ''.join(f'<span><i style="background:{PAL[i]}"></i>{esc(nm)}</span>' for i, (nm, vs) in enumerate(ser))
    return ''.join(o), leg, t
def table_html(tk):
    t = T[tk]; DP = [max([dec(r[i + 1]) for r in t['rows']] + [0]) for i in range(len(t['cols']))]
    cell = lambda v, dp: fm(v, dp) if isinstance(v, (int, float)) else esc(v)
    return (f'<table class="dtab num"><thead><tr><th></th>{"".join(f"<th>{esc(c)}</th>" for c in t["cols"])}</tr></thead><tbody>'
            + ''.join(f'<tr><td><b>{esc(r[0])}</b></td>{"".join(f"<td>{cell(v, DP[i])}</td>" for i, v in enumerate(r[1:]))}</tr>' for r in t['rows']) + '</tbody></table>'), t

def SRC(t): return f'{t["src"]} · SGK tr.{t["page"]}' if t.get('page') else t['src']
CF = 'https://commons.wikimedia.org/wiki/'
def photo(fn, cap):
    from urllib.parse import quote
    return (f'<figure class="photo"><a href="{CF}File:{quote(fn)}" target="_blank" rel="noopener"><img src="{CF}Special:FilePath/{quote(fn)}?width=1100" alt="{esc(cap)}" loading="lazy" referrerpolicy="no-referrer"></a>'
            f'<figcaption>{esc(cap)} <span>· Ảnh: Wikimedia Commons</span></figcaption></figure>')

def bullets(items):
    out = []
    for x in items:
        if isinstance(x, list): out.append(f'<li class="frag">{x[0]}<ul>{"".join(f"<li>{y}</li>" for y in x[1:])}</ul></li>')
        else: out.append(f'<li class="frag">{x}</li>')
    return f'<ul class="b dense">{"".join(out)}</ul>'

def shuf(opts, k, seed):  # đáp án đúng xoay vòng A–D cho cân bằng, các phương án nhiễu xáo ngẫu nhiên
    r = random.Random(seed); rest = [i for i in range(len(opts)) if i != k]; r.shuffle(rest)
    pos = seed % len(opts); idx = rest[:pos] + [k] + rest[pos:]
    return [opts[i] for i in idx], pos, idx
strip = lambda s: re.sub(r'<b>(không|KHÔNG)</b>', 'KHÔNG', re.sub(r'<(?!b>|/b>)[^>]+>', '', s)).replace('<b>', '').replace('</b>', '')

OBJ, ERR, BANK, DECKS = {}, {}, [], {}
for Lx in LS:
    Lx = {k: E(v) if k in ('hook', 'goals', 'slides', 'mc', 'ds', 'tln', 'tu', 'sum', 'err') else v for k, v in Lx.items()}
    n = Lx['n']; code = f'DL11.B{n:02d}'; oc = lambda o: f'DL11.{n:02d}.{o}'
    for o, t in Lx['goals']: OBJ[oc(o)] = t
    for i, (e, t) in enumerate(Lx['err']): ERR[f'L{n:02d}{e}'] = [t, code, 2 if i == 0 else 4]
    cnt = {}
    def qid(o, pre):
        cnt[(o, pre)] = cnt.get((o, pre), 0) + 1; return f'{oc(o)}-{pre}{cnt[(o, pre)]:02d}'
    qs_deck = []
    for j, (o, lv, q, a, k, e, x) in enumerate(Lx['mc']):
        a2, k2, idx = shuf(a, k, n * 7 + j)
        errs = [None if i == k2 else f'L{n:02d}{e}' for i in range(len(a2))]
        BANK.append({'id': qid(o, 'Q'), 't': 'mc', 'm': code, 'o': oc(o), 'lv': lv, 'q': strip(q), 'a': [strip(v) for v in a2], 'k': k2, 'e': errs, 'x': strip(x), 's': 2})
        qs_deck.append((o, q, a2, k2, x))
    if Lx.get('ds'):
        o, lv, q, st, kk, x = Lx['ds']; BANK.append({'id': qid(o, 'DS'), 't': 'ds', 'm': code, 'o': oc(o), 'lv': lv, 'q': strip(q), 'st': [strip(s) for s in st], 'k': kk, 'e': [f'L{n:02d}1'] * 4, 'x': strip(x), 's': None})
    if Lx.get('tln'):
        o, lv, q, ans, tol, unit, x = Lx['tln']; BANK.append({'id': qid(o, 'TL'), 't': 'tln', 'm': code, 'o': oc(o), 'lv': lv, 'q': strip(q), 'k': ans, 'tol': tol, 'unit': unit, 'x': strip(x), 's': None})
    if Lx.get('tu'):
        o, lv, q, rub, x = Lx['tu']; BANK.append({'id': qid(o, 'TU'), 't': 'tlu', 'm': code, 'o': oc(o), 'lv': lv, 'q': strip(q), 'rubric': [{'d': d, 'p': p, 'kw': kw} for d, p, kw in rub], 'x': strip(x), 's': None})
    if not Lx['slides']: continue
    # ---------- bài giảng ----------
    title = E(TITLES[n]); S = []
    S.append({'kind': 'cover', 'title': title, 'kicker': f'Địa lí 11 · Bài {n} · Kết nối tri thức', 'sub': Lx['hook'], 'meta': 'AIDA 2.0 · Lớp học số Địa lí',
              'notes': 'Mở đầu bằng câu hỏi ở phụ đề; cho HS nêu dự đoán trước khi vào bài.'})
    S.append({'kind': 'goals', 'title': 'Mục tiêu bài học', 'kicker': 'Sau bài học, em có thể', 'items': [t for o, t in Lx['goals']], 'codes': [oc(o) for o, t in Lx['goals']]})
    qi = 0
    for k, sl in enumerate(Lx['slides']):
        typ = sl[0]
        if typ == 'c':
            _, h, items, note, o = sl
            body = bullets(items) + (f'<div class="dyk"><b>Em có biết?</b> {note}</div>' if note else '')
            S.append({'kind': 'html', 'title': h, 'kicker': f'Mục tiêu {oc(o)}', 'body': f'<div class="col1">{body}</div>', 'notes': f'Nội dung SGK Bài {n}. Bấm → để hiện từng ý (chế độ trình chiếu).'})
        elif typ == 'map':
            _, mi, h, items, o = sl
            svg = MAPS[str(mi)]['svg']
            S.append({'kind': 'html', 'title': h, 'kicker': f'Mục tiêu {oc(o)}', 'body': f'<div class="split2"><div>{bullets(items)}</div><div class="mapfig">{svg}</div></div>', 'notes': 'Cho HS xác định trên bản đồ trước, sau đó hiện từng ý. Rê chuột vào nước để xem tên.'})
        elif typ == 'chart':
            _, tk, kind, cols, h, o = sl; svg, leg, t = chart(tk, kind, cols, h)
            S.append({'kind': 'html', 'title': h, 'kicker': f'Đọc biểu đồ · {oc(o)}', 'body': f'<div class="chartbox">{svg}<div class="legend">{leg}</div></div>', 'src': SRC(t),
                      'notes': 'Hỏi: Biểu đồ cho thấy xu hướng gì? Giá trị lớn nhất, nhỏ nhất? Nguyên nhân?'})
        elif typ == 'table':
            _, tk, h, o = sl; tb, t = table_html(tk)
            S.append({'kind': 'html', 'title': h, 'kicker': f'Bảng số liệu · {oc(o)}', 'body': f'<div class="tblbox">{tb}</div>', 'src': SRC(t), 'notes': 'Yêu cầu HS rút ra 2 – 3 nhận xét có số liệu.'})
        elif typ == 'img':
            _, h, fn, cap, items, o = sl
            S.append({'kind': 'html', 'title': h, 'kicker': f'Hình ảnh minh hoạ · {oc(o)}', 'body': f'<div class="split2"><div>{bullets(items)}</div><div>{photo(fn, cap)}</div></div>',
                      'notes': 'Cho HS quan sát ảnh, mô tả điều nhìn thấy rồi liên hệ với nội dung bài.'})
        elif typ == 'html':
            _, h, html, o = sl
            S.append({'kind': 'html', 'title': h, 'kicker': f'Mục tiêu {oc(o)}', 'body': f'<div class="tblbox">{html}</div>'})
        # chèn câu hỏi nhanh sau mỗi 2 slide nội dung
        if k % 2 == 1 and qi < min(2, len(qs_deck)):
            o, q, a2, k2, x = qs_deck[qi]; qi += 1
            S.append({'kind': 'quiz', 'q': q, 'a': a2, 'k': k2, 'x': x})
    while qi < min(2, len(qs_deck)):
        o, q, a2, k2, x = qs_deck[qi]; qi += 1; S.append({'kind': 'quiz', 'q': q, 'a': a2, 'k': k2, 'x': x})
    if Lx.get('ds'):
        o, lv, q, st, kk, x = Lx['ds']; S.append({'kind': 'truefalse', 'q': q, 'items': [[s, b, x if not b else ''] for s, b in zip(st, kk)]})
    if Lx.get('sum'):
        core, left, right = Lx['sum']; S.append({'kind': 'summary', 'title': 'Tóm tắt bài học', 'kicker': 'Sơ đồ ghi nhớ', 'core': core, 'left': [list(x) for x in left], 'right': [list(x) for x in right]})
    if Lx.get('partial'):
        S.append({'kind': 'html', 'title': 'Phần đang cập nhật', 'kicker': 'Ghi chú', 'body': '<div class="col1"><p class="lead">Mục dân cư và xã hội Hoa Kỳ sẽ được bổ sung khi có đầy đủ nội dung SGK.</p></div>'})
    DECKS[n] = {'id': f'11-{n:02d}', 'code': code, 'grade': 11, 'short': f'Địa lí 11 · Bài {n}', 'title': f'Bài {n}: {title}',
                'sources': [f'SGK Địa lí 11 – Kết nối tri thức với cuộc sống, Bài {n}', 'Natural Earth 1:50m – dữ liệu biên giới để vẽ bản đồ'], 'slides': S}

for n, d in DECKS.items():
    open(f'{REPO}/deck/decks/11-{n:02d}.js', 'w').write(f'// Bài giảng Địa lí 11 – Bài {n} (Kết nối tri thức). Sinh tự động từ nội dung SGK – chỉnh sửa trong hl11/c11_*.py rồi chạy gen11.py\nexport default {js(d)};\n')
src = ('// Địa lí 11 (Kết nối tri thức) – Bài 1 – 31: yêu cầu cần đạt (CT GDPT 2018, mã AIDA), mã lỗi sai thường gặp, ngân hàng câu hỏi theo cấu trúc CV 7991.\n'
       '// Sinh tự động bởi gen11.py từ nội dung SGK. Đáp án đã được xáo vị trí.\n'
       f'export const OBJ11 = {js(OBJ)};\nexport const ERR11 = {js(ERR)};\nexport const BANK11 = {js(BANK)};\n')
open(f'{REPO}/app/bank11.js', 'w').write(src)
LINKS = {n: Lx['links'] for Lx in LS for n in [Lx['n']]}
json.dump({'decks': sorted(DECKS), 'links': LINKS}, open('/home/claude/hl11/gen11_out.json', 'w'))
from collections import Counter
print('decks', sorted(DECKS), 'obj', len(OBJ), 'err', len(ERR), 'bank', len(BANK), Counter(q['t'] for q in BANK))
