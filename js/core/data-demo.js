// Lớp dữ liệu AIDA 2.0
// Chế độ "demo": lưu trong trình duyệt (localStorage + IndexedDB), đồng bộ tức thì giữa các thẻ bằng BroadcastChannel.
// Khi nối máy chủ (Firebase), chỉ thay phần thân các hàm trong tệp này; giao diện gọi đúng các hàm như cũ.
import { access as accessOf } from './access.js?v=20261225j';
import { store, uid } from './util.js?v=20261225j';
import { wrapActs } from './gvlog.js?v=20261225j';

export const MODE = 'demo';
export const CAN = { reset: true, files: 'local' };
const KEY = 'aida2-db-v3', SKEY = 'aida2-session-v3';
let db = null, session = null;
const subs = new Set();
let chan = null; try { chan = new BroadcastChannel('aida2-v3'); } catch (e) { /* không hỗ trợ */ }

async function hash(s) {
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('aida2|' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return 'h' + h; }
}
export { hash as _hash };

function persist(why) {
  store.set(KEY, db);
  try { chan?.postMessage({ why }); } catch (e) { /* */ }
  subs.forEach(f => f(why, true));
}
function reload(why) { const v = store.get(KEY); if (v) db = v; subs.forEach(f => f(why, false)); }
chan && (chan.onmessage = e => reload(e.data?.why || {}));
addEventListener('storage', e => { if (e.key === KEY) reload({ type: 'storage' }); });
export const subscribe = fn => (subs.add(fn), () => subs.delete(fn));

let ADMINS = ['gv@aida.demo'];
const isAdminEmail = e => ADMINS.includes(String(e || '').toLowerCase());
export async function init(cfg, admins = []) {
  ADMINS = ['gv@aida.demo', ...admins.map(a => a.toLowerCase())];
  db = store.get(KEY);
  if (!db || !db.v || db.v < 4) { const { seedDB } = await import('./seed.js?v=20261225j'); db = await seedDB(hash); store.set(KEY, db); }
  session = (() => { try { return JSON.parse(sessionStorage.getItem(SKEY)); } catch (e) { return null; } })() || store.get(SKEY + '-keep');
  if (session && !db.users[session.uid]) session = null;
  return db;
}
const saveSession = (keep = true) => { try { sessionStorage.setItem(SKEY, JSON.stringify(session)); } catch (e) { /* */ } if (keep) store.set(SKEY + '-keep', session); };

// ---------- tài khoản ----------
const pub = u => u && ({ uid: u.uid, name: u.name, email: u.email, role: u.role, classes: u.classes || [], created: u.created, accessFrom: u.accessFrom ?? null, accessUntil: u.accessUntil ?? null, lastSeen: u.lastSeen, isAdmin: isAdminEmail(u.email), approved: true, rejected: false });
export const me = () => session && pub(db.users[session.uid]);
export const userName = id => db.users[id]?.name || 'Không rõ';
export const userOf = id => pub(db.users[id]);
const findEmail = email => Object.values(db.users).find(u => u.email === String(email).trim().toLowerCase());

export async function register({ name, email, password, role, code }) {
  email = String(email || '').trim().toLowerCase(); name = String(name || '').trim();
  if (name.length < 3) throw new Error('Nhập họ và tên đầy đủ.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Email chưa đúng định dạng, ví dụ: ten@truong.edu.vn');
  if (String(password).length < 6) throw new Error('Mật khẩu cần ít nhất 6 kí tự.');
  if (findEmail(email)) throw new Error('Email này đã có tài khoản. Hãy đăng nhập.');
  let cls = null;
  if (role === 'hs') { cls = classByCode(code); if (!cls) throw new Error('Không tìm thấy lớp với mã này. Hỏi lại thầy/cô mã lớp (6 kí tự).'); }
  const u = { uid: uid('u'), name, email, role, pw: await hash(password), classes: [], created: Date.now() };
  db.users[u.uid] = u;
  if (cls) { cls.members.push(u.uid); u.classes.push(cls.id); }
  session = { uid: u.uid, cid: cls?.id || null }; saveSession(); persist({ type: 'user' });
  return pub(u);
}
export async function login({ email, password, keep = true }) {
  const u = findEmail(email); if (!u) throw new Error('Không có tài khoản với email này.');
  if (u.pw !== await hash(password)) throw new Error('Mật khẩu chưa đúng.');
  session = { uid: u.uid, cid: u.classes[0] || null }; saveSession(keep); u.lastSeen = Date.now(); u.visits = (u.visits || 0) + 1; persist({ type: 'user', silent: true }); return pub(u);
}
export function logout() { session = null; try { sessionStorage.removeItem(SKEY); } catch (e) { /* */ } store.set(SKEY + '-keep', null); }

// ---------- lớp học ----------
const code6 = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += A[Math.floor(Math.random() * A.length)]; return s; };
export const classByCode = code => Object.values(db.classes).find(c => c.code === String(code || '').trim().toUpperCase());
export const myClasses = () => (db.users[session?.uid]?.classes || []).map(id => db.classes[id]).filter(Boolean);
export const cls = () => session?.cid ? db.classes[session.cid] : null;
export function switchClass(cid) { session.cid = cid; saveSession(); subs.forEach(f => f({ type: 'switch' }, true)); }
export function emptyClass(o) { return { id: uid('c'), code: code6(), created: Date.now(), members: [], modules: {}, events: [], attempts: [], tests: [], subs: [], slides: [], posts: [], notes: {}, questions: [], levels: {}, ...o }; }
export async function createClass({ name, grade = 10, year }) {
  const u = db.users[session.uid]; if (!accessOf(me()).full) throw new Error('Tài khoản dùng thử chỉ xem được lớp mẫu. Gia hạn tài khoản để tạo lớp thật.'); const c = emptyClass({ name: name.trim(), grade, year: year || '2026–2027', teacher: u.uid });
  while (classByCode(c.code)) c.code = code6();
  db.classes[c.id] = c; u.classes.push(c.id); session.cid = c.id; saveSession(); persist({ type: 'class' }); gvLog({ t: 'class', d: `tạo lớp ${c.name}` }); return c;
}
export const OPEN_MODS = ['DL10.B02', 'DL10.B03', 'DL10.B04', 'DL10.B05', 'DL10.B06', 'DL10.B07', 'DL10.B08', 'DL10.B09', 'DL10.B10', 'DL10.B11', 'DL10.B12', 'DL10.B13', 'DL10.B14', 'DL10.B15'];
export async function createOpenClass({ code = 'LOPMAU', name = 'Lớp trải nghiệm AIDA' } = {}) {
  const u = db.users[session.uid]; if (!me()?.isAdmin) throw new Error('Chỉ quản trị viên tạo được lớp trải nghiệm công khai.');
  const CODE = String(code).trim().toUpperCase(); if (!/^[A-Z0-9]{6,8}$/.test(CODE)) throw new Error('Mã lớp gồm 6–8 chữ cái hoặc chữ số.');
  if (classByCode(CODE)) throw new Error(`Mã ${CODE} đã được dùng cho một lớp khác.`);
  const now = Date.now(); const c = emptyClass({ name, grade: 10, year: '2026–2027', code: CODE, open: true, teacher: u.uid, modules: Object.fromEntries(OPEN_MODS.map(k => [k, { state: 'open', openedAt: now }])) });
  db.classes[c.id] = c; u.classes.push(c.id); session.cid = c.id; saveSession(); persist({ type: 'class' }); return c;
}
// lớp mẫu 10KHXH5 đầy đủ dữ liệu (học sinh mẫu đăng nhập bằng mật khẩu "hocsinh")
export async function createSampleClass(onStep) {
  if (!accessOf(me()).ok) throw new Error('Tài khoản đã hết hạn sử dụng.');
  const { buildSample } = await import('./sample.js?v=20261225j'); const u = db.users[session.uid];
  const pre = 'm' + Math.random().toString(36).slice(2, 6); const S = buildSample({ teacher: u.uid, teacherName: u.name, prefix: pre });
  const pw = await hash('hocsinh'); const c = emptyClass({ ...S.cls, teacher: u.uid, members: S.studs.map(s => s.id) }); while (classByCode(c.code)) c.code = code6();
  S.studs.forEach(st => { db.users[st.id] = { uid: st.id, name: st.name, email: pre + '.' + st.email, role: 'hs', pw, classes: [c.id], created: Date.now() }; });
  Object.assign(c, { events: S.events, attempts: S.attempts, tests: S.tests, subs: S.subs, notes: S.notes, posts: S.posts });
  db.classes[c.id] = c; u.classes.unshift(c.id); session.cid = c.id; saveSession(); persist({ type: 'class' }); onStep?.(1); return c;
}
export async function lookupCode(code) { const c = classByCode(code); return c ? { cid: c.id, name: c.name, grade: c.grade, teacherName: db.users[c.teacher]?.name || c.teacherName || "", open: !!c.open } : null; }
export async function joinClass(code) {
  const c = classByCode(code); if (!c) throw new Error('Mã lớp không đúng.');
  const u = db.users[session.uid]; if (!c.members.includes(u.uid)) c.members.push(u.uid); if (!u.classes.includes(c.id)) u.classes.push(c.id);
  session.cid = c.id; saveSession(); persist({ type: 'class' }); return c;
}
// GV nhập danh sách lớp: tạo sẵn tài khoản (mật khẩu ban đầu do GV phát cho HS)
export async function addStudents(rows, password) {
  if (!accessOf(me()).full) throw new Error('Tài khoản dùng thử chưa thêm được học sinh thật. Gia hạn tài khoản để dùng tính năng này.');
  const c = cls(); const pw = await hash(password); const made = [], skipped = [];
  for (const r of rows) {
    const email = String(r.email || '').trim().toLowerCase(); const name = String(r.name || '').trim();
    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { skipped.push(r); continue; }
    let u = findEmail(email);
    if (!u) { u = { uid: uid('u'), name, email, role: 'hs', pw, classes: [], created: Date.now() }; db.users[u.uid] = u; made.push(u); }
    if (!c.members.includes(u.uid)) c.members.push(u.uid); if (!u.classes.includes(c.id)) u.classes.push(c.id);
  }
  persist({ cid: c.id, type: 'class' }); if (made.length) gvLog({ t: 'member', d: `thêm ${made.length} tài khoản học sinh` }); return { made: made.length, skipped };
}
export async function changePassword(oldPw, newPw) {
  const u = db.users[session.uid]; if (u.pw !== await hash(oldPw)) throw new Error('Mật khẩu hiện tại chưa đúng.');
  if (String(newPw).length < 6) throw new Error('Mật khẩu mới cần ít nhất 6 kí tự.');
  u.pw = await hash(newPw); persist({ type: 'user' });
}
export const students = (c = cls()) => (c?.members || []).map(id => db.users[id]).filter(Boolean).map(u => ({ id: u.uid, name: u.name, email: u.email })).sort((a, b) => a.name.split(' ').pop().localeCompare(b.name.split(' ').pop(), 'vi'));

// ---------- thao tác trong lớp (mọi thay đổi đi qua đây) ----------
function mut(fn, why) { const c = cls(); if (!c) return; const r = fn(c); persist({ cid: c.id, ...why }); return r; }
export const act = {
  setModule: (code, patch) => mut(c => { const m = c.modules[code] ||= { state: 'locked' }; const was = m.state; Object.assign(m, patch); if (patch.state === 'open' && was !== 'open') m.openedAt = Date.now(); return was; }, { type: 'module', code, state: patch.state }),
  logEvent: e => mut(c => { c.events.push({ s: session.uid, ts: Date.now(), ...e }); if (c.events.length > 40000) c.events.splice(0, 4000); }, { type: 'event', silent: true }),
  addAttempt: a => mut(c => c.attempts.push({ s: session.uid, ts: Date.now(), ...a }), { type: 'attempt' }),
  saveTest: t => mut(c => { const i = c.tests.findIndex(x => x.id === t.id); if (i >= 0) c.tests[i] = t; else c.tests.push(t); }, { type: 'test', id: t.id, status: t.status }),
  deleteTest: id => mut(c => { c.tests = c.tests.filter(t => t.id !== id); c.subs = c.subs.filter(s => s.tid !== id); }, { type: 'test', id }),
  saveSub: s => mut(c => { const i = c.subs.findIndex(x => x.id === s.id); if (i >= 0) c.subs[i] = s; else c.subs.push(s); }, { type: 'sub', tid: s.tid, final: !!s.end }),
  addSlide: s => mut(c => c.slides.push(s), { type: 'slide' }),
  delSlide: id => mut(c => { c.slides = c.slides.filter(s => s.id !== id); }, { type: 'slide' }),
  post: p => mut(c => c.posts.unshift({ id: uid('p'), by: session.uid, ts: Date.now(), ...p }), { type: 'post' }),
  delPost: id => mut(c => { c.posts = c.posts.filter(p => p.id !== id); }, { type: 'post' }),
  readPosts: () => mut(c => { (c.read ||= {})[session.uid] = Date.now(); }, { type: 'read', silent: true }),
  saveNote: (sid, note) => mut(c => { c.notes[sid] = { ...(c.notes[sid] || {}), ...note, by: session.uid, ts: Date.now() }; }, { type: 'note', sid }),
  savePT: t => mut(c => { const L = (c.ptests ||= []); const i = L.findIndex(x => x.id === t.id); if (i >= 0) L[i] = t; else L.push(t); }, { type: 'test', id: t.id }),
  delPT: id => mut(c => { c.ptests = (c.ptests || []).filter(t => t.id !== id); }, { type: 'test', id }),
  ptGrade: (sid, aid, g) => mut(c => { const n = (c.notes[sid] ||= {}); (n.pt ||= {})[aid] = g; }, { type: 'note', sid }),
  saveQuestion: q => mut(c => { const i = c.questions.findIndex(x => x.id === q.id); if (i >= 0) c.questions[i] = q; else c.questions.push(q); c.qv = (c.qv || 0) + 1; }, { type: 'bank' }),
  delQuestion: id => mut(c => { c.questions = c.questions.filter(q => q.id !== id); c.qv = (c.qv || 0) + 1; }, { type: 'bank' }),
  setLevel: (qid, lv) => mut(c => { c.levels[qid] = lv; c.qv = (c.qv || 0) + 1; }, { type: 'bank' }),
  removeMember: sid => mut(c => { c.members = c.members.filter(x => x !== sid); const u = db.users[sid]; if (u) u.classes = u.classes.filter(x => x !== c.id); }, { type: 'class' }),
  syncCode: async () => true,
  makeOpen: async code => { if (!me()?.isAdmin) throw new Error('Chỉ quản trị viên đặt được lớp trải nghiệm công khai.'); const CODE = String(code || '').trim().toUpperCase(); if (!/^[A-Z0-9]{6,8}$/.test(CODE)) throw new Error('Mã lớp gồm 6–8 chữ cái hoặc chữ số, không dấu.');
    const cur = cls(); const o = classByCode(CODE); if (o && o.id !== cur.id) throw new Error(`Mã ${CODE} đã được dùng cho một lớp khác.`);
    return mut(c => { const now = Date.now(); Object.assign(c, { open: true, grade: 10, code: CODE }); OPEN_MODS.forEach(k => { if (c.modules[k]?.state !== 'open') c.modules[k] = { ...(c.modules[k] || {}), state: 'open', openedAt: now }; }); return CODE; }, { type: 'class' }); },
  newCode: () => mut(c => { c.code = code6(); return c.code; }, { type: 'class' }),
  renameClass: name => mut(c => { c.name = name; }, { type: 'class' }),
  // ---- Bài 18: Thảo luận + trò chơi ----
  talkAdd: async d => { const u = db.users[session.uid]; const id = uid('t'); mut(c => (c.talk ||= []).push({ id, uid: session.uid, name: u?.name, role: u?.role, ts: Date.now(), ...d }), { type: 'talk' }); return id; },
  talkSet: (id, patch) => mut(c => { const t = (c.talk || []).find(x => x.id === id); if (t) Object.assign(t, patch); }, { type: 'talk' }),
  talkDel: id => mut(c => { c.talk = (c.talk || []).filter(x => x.id !== id); }, { type: 'talk' }),
  b18Grade: (sid, topic, g) => mut(c => { const n = (c.notes[sid] ||= {}); (n.b18 ||= {})[topic] = g; }, { type: 'note', sid }),
  gameSave: g => mut(c => { const L = (c.games ||= []); const i = L.findIndex(x => x.uid === session.uid); const v = { ...(L[i] || {}), ...g, id: session.uid, uid: session.uid, name: db.users[session.uid]?.name }; if (i >= 0) L[i] = v; else L.push(v); }, { type: 'game' }),
};
// nhật kí hoạt động của giáo viên (gộp thao tác lặp lại trong 10 phút)
function gvLog(e) {
  const c = cls(); if (!c || c.teacher !== session?.uid) return; const L = (c.gvlog ||= []); const now = Date.now(); const last = L[L.length - 1];
  if (last && last.t === e.t && (last.d === e.d || e.t === 'question') && now - last.ts < 10 * 60e3) { last.n = (last.n || 1) + 1; last.ts = now; } else L.push({ ts: now, ...e, n: 1 });
  if (L.length > 3000) L.splice(0, 500); persist({ cid: c.id, type: 'gvlog', silent: true });
}
wrapActs(act, gvLog);
export async function adminOverview() {
  if (!me()?.isAdmin) throw new Error('Chỉ quản trị viên được xem trang này.');
  const U = id => db.users[id];
  const classes = Object.values(db.classes).map(c => ({ ...c,
    members: (c.members || []).map(id => ({ id, name: U(id)?.name || 'Học sinh', email: U(id)?.email || '', joined: U(id)?.created })),
    notes: Object.entries(c.notes || {}).map(([id, n]) => ({ id, ...n })), gvlog: c.gvlog || [] }));
  const teachers = Object.values(db.users).filter(u => u.role === 'gv').map(u => ({ ...pub(u), lastSeen: u.lastSeen, visits: u.visits, reviewedAt: u.reviewedAt, reviewedBy: u.reviewedBy }));
  return { teachers, classes, at: Date.now() };
}
export async function resetDemo() { const { seedDB } = await import('./seed.js?v=20261225j'); db = await seedDB(hash); session = null; logout(); store.set(KEY, db); persist({ type: 'reset' }); }

// ---------- tệp bài giảng (ảnh, PDF) – IndexedDB ----------
let idb = null;
function openIDB() {
  if (idb) return idb;
  idb = new Promise((res, rej) => { try { const r = indexedDB.open('aida2-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
  return idb;
}
const mem = new Map();
export async function putFile(id, blob) { mem.set(id, blob); try { const d = await openIDB(); await new Promise((res, rej) => { const t = d.transaction('f', 'readwrite'); t.objectStore('f').put(blob, id); t.oncomplete = res; t.onerror = () => rej(t.error); }); } catch (e) { /* giữ trong phiên */ } }
export async function getFile(id) { if (mem.has(id)) return mem.get(id); try { const d = await openIDB(); return await new Promise((res, rej) => { const r = d.transaction('f').objectStore('f').get(id); r.onsuccess = () => res(r.result || null); r.onerror = () => rej(r.error); }); } catch (e) { return null; } }
export async function delFile(id) { mem.delete(id); try { const d = await openIDB(); d.transaction('f', 'readwrite').objectStore('f').delete(id); } catch (e) { /* */ } }

// dạng dữ liệu cho bộ phân tích cũ
export function analyticsView(c = cls()) { return { students: students(c), modules: c.modules, events: c.events, attempts: c.attempts }; }
export const raw = () => db;

// ---------- quản trị: duyệt tài khoản giáo viên ----------
export const teachers = () => Object.values(db.users).filter(u => u.role === 'gv').map(pub).sort((a, b) => (a.approved ? 1 : 0) - (b.approved ? 1 : 0) || b.created - a.created);
export const allUsers = () => Object.values(db.users).map(pub).sort((a, b) => (b.created || 0) - (a.created || 0));
export async function setAccess(id, { accessFrom, accessUntil }) {
  if (!me()?.isAdmin) throw new Error('Chỉ quản trị viên được đặt thời hạn.');
  const u = db.users[id]; if (!u) return; Object.assign(u, { accessFrom, accessUntil, accessBy: me().email, accessAt: Date.now() }); persist({ type: 'access', uid: id });
}
export const payments = () => { const all = db.payments || []; const u = me(); return (u?.isAdmin ? all : all.filter(p => p.uid === u?.uid)).slice().sort((a, b) => b.ts - a.ts); };
export async function submitPayment({ plan, amount, img, ref }) {
  const u = me(); (db.payments ||= []).push({ id: uid('pay'), uid: u.uid, name: u.name, email: u.email, role: u.role, plan, amount, ref, img, ts: Date.now(), status: 'pending' }); persist({ type: 'payments' });
}
export async function reviewPayment(id, { ok, note = '', grant = null }) {
  if (!me()?.isAdmin) throw new Error('Chỉ quản trị viên được xác nhận.');
  const p = (db.payments || []).find(x => x.id === id); if (!p) throw new Error('Không tìm thấy thanh toán.');
  Object.assign(p, { status: ok ? 'ok' : 'rejected', note, reviewedAt: Date.now(), reviewedBy: me().email, ...(grant ? { grantUntil: grant.accessUntil } : {}) });
  if (ok && grant && db.users[p.uid]) Object.assign(db.users[p.uid], grant, { accessBy: me().email, accessAt: Date.now() });
  persist({ type: 'payments' });
}
export async function approveTeacher(id, ok) {
  if (!me()?.isAdmin) throw new Error('Chỉ quản trị viên được duyệt tài khoản.');
  const u = db.users[id]; if (!u) return; u.approved = !!ok; u.rejected = !ok; u.reviewedAt = Date.now(); persist({ type: 'approval', uid: id });
}
