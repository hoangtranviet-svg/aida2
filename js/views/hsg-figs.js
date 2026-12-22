// Hình vẽ minh hoạ (SVG tự vẽ) cho mục Ôn thi HSG – mỗi hình kèm chú thích ngắn để HS nhìn là hiểu.
const W = 640, H = 360;
const svg = (b, title) => `<svg class="hsg-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg"><defs>
  <marker id="hf-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker>
  <marker id="hf-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#c0392b"/></marker>
  <marker id="hf-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#2f7fb8"/></marker></defs>${b}</svg>`;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 13}" font-weight="${o.w || 500}" fill="${o.c || 'currentColor'}"${o.i ? ' font-style="italic"' : ''}>${t}</text>`;

export const FIGS = {
  // Cấu trúc bên trong Trái Đất
  cautruc: { t: 'Cấu trúc bên trong Trái Đất và thạch quyển', cap: 'Thạch quyển = vỏ Trái Đất + phần trên cùng của manti (đến độ sâu khoảng 100 km). Vỏ đại dương mỏng (~5 km), vỏ lục địa dày (đến ~70 km).',
    svg: () => svg(`<g transform="translate(190 182)"><circle r="160" fill="#e98b3a"/><circle r="100" fill="#f2b632"/><circle r="52" fill="#ffd56b"/><circle r="160" fill="none" stroke="#6b4a2e" stroke-width="7"/></g>
      ${T(190, 188, 'Nhân trong', { w: 700 })}${T(190, 122, 'Nhân ngoài')}${T(190, 66, 'Manti', { w: 700 })}
      <path d="M336 116L430 100" stroke="currentColor" fill="none"/>${T(436, 104, 'Vỏ Trái Đất: 5 – 70 km', { a: 'start' })}
      <g transform="translate(410 180)"><rect width="210" height="150" rx="10" fill="#fff" stroke="#d7d2c4"/>
        <rect x="14" y="20" width="182" height="16" fill="#8a5a3c"/><rect x="14" y="36" width="182" height="34" fill="#c98b5c"/><rect x="14" y="70" width="182" height="40" fill="#e98b3a" opacity=".7"/>
        ${T(105, 32, 'Vỏ', { c: '#fff', s: 12 })}${T(105, 58, 'Manti trên (cứng)', { s: 12 })}${T(105, 95, 'Lớp quánh dẻo', { s: 12, i: 1 })}
        <path d="M200 20V70" stroke="#c0392b" stroke-width="3"/>${T(105, 132, 'Thạch quyển ≈ 100 km', { c: '#c0392b', w: 700, s: 13 })}</g>`, 'Cấu trúc Trái Đất') },
  // Các mùa – Trái Đất quanh Mặt Trời
  mua: { t: 'Trái Đất chuyển động quanh Mặt Trời và các mùa', cap: 'Trục nghiêng 66°33′ và không đổi phương khi quay quanh Mặt Trời → Mặt Trời lên thiên đỉnh lần lượt ở chí tuyến Bắc (22/6), Xích đạo (21/3, 23/9), chí tuyến Nam (22/12) → các mùa trái ngược nhau ở hai bán cầu.',
    svg: () => { const E = (x, y, d1, d2, rot) => `<g transform="translate(${x} ${y})"><circle r="30" fill="#6ec6ff"/><path d="M0 -30A30 30 0 0 1 0 30Z" fill="#0b2a3c" opacity=".5" transform="rotate(${rot})"/><path d="M-12 -34L12 34" stroke="#c0392b" stroke-width="2.4"/><path d="M-30 0H30" stroke="#fff" stroke-dasharray="3 3"/>${T(0, 50, d1, { w: 700 })}${T(0, 66, d2, { s: 12, c: '#5b6b70' })}</g>`;
      return svg(`<ellipse cx="320" cy="172" rx="240" ry="110" fill="none" stroke="currentColor" stroke-dasharray="6 6" opacity=".5"/>
      <circle cx="320" cy="172" r="44" fill="#ffc83d"/><circle cx="320" cy="172" r="60" fill="#ffc83d" opacity=".2"/>${T(320, 177, 'Mặt Trời', { w: 700 })}
      ${E(560, 172, '22/6', 'Hạ chí (BCB)', 0)}${E(80, 172, '22/12', 'Đông chí (BCB)', 180)}${E(320, 62, '21/3', 'Xuân phân', -90)}${E(320, 282, '23/9', 'Thu phân', 90)}
      <path d="M455 76Q520 92 548 128" fill="none" stroke="currentColor" marker-end="url(#hf-a)"/>${T(632, 40, 'Chiều chuyển động', { s: 11.5, a: 'end' })}${T(632, 300, 'Mùa hạ BCB (21/3 – 23/9) dài 186 ngày:', { s: 11.5, a: 'end' })}${T(632, 316, 'Trái Đất qua viễn nhật, chuyển động chậm', { s: 11.5, a: 'end' })}
      ${T(14, 330, '— trục Trái Đất nghiêng 66°33′', { s: 11.5, a: 'start', c: '#c0392b' })}`, 'Các mùa'); } },
  // Ba kiểu ranh giới mảng
  mang: { t: 'Ba kiểu tiếp xúc của các mảng kiến tạo', cap: 'Tách giãn → sống núi ngầm, rift, núi lửa; hội tụ → núi trẻ, vực sâu, động đất, núi lửa; trượt ngang → đứt gãy, động đất.',
    svg: () => { const box = (x, title, body) => `<g transform="translate(${x} 40)"><rect width="190" height="280" rx="14" fill="#fff" stroke="#d7d2c4"/>${T(95, 28, title, { w: 700, s: 14 })}${body}</g>`;
      return svg(`${box(14, 'Tách giãn', `<rect x="10" y="150" width="80" height="40" fill="#c98b5c"/><rect x="100" y="150" width="80" height="40" fill="#c98b5c"/><path d="M90 150l5 -24l5 24" fill="#e0533d"/><path d="M95 200V240" stroke="#e0533d" stroke-width="5"/><path d="M70 120H25" stroke="#c0392b" stroke-width="3" marker-end="url(#hf-r)"/><path d="M120 120H165" stroke="#c0392b" stroke-width="3" marker-end="url(#hf-r)"/>${T(95, 262, 'Sống núi ngầm, rift', { s: 12 })}`)}
      ${box(225, 'Hội tụ', `<path d="M10 150H95L120 130L95 150" fill="#c98b5c"/><rect x="10" y="150" width="85" height="30" fill="#7fa7c9"/><path d="M95 150L180 150V180H95Z" fill="#c98b5c"/><path d="M110 150L130 100L150 150Z" fill="#8a5a3c"/><path d="M95 180L60 240" stroke="#2f7fb8" stroke-width="10"/><path d="M30 120H80" stroke="#c0392b" stroke-width="3" marker-end="url(#hf-r)"/><path d="M175 120H160" stroke="#c0392b" stroke-width="3" marker-end="url(#hf-r)"/>${T(95, 262, 'Núi trẻ, vực sâu, núi lửa', { s: 12 })}`)}
      ${box(436, 'Trượt ngang', `<rect x="20" y="80" width="75" height="150" fill="#c98b5c"/><rect x="95" y="80" width="75" height="150" fill="#d9a77c"/><path d="M95 80V230" stroke="#2b2118" stroke-width="3" stroke-dasharray="7 5"/><path d="M58 210V110" stroke="#c0392b" stroke-width="3" marker-end="url(#hf-r)"/><path d="M132 110V210" stroke="#c0392b" stroke-width="3" marker-end="url(#hf-r)"/>${T(95, 262, 'Đứt gãy, động đất', { s: 12 })}`)}`, 'Ranh giới mảng'); } },
  // Nhiệt độ theo vĩ độ và theo độ cao
  nhiet: { t: 'Nhiệt độ không khí thay đổi theo vĩ độ và theo độ cao', cap: 'Nhiệt độ trung bình năm giảm, biên độ nhiệt tăng từ Xích đạo về cực; lên cao 100 m nhiệt độ giảm khoảng 0,6°C.',
    svg: () => { const lat = [0, 10, 20, 30, 40, 50, 60, 70], tb = [24.5, 25, 25, 20.4, 14, 5.4, -0.6, -10.4], bd = [1.8, 2.2, 7.4, 13.3, 17.7, 23.8, 29, 32.2];
      const x = i => 50 + i * 38, y = v => 300 - (v + 15) * 6; const yb = v => 300 - v * 7;
      return svg(`<rect x="40" y="40" width="290" height="270" fill="#fff" stroke="#d7d2c4" rx="8"/>${T(185, 30, 'Theo vĩ độ (bán cầu Bắc)', { w: 700 })}
        ${lat.map((l, i) => `<rect x="${x(i) - 9}" y="${yb(bd[i])}" width="18" height="${300 - yb(bd[i])}" fill="#f2b632" opacity=".8"/>${T(x(i), 325, l + '°', { s: 11 })}`).join('')}
        <path d="M${lat.map((l, i) => x(i) + ' ' + y(tb[i])).join('L')}" fill="none" stroke="#c0392b" stroke-width="3"/>${lat.map((l, i) => `<circle cx="${x(i)}" cy="${y(tb[i])}" r="3.5" fill="#c0392b"/>`).join('')}
        ${T(40, 348, '— Nhiệt độ TB năm (°C)', { a: 'start', s: 11.5, c: '#c0392b' })}${T(200, 348, '▮ Biên độ nhiệt năm', { a: 'start', s: 11.5, c: '#b07d10' })}
        <g transform="translate(360 40)"><rect width="260" height="270" fill="#eaf4fb" rx="8"/>${T(130, -10, 'Theo độ cao', { w: 700 })}
        <path d="M20 260L130 50L240 260Z" fill="#8fbf8a"/><path d="M105 98L130 50L155 98Q140 90 130 100Q118 90 105 98Z" fill="#fff"/>
        ${[[250, '30°C', '0 m'], [190, '24°C', '1 000 m'], [130, '18°C', '2 000 m'], [70, '12°C', '3 000 m']].map(([yy, t, h]) => `<path d="M0 ${yy}H260" stroke="#7fa7c9" stroke-dasharray="4 4"/>${T(8, yy - 5, h, { a: 'start', s: 11.5 })}${T(252, yy - 5, t, { a: 'end', s: 12, w: 700, c: '#c0392b' })}`).join('')}</g>`, 'Nhiệt độ'); } },
  // Đai khí áp và gió
  khiap: { t: 'Các đai khí áp và gió thường xuyên trên Trái Đất', cap: 'Các đai áp xen kẽ, đối xứng qua áp thấp Xích đạo. Gió Mậu dịch thổi từ áp cao chí tuyến về Xích đạo, gió Tây ôn đới từ áp cao chí tuyến về áp thấp ôn đới, gió Đông cực từ áp cao cực.',
    svg: () => { const band = (y, lab, hi) => `<rect x="150" y="${y - 11}" width="340" height="22" fill="${hi ? '#f2b632' : '#6ec6ff'}" opacity=".55"/>${T(140, y + 5, lab, { a: 'end', s: 12.5, w: 600 })}${T(500, y + 5, hi ? 'C (áp cao)' : 'T (áp thấp)', { a: 'start', s: 12, w: 700, c: hi ? '#b07d10' : '#2f7fb8' })}`;
      const arr = (x1, y1, x2, y2, c = '#2f7fb8') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="3" marker-end="url(#hf-b)"/>`;
      return svg(`<circle cx="320" cy="180" r="170" fill="#eef7f0" stroke="#bcd" />${band(26, 'Cực Bắc 90°', 1)}${band(80, '60°B', 0)}${band(130, '30°B', 1)}${band(180, 'Xích đạo', 0)}${band(230, '30°N', 1)}${band(280, '60°N', 0)}${band(334, 'Cực Nam 90°', 1)}
        ${[220, 300, 380].map(x => arr(x + 30, 140, x, 168)).join('')}${[220, 300, 380].map(x => arr(x + 30, 220, x, 192)).join('')}
        ${[220, 300, 380].map(x => arr(x - 20, 122, x + 10, 90)).join('')}${[220, 300, 380].map(x => arr(x - 20, 238, x + 10, 270)).join('')}
        ${[240, 340].map(x => arr(x + 30, 36, x, 68)).join('')}${[240, 340].map(x => arr(x + 30, 324, x, 292)).join('')}
        ${T(560, 160, 'Mậu dịch', { s: 13, w: 700, c: '#2f7fb8' })}${T(560, 108, 'Tây ôn đới', { s: 13, w: 700, c: '#2f7fb8' })}${T(560, 56, 'Đông cực', { s: 13, w: 700, c: '#2f7fb8' })}`, 'Khí áp và gió'); } },
  // Đới khí hậu
  doikh: { t: 'Các đới khí hậu trên Trái Đất (bán cầu Bắc)', cap: 'Từ Xích đạo về cực: xích đạo – cận xích đạo – nhiệt đới – cận nhiệt – ôn đới – cận cực – cực. Ranh giới không trùng hẳn vĩ tuyến do ảnh hưởng của lục địa, đại dương, địa hình.',
    svg: () => { const Z = [['Cực', '#e8f4fb', 80, 90], ['Cận cực', '#cfe6f2', 66, 80], ['Ôn đới', '#9fd3bd', 40, 66], ['Cận nhiệt', '#c6df7a', 23.45, 40], ['Nhiệt đới', '#f6d58a', 10, 23.45], ['Cận xích đạo', '#f2b06a', 5, 10], ['Xích đạo', '#e98b5c', 0, 5]];
      const y = l => 330 - l * 3.3;
      return svg(`${Z.map(([n, c, a, b]) => `<rect x="80" y="${y(b)}" width="420" height="${y(a) - y(b)}" fill="${c}"/>${T(290, (y(a) + y(b)) / 2 + (b - a > 5 ? 5 : 4), n, { w: 700, s: b - a > 5 ? 13.5 : 11.5 })}${T(510, y(a) + 4, a === 23.45 ? "23°27'" : a + '°', { a: 'start', s: 11 })}`).join('')}
        <path d="M80 330H500" stroke="currentColor" stroke-width="2"/>${T(290, 350, 'Xích đạo', { s: 12, i: 1 })}
        ${T(70, 30, 'Vĩ độ', { a: 'end', s: 11 })}`, 'Đới khí hậu'); } },
  // Vòng tuần hoàn nước
  vongtuan: { t: 'Vòng tuần hoàn của nước', cap: 'Vòng tuần hoàn nhỏ: bốc hơi trên biển → mưa xuống biển. Vòng tuần hoàn lớn: bốc hơi trên biển → gió đưa vào đất liền → mưa (hoặc tuyết) → dòng chảy mặt, nước ngầm → trở về biển.',
    svg: () => svg(`<rect width="640" height="360" fill="#eaf6ff"/><path d="M0 250Q150 230 300 250L360 360H0Z" fill="#2f8fcf"/><path d="M300 250L380 150L460 100L560 160L640 140V360H360Z" fill="#8fbf8a"/>
      <path d="M455 104l18 -22l18 22z" fill="#fff"/><path d="M380 260Q440 280 640 300V360H360Z" fill="#c9a46a" opacity=".6"/>
      ${[[90, 70], [440, 50]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="60" ry="22" fill="#fff"/><ellipse cx="-30" cy="6" rx="34" ry="18" fill="#fff"/><ellipse cx="34" cy="6" rx="34" ry="18" fill="#fff"/></g>`).join('')}
      <path d="M120 230V110" stroke="#2f7fb8" stroke-width="2.5" stroke-dasharray="5 5" marker-end="url(#hf-b)"/>${T(130, 180, 'Bốc hơi', { a: 'start', s: 12.5, w: 700, c: '#2f7fb8' })}
      <path d="M160 70Q300 20 380 50" fill="none" stroke="#5b6b70" stroke-width="2.5" marker-end="url(#hf-a)"/>${T(270, 34, 'Gió đưa hơi nước vào đất liền', { s: 12 })}
      ${[420, 445, 470].map(x => `<path d="M${x} 80l-6 26" stroke="#2f7fb8" stroke-width="2.5"/>`).join('')}${T(500, 100, 'Mưa, tuyết', { a: 'start', s: 12.5, w: 700, c: '#2f7fb8' })}
      <path d="M520 180Q440 230 330 252" fill="none" stroke="#1f5f8b" stroke-width="3" marker-end="url(#hf-b)"/>${T(470, 214, 'Dòng chảy mặt', { s: 12 })}
      <path d="M560 310Q450 300 340 290" fill="none" stroke="#1f5f8b" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#hf-b)"/>${T(480, 330, 'Nước ngầm', { s: 12 })}
      ${[60, 100].map(x => `<path d="M${x} 95l-5 24" stroke="#2f7fb8" stroke-width="2.5"/>`).join('')}${T(150, 300, 'BIỂN, ĐẠI DƯƠNG', { s: 13, w: 700, c: '#fff' })}`, 'Vòng tuần hoàn nước') },
  // Thuỷ triều
  thuytrieu: { t: 'Vị trí Mặt Trăng, Trái Đất, Mặt Trời và thuỷ triều', cap: 'Triều cường (dao động lớn nhất): ba thiên thể thẳng hàng – ngày không trăng (trăng mới) và trăng tròn. Triều kém (dao động nhỏ nhất): Mặt Trăng ở vị trí vuông góc – trăng thượng huyền, hạ huyền.',
    svg: () => { const sys = (y, moonx, moony, lab, big) => `<g transform="translate(0 ${y})"><circle cx="60" cy="70" r="40" fill="#ffc83d"/>${T(60, 130, 'Mặt Trời', { s: 12 })}<ellipse cx="330" cy="70" rx="${big ? 62 : 40}" ry="${big ? 34 : 50}" fill="#6ec6ff" opacity=".45"/><circle cx="330" cy="70" r="30" fill="#2f8fcf"/>${T(330, 130, 'Trái Đất', { s: 12 })}<circle cx="${moonx}" cy="${70 + moony}" r="13" fill="#d7d7d7" stroke="#999"/>${T(560, 70, lab, { s: 14, w: 700, c: big ? '#c0392b' : '#2f7fb8' })}</g>`;
      return svg(`${sys(10, 450, 0, 'TRIỀU CƯỜNG', 1)}<path d="M20 175H620" stroke="#d7d2c4"/>${sys(180, 330, -66, 'TRIỀU KÉM', 0)}`, 'Thuỷ triều'); } },
  // Phẫu diện đất
  phaudo: { t: 'Phẫu diện đất và các nhân tố hình thành đất', cap: 'Đất hình thành do tác động tổng hợp của đá mẹ, khí hậu, sinh vật, địa hình, thời gian và con người; sinh vật giữ vai trò chủ đạo (tạo chất hữu cơ, mùn).',
    svg: () => svg(`<g transform="translate(60 20)"><rect width="200" height="320" rx="10" fill="#fff" stroke="#d7d2c4"/>
      ${[['A0 – thảm mục', '#4f3a24', 0, 26], ['A – tầng mùn', '#6b4a2e', 26, 70], ['B – tầng tích tụ', '#a8714a', 96, 80], ['C – tầng đá mẹ phong hoá', '#c9a46a', 176, 70], ['D – đá gốc', '#9e9e9e', 246, 74]].map(([n, c, y, h]) => `<rect x="10" y="${y + 10}" width="180" height="${h}" fill="${c}"/>${T(100, y + 10 + h / 2 + 5, n, { s: 12, w: 600, c: '#fff' })}`).join('')}</g>
      <g transform="translate(300 30)" font-size="13">${[['Đá mẹ', 'thành phần khoáng, cơ giới'], ['Khí hậu', 'nhiệt, ẩm → phong hoá, rửa trôi'], ['Sinh vật', 'chất hữu cơ, mùn – vai trò chủ đạo'], ['Địa hình', 'độ cao, độ dốc, hướng sườn'], ['Thời gian', 'tuổi của đất'], ['Con người', 'tích cực / tiêu cực']].map(([a, b], i) => `<g transform="translate(0 ${i * 50})"><rect width="300" height="40" rx="10" fill="${i === 2 ? '#e1efe6' : '#f7f3ea'}" stroke="${i === 2 ? '#2c7752' : '#e4ddcb'}"/>${T(14, 25, `<tspan font-weight="700">${a}:</tspan> ${b}`, { a: 'start', s: 13 })}</g>`).join('')}</g>`, 'Phẫu diện đất') },
  // Đai cao
  daicao: { t: 'Phân hoá theo độ cao (quy luật đai cao) và theo vĩ độ', cap: 'Lên cao nhiệt độ, độ ẩm thay đổi → các vành đai đất và thực vật thay đổi từ chân lên đỉnh núi, tương tự sự thay đổi từ Xích đạo về cực.',
    svg: () => { const B = [['Băng tuyết', '#ffffff'], ['Đồng cỏ núi cao', '#c6df7a'], ['Rừng lá kim', '#2f7d4a'], ['Rừng hỗn hợp', '#4f9d69'], ['Rừng lá rộng', '#6aa96a'], ['Rừng nhiệt đới', '#3a8456']];
      return svg(`<rect width="640" height="360" fill="#eaf4fb"/><path d="M60 340L280 30L500 340Z" fill="#8a5a3c"/>
        ${B.map(([n, c], i) => { const y0 = 30 + i * 52, y1 = y0 + 52; const k0 = (y0 - 30) / 310 * 220, k1 = (y1 - 30) / 310 * 220; return `<path d="M${280 - k0} ${y0}L${280 + k0} ${y0}L${280 + k1} ${y1}L${280 - k1} ${y1}Z" fill="${c}" stroke="#fff" stroke-width="1"/>${T(280 + (k0 + k1) / 2 + 14, (y0 + y1) / 2 + 5, n, { a: 'start', s: 12.5, w: 600 })}`; }).join('')}
        <path d="M40 340V40" stroke="currentColor" stroke-width="2" marker-end="url(#hf-a)"/>${T(48, 50, 'Độ cao', { a: 'start', s: 12 })}`, 'Đai cao'); } },
  // Tháp dân số
  thap: { t: 'Ba kiểu tháp dân số cơ bản', cap: 'Mở rộng: đáy rộng, đỉnh nhọn – sinh cao, dân số trẻ, tăng nhanh. Thu hẹp: giữa phình, đáy thu hẹp – sinh giảm, chuyển dần sang dân số già. Ổn định: hẹp đáy, mở rộng ở đỉnh – sinh và tử đều thấp.',
    svg: () => { const pyr = (x, w, title) => `<g transform="translate(${x} 30)">${T(90, 0, title, { w: 700, s: 13.5 })}${w.map((v, i) => `<rect x="${90 - v}" y="${270 - (i + 1) * 26}" width="${v}" height="22" fill="#3a7bd5"/><rect x="92" y="${270 - (i + 1) * 26}" width="${v}" height="22" fill="#e0533d"/>`).join('')}${T(50, 290, 'Nam', { s: 11 })}${T(132, 290, 'Nữ', { s: 11 })}</g>`;
      return svg(`${pyr(20, [80, 70, 60, 50, 40, 30, 20, 12, 6], 'Mở rộng')}${pyr(230, [48, 56, 62, 64, 60, 52, 40, 26, 12], 'Thu hẹp')}${pyr(440, [40, 44, 46, 48, 48, 46, 42, 34, 22], 'Ổn định')}`, 'Tháp dân số'); } },
  // Phương pháp biểu hiện bản đồ
  bando: { t: 'Một số phương pháp biểu hiện các đối tượng trên bản đồ', cap: 'Kí hiệu – đối tượng điểm; kí hiệu đường chuyển động – hướng di chuyển; chấm điểm – đối tượng phân tán; khoanh vùng – đối tượng ở một số khu vực; bản đồ – biểu đồ – biểu đồ đặt trong từng đơn vị lãnh thổ.',
    svg: () => { const cell = (x, y, t, b) => `<g transform="translate(${x} ${y})"><rect width="196" height="160" rx="12" fill="#fff" stroke="#d7d2c4"/>${T(98, 22, t, { w: 700, s: 12.5 })}${b}</g>`;
      return svg(`${cell(14, 14, 'Kí hiệu', `<rect x="40" y="60" width="22" height="22" fill="#e0533d"/><circle cx="110" cy="80" r="14" fill="#3a7bd5"/><path d="M150 96l14 -28l14 28z" fill="#2c7752"/>${T(98, 140, 'mỏ, nhà máy, đô thị', { s: 11.5, i: 1 })}`)}
        ${cell(222, 14, 'Đường chuyển động', `<path d="M30 110Q90 50 170 80" fill="none" stroke="#2f7fb8" stroke-width="5" marker-end="url(#hf-b)"/><path d="M30 130Q100 100 170 120" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#hf-r)"/>${T(98, 150, 'gió, dòng biển, luồng hàng', { s: 11.5, i: 1 })}`)}
        ${cell(430, 14, 'Chấm điểm', `${Array.from({ length: 34 }, (_, i) => `<circle cx="${30 + (i * 37) % 140}" cy="${45 + (i * 23) % 80}" r="3.2" fill="#2b2118"/>`).join('')}${T(98, 150, '1 chấm = 500 người', { s: 11.5, i: 1 })}`)}
        ${cell(120, 186, 'Khoanh vùng', `<path d="M30 60Q60 40 100 60T170 70Q160 120 110 120T40 110Z" fill="#c6df7a" stroke="#5d8f3a" stroke-width="2" stroke-dasharray="6 4"/>${T(98, 148, 'vùng trồng cây', { s: 11.5, i: 1 })}`)}
        ${cell(326, 186, 'Bản đồ – biểu đồ', `<path d="M20 40H180V130H20Z M100 40V130 M20 85H180" fill="#f7f3ea" stroke="#999"/>${[[45, 1], [125, .6], [45, .4], [125, .9]].map(([x, k], i) => `<rect x="${x}" y="${(i < 2 ? 80 : 125) - 34 * k}" width="10" height="${34 * k}" fill="#3a7bd5"/><rect x="${x + 12}" y="${(i < 2 ? 80 : 125) - 26 * k}" width="10" height="${26 * k}" fill="#f2b632"/>`).join('')}${T(98, 150, 'biểu đồ theo tỉnh', { s: 11.5, i: 1 })}`)}`, 'Phương pháp bản đồ'); } },
};
