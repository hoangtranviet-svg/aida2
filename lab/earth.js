// Bề mặt Trái Đất: ảnh vệ tinh Blue Marble, mây, ánh đèn đêm, độ cao (NASA Earth Observatory / Visible Earth – tư liệu công khai),
// đường bờ biển Natural Earth 1:10 triệu, khí hậu Köppen–Geiger, dân cư GeoNames. Các lớp được xử lí sẵn thành ảnh trong lab/tex/.
import * as THREE from 'three';
const url = n => new URL('./tex/' + n + '.webp', import.meta.url).href;
const cache = new Map(); const small = Math.min(screen.width, screen.height) < 700;
export function loadTex(name, srgb = true) {
  const k = name + srgb; if (!cache.has(k)) cache.set(k, new Promise((ok, no) => new THREE.TextureLoader().load(url(name), t => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; ok(t); }, undefined, () => no(new Error('Không tải được ảnh bề mặt Trái Đất. Kiểm tra kết nối mạng rồi mở lại.')))));
  return cache.get(k);
}
export const CLIMATE_ZONES = [
  { name: 'Đới khí hậu xích đạo', min: 0, max: 5, c: [28, 124, 68] },
  { name: 'Đới khí hậu cận xích đạo', min: 5, max: 14, c: [132, 184, 82] },
  { name: 'Đới khí hậu nhiệt đới', min: 14, max: 28, c: [240, 196, 84] },
  { name: 'Đới khí hậu cận nhiệt', min: 28, max: 42, c: [242, 146, 86] },
  { name: 'Đới khí hậu ôn đới', min: 42, max: 62, c: [118, 172, 220] },
  { name: 'Đới khí hậu cận cực', min: 62, max: 71, c: [160, 142, 206] },
  { name: 'Đới khí hậu cực', min: 71, max: 90, c: [236, 242, 248] },
];
export const NATURAL_ZONES = [
  { name: 'Rừng nhiệt đới, xích đạo', min: 0, max: 10, c: [24, 112, 50] },
  { name: 'Xa van', min: 10, max: 20, c: [206, 190, 84] },
  { name: 'Hoang mạc, bán hoang mạc', min: 20, max: 32, c: [236, 206, 140] },
  { name: 'Rừng cận nhiệt & thảo nguyên', min: 32, max: 45, c: [164, 190, 86] },
  { name: 'Rừng lá rộng & hỗn hợp ôn đới', min: 45, max: 55, c: [96, 160, 76] },
  { name: 'Rừng lá kim (tai-ga)', min: 55, max: 66, c: [46, 104, 84] },
  { name: 'Đài nguyên', min: 66, max: 75, c: [172, 180, 152] },
  { name: 'Hoang mạc cực (băng tuyết)', min: 75, max: 90, c: [238, 244, 249] },
];
// mode: 'natural' (ảnh vệ tinh) | 'climate' | 'zones' | 'veg' | 'soil' | 'pop' | 'plain'
const FILE = { natural: small ? 'earth_day_2k' : 'earth_day', climate: 'map_climate', zones: 'map_zones', veg: 'map_veg', soil: 'map_soil', pop: 'map_pop', plain: 'earth_plain' };
export async function earthTexture({ mode = 'natural' } = {}) { const [t, hr] = await Promise.all([loadTex(FILE[mode] || FILE.natural), loadTex('earth_hr', false)]); t.userData = { mode, hr }; return t; }
export const cloudTexture = () => loadTex('clouds', false);
export const nightTexture = () => loadTex('earth_night');
export const moonTexture = () => loadTex('moon');
