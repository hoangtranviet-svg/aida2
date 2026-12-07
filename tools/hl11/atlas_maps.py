# Bản đồ cho Học liệu Địa 11: bản đồ thế giới tương tác (Atlas số) và bản đồ Tây Nam Á cho Bản đồ kể chuyện.
import json, math
src = open('/home/claude/hsg/tools/maps11.py').read().split('eco = {}')[0]
exec(src)  # F, iso, ring_s, EU, SEA, TNA, LAT, VN, EN

REG = {}
for a in LAT: REG[a] = 'mlt'
for a in EU: REG[a] = 'eu'
for a in SEA: REG[a] = 'dna'
for a in TNA: REG[a] = 'tna'
REG['USA'] = 'usa'
INC = {'1': 1, '2': 1, '3': 2, '4': 3, '5': 4}

def proj(lon0, lon1, lat0, lat1, W):
    k = math.cos(math.radians((lat0 + lat1) / 2)); sx = W / ((lon1 - lon0) * k); H = round((lat1 - lat0) * sx)
    return (lambda lo, la: ((lo - lon0) * k * sx, (lat1 - la) * sx)), H

def paths(P, lon0, lon1, lat0, lat1, eps, attrs):
    out = []
    for f in F:
        p = f['properties']; a3 = iso(p); g = f['geometry']
        polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        d = []
        for poly in polys:
            for r in poly:
                xs = [x for x, y in r]; ys = [y for x, y in r]
                if max(xs) < lon0 - 3 or min(xs) > lon1 + 3 or max(ys) < lat0 - 3 or min(ys) > lat1 + 3: continue
                rr = ring_s(r, eps)
                if len(rr) < 4: continue
                pts = [P(x, y) for x, y in rr]
                d.append('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + 'Z')
        if not d: continue
        name = EN.get(a3, p['NAME']); vn = VN.get(a3)
        t = f'{name} ({vn.title() if vn and vn.isupper() else vn})' if vn and '-' in vn else (vn.title() if vn and vn.isupper() else vn) or name
        out.append(f'<path d="{"".join(d)}" {attrs(a3, p)}><title>{t}</title></path>')
    return out

def islands(P, W, H, fs=10):
    o = []
    for lo, la, t in [(112.0, 16.4, 'QĐ. Hoàng Sa (Việt Nam)'), (114.3, 9.8, 'QĐ. Trường Sa (Việt Nam)')]:
        x, y = P(lo, la)
        if 0 < x < W and 0 < y < H:
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{fs * .22:.1f}" fill="#c0392b"/><text x="{x + fs * .4:.1f}" y="{y + fs * .35:.1f}" font-size="{fs}" font-weight="700" fill="#a12d22" paint-order="stroke" stroke="#fff" stroke-width="2">{t}</text>')
    return o

# ---- Atlas thế giới ----
lon0, lon1, lat0, lat1, W = -170, 190, -56, 80, 1000
P, H = proj(lon0, lon1, lat0, lat1, W)
def wattr(a3, p):
    r = REG.get(a3); i = INC.get(p['INCOME_GRP'][0], 0)
    return f'class="c {("r-" + r) if r else ""} i{i}" data-c="{a3}"' + (f' data-r="{r}"' if r else '')
# Nga / Mỹ có phần vượt kinh tuyến 180 → bỏ qua phần lon < -169 để tránh vệt ngang
out = [f'<svg class="hl-atlas-map" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bản đồ thế giới"><rect width="{W}" height="{H}" class="sea"/>']
out += paths(P, lon0, lon1, lat0, lat1, 0.45, wattr)
LBL = {'mlt': (-62, -12, 'MỸ LA-TINH', 'Latin America'), 'eu': (14, 49.5, 'EU', 'European Union'), 'dna': (112, 3, 'ĐÔNG NAM Á', 'Southeast Asia'), 'tna': (46, 26, 'TÂY NAM Á', 'Southwest Asia'), 'usa': (-99, 39.5, 'HOA KỲ', 'United States')}
for r, (lo, la, vn, enn) in LBL.items():
    x, y = P(lo, la)
    out.append(f'<g class="rl" data-r="{r}"><text x="{x:.0f}" y="{y:.0f}" text-anchor="middle" font-size="13" font-weight="800">{enn}</text><text x="{x:.0f}" y="{y + 13:.0f}" text-anchor="middle" font-size="10" font-weight="600" font-style="italic">({vn})</text></g>')
out += islands(P, W, H, 8)
out.append('</svg>')
atlas = ''.join(out)

# ---- Tây Nam Á (story map) ----
lon0, lon1, lat0, lat1, W = 24, 76, 10, 45, 640
P2, H2 = proj(lon0, lon1, lat0, lat1, W)
o = [f'<svg class="hl-story-map" viewBox="0 0 {W} {H2}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bản đồ khu vực Tây Nam Á"><rect width="{W}" height="{H2}" class="sea"/>']
o += paths(P2, lon0, lon1, lat0, lat1, 0.06, lambda a3, p: f'class="c{" tna" if a3 in TNA else ""}" data-c="{a3}"')
LB = [('TUR', 36, 38.0), ('IRN', 54, 32.5), ('IRQ', 43.5, 33), ('SAU', 45, 23.8), ('YEM', 47.5, 15.5), ('OMN', 56.6, 20.5), ('SYR', 38.6, 35.2), ('AFG', 66, 33.7), ('EGY', 29.5, 26.5), ('ARE', 54.2, 23.6), ('ISR', 34.9, 31.2), ('JOR', 37.6, 30.9)]
EN2 = dict(EN); EN2.update({'ARE': 'UAE', 'KWT': 'Kuwait', 'QAT': 'Qatar'})
for a3, lo, la in LB:
    x, y = P2(lo, la); small = a3 in ('KWT', 'QAT', 'ARE', 'ISR', 'JOR')
    o.append(f'<text class="lb" data-c="{a3}" x="{x:.0f}" y="{y:.0f}" text-anchor="middle" font-size="{9 if small else 11}">{EN2.get(a3, a3)}</text>')
SEAS = [(33, 34.2, 'Mediterranean Sea', 'Địa Trung Hải'), (35, 43.3, 'Black Sea', 'Biển Đen'), (50.8, 41.5, 'Caspian Sea', 'Biển Ca-xpi'), (38.2, 20.3, 'Red Sea', 'Biển Đỏ'), (63, 16, 'Arabian Sea', 'Biển A-ráp'), (51.5, 27.4, 'Persian Gulf', 'Vịnh Péc-xích')]
for lo, la, a, b in SEAS:
    x, y = P2(lo, la)
    o.append(f'<text class="sealb" x="{x:.0f}" y="{y:.0f}" text-anchor="middle">{a}<tspan x="{x:.0f}" dy="10">({b})</tspan></text>')
PTS = {'tlv': (34.78, 32.08, 'Tel Aviv'), 'kwi': (47.98, 29.37, 'Kuwait City'), 'ist': (28.98, 41.01, 'Istanbul'), 'ade': (45.03, 12.80, 'Aden'), 'suz': (32.35, 30.6, 'Kênh Suez (Xuy-ê)'),
       'dxb': (55.27, 25.2, 'Dubai'), 'doh': (51.53, 25.29, 'Doha'), 'ank': (32.85, 39.93, 'Ankara'), 'bak': (49.87, 40.41, 'Baku')}
for k, (lo, la, t) in PTS.items():
    x, y = P2(lo, la)
    L = k == 'tlv'; dy = 16 if k == 'suz' else 4; dx = -7 if L else (-4 if k == 'suz' else 7)
    o.append(f'<g class="pt" data-p="{k}"><circle cx="{x:.1f}" cy="{y:.1f}" r="4.5"/><text x="{x + dx:.0f}" y="{y + dy:.0f}"{' text-anchor="end"' if L else ''}>{t}</text></g>')
# tuyến hàng hải Địa Trung Hải – kênh Suez – Biển Đỏ – Ấn Độ Dương
route = [(25, 33.6), (32.3, 31.4), (32.55, 29.9), (34.2, 27.2), (38.5, 20.5), (42.6, 13.5), (44.5, 12.2), (50, 12.6), (58, 13.5), (76, 13)]
o.append('<path class="route" d="M' + 'L'.join(f'{P2(a, b)[0]:.0f} {P2(a, b)[1]:.0f}' for a, b in route) + '"/>')
o.append('</svg>')
story = ''.join(o)
json.dump({'atlas': atlas, 'story': story}, open('/home/claude/hl11/maps.json', 'w'), ensure_ascii=False)
print(len(atlas) // 1024, 'KB atlas', len(story) // 1024, 'KB story', H, H2)
