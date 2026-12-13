// Trang vao10: dùng chung giao diện đọc tài liệu ôn thi
const V = new URL(import.meta.url).searchParams.get('v') || '';
const { makeView } = await import('./on-thi.js' + (V ? '?v=' + V : ''));
export default makeView('vao10');
