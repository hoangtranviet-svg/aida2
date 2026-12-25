// Mặt tiền lớp dữ liệu: chọn máy chủ thật (Firebase) nếu có cấu hình, ngược lại chạy thử trên trình duyệt.
// Giao diện chỉ gọi các hàm trong tệp này nên không phụ thuộc máy chủ.
import { ALL_MODULES } from './qbank.js?v=20261225j';
let B = null;
export let MODE = 'demo';
export let CAN = { reset: true, files: 'local' };

export async function init() {
  let cfg = null, admins = []; try { const K = await import('../config.js?v=20261225j'); cfg = K.FIREBASE; admins = K.ADMINS || []; } catch (e) { cfg = null; }
  B = cfg ? await import('./data-fb.js?v=20261225j') : await import('./data-demo.js?v=20261225j');
  MODE = B.MODE; CAN = B.CAN;
  B.subscribe((why, local) => subs.forEach(fn => fn(why, local)));
  return B.init(cfg, admins);
}
const subs = new Set();
export const subscribe = fn => (subs.add(fn), () => subs.delete(fn));
// Lớp trải nghiệm công khai (c.open) và lớp mẫu của GV (c.sample): người xem tự chọn khối 9, 10, 11, 12 trên máy mình.
// cls() trả về một lớp vỏ: 'grade' là khối đang xem, 'modules' mở sẵn toàn bộ bài. Dữ liệu gốc trên máy chủ không đổi.
const RAW = new WeakMap(), PX = new WeakMap(), CODES = ALL_MODULES.map(m => m.code), VG = 'aida2-vg-';
const raw = x => (x && typeof x === 'object' && RAW.get(x)) || x;
const vget = c => { try { return +localStorage.getItem(VG + c.id) || 0; } catch (e) { return 0; } };
export const canPickGrade = c => !!(c?.open || c?.sample);
export function setViewGrade(g) { const c = B.cls(); try { localStorage.setItem(VG + c.id, g); } catch (e) { /* chế độ ẩn danh */ } c.__vg = +g; }
const gradeNow = c => { const g = c.__vg || vget(c); return [9, 10, 11, 12].includes(g) ? g : (c.grade || 10); };
function openAll(c) {
  const T = c.modules || {}, own = CODES.filter(k => c.open || !k.startsWith('DL' + (c.grade || 10) + '.')); const has = new Set(own);
  const get = (t, k) => (has.has(k) ? { openedAt: c.created || 0, ...(t[k] || {}), state: 'open' } : t[k]);
  return new Proxy(T, { get, has: (t, k) => has.has(k) || k in t, ownKeys: t => [...new Set([...Reflect.ownKeys(t), ...own])],
    getOwnPropertyDescriptor: (t, k) => { const v = get(t, k); return v === undefined ? undefined : { value: v, enumerable: true, configurable: true, writable: true }; } });
}
export function cls() {
  const c = B.cls(); if (!canPickGrade(c)) return c;
  if (!PX.has(c)) { const p = new Proxy(c, { get: (t, k) => (k === 'grade' ? gradeNow(t) : k === 'modules' ? openAll(t) : t[k]) }); PX.set(c, p); RAW.set(p, c); }
  return PX.get(c);
}
const f = name => (...a) => B[name](...a.map(raw));
export const me = f('me'), userName = f('userName'), userOf = f('userOf');
export const register = f('register'), login = f('login'), logout = f('logout'), changePassword = f('changePassword');
export const classByCode = f('classByCode'), myClasses = f('myClasses'), switchClass = f('switchClass');
export const createSampleClass = f('createSampleClass');
export const lookupCode = f('lookupCode'), createOpenClass = f('createOpenClass');
// lớp trải nghiệm công khai: HS được ôn mọi khối HSG 9–11, TN THPT và chọn phòng thi
export const isOpenCls = c => !!c?.open;
export const createClass = f('createClass'), joinClass = f('joinClass'), addStudents = f('addStudents'), students = f('students');
export const allUsers = f('allUsers'), setAccess = f('setAccess'), payments = f('payments'), submitPayment = f('submitPayment'), reviewPayment = f('reviewPayment');
export const teachers = f('teachers'), approveTeacher = f('approveTeacher'), adminOverview = f('adminOverview');
export const resetDemo = f('resetDemo'), putFile = f('putFile'), getFile = f('getFile'), delFile = f('delFile');
export const analyticsView = (c = cls()) => ({ ...B.analyticsView(raw(c)), modules: c.modules });
export const act = new Proxy({}, { get: (_, k) => (...a) => B.act[k](...a.map(raw)) });
