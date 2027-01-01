// Tải trọn đoạn video về bộ nhớ rồi mới phát: máy chủ web không hỗ trợ tải từng khúc,
// nếu phát thẳng thì không tua được và iPad, iPhone không mở được video.
const M = new Map();
export const vidURL = u => { if (!M.has(u)) { const p = fetch(u).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { p.url = URL.createObjectURL(b.type.startsWith('video') ? b : new Blob([b], { type: 'video/mp4' })); return p.url; }); p.catch(() => M.delete(u)); M.set(u, p); } return M.get(u); };
export async function playBtn(b) { const v = b.nextElementSibling, t = b.textContent; b.textContent = 'Đang tải video…'; b.disabled = true; try { v.src = await vidURL(v.dataset.src); } catch (e) { v.src = v.dataset.src; } b.textContent = t; b.disabled = false; v.hidden = false; b.hidden = true; v.play().catch(() => {}); }
