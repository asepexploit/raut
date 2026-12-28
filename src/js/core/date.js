// Raut · bantuan tanggal. Semua perhitungan memakai waktu lokal, format simpan ISO yyyy-mm-dd.
import { fmtDate, locale } from './i18n.js';

export const day = (y, m, d) => { const x = new Date(y, m, d); if (y < 100) x.setFullYear(y); return x; };
export const today = () => { const n = new Date(); return day(n.getFullYear(), n.getMonth(), n.getDate()); };
export const add = (d, n) => day(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const addMonths = (d, n) => { const last = day(d.getFullYear(), d.getMonth() + n + 1, 0).getDate(); return day(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)); };
export const same = (a, b) => !!a && !!b && a.getTime() === b.getTime();
export const diff = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
export const iso = (d) => (d ? `${String(d.getFullYear()).padStart(4, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '');
export function fromISO(s) {
  if (s instanceof Date) return day(s.getFullYear(), s.getMonth(), s.getDate());
  if (s === 'today') return today();
  const rel = /^today([+-]\d+)$/.exec(s || '');
  if (rel) return add(today(), +rel[1]);
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s || '');
  if (!m) return null;
  const d = day(+m[1], m[2] - 1, +m[3]);
  return d.getMonth() === m[2] - 1 ? d : null;
}
/** Hari pertama minggu menurut bahasa: 1 = Senin, 0 = Minggu */
export function weekStart() {
  try { const l = new Intl.Locale(locale()); const w = (l.getWeekInfo?.() || l.weekInfo)?.firstDay; if (w) return l.language === 'id' ? 1 : w % 7; } catch { /* bahasa tidak dikenal */ }
  return /^en(-us)?$/i.test(locale()) ? 0 : 1;
}
/** Potong deretan hari jadi baris-baris berisi tujuh */
export const weeks = (days) => Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
export function monthGrid(d) {
  const first = day(d.getFullYear(), d.getMonth(), 1);
  const start = add(first, -((first.getDay() - weekStart() + 7) % 7));
  return Array.from({ length: 42 }, (_, i) => add(start, i));
}
export const weekdays = (style = 'short') => Array.from({ length: 7 }, (_, i) => fmtDate(day(2024, 0, 7 + ((weekStart() + i) % 7)), { weekday: style }));

/** Membaca ketikan pengguna: 24/12/2026, 24-12-26, 24 des 2026, 2026-12-24 */
export function parseInput(text) {
  const s = text.trim().toLowerCase();
  if (!s) return null;
  const isoHit = fromISO(s);
  if (isoHit) return isoHit;
  const months = Array.from({ length: 12 }, (_, i) => fmtDate(day(2024, i, 1), { month: 'long' }).toLowerCase());
  const m = /^(\d{1,2})[\s./-]+([a-zé]+|\d{1,2})(?:[\s./-]+(\d{2,4}))?$/i.exec(s);
  if (!m) return null;
  let a = +m[1], b = /\d/.test(m[2]) ? +m[2] : months.findIndex((x) => x.startsWith(m[2].slice(0, 3))) + 1;
  if (/^en(-us)?$/i.test(locale()) && /\d/.test(m[2])) [a, b] = [b, a];
  const y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : new Date().getFullYear();
  const d = b >= 1 && b <= 12 ? day(y, b - 1, a) : null;
  return d && d.getDate() === a ? d : null;
}
