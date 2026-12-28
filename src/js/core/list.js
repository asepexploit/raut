// Raut · navigasi daftar bersama: panah, Home/End, ketik-untuk-lompat, sorotan pencarian.
import { h } from './core.js';

export const enabled = (el) => !el.hidden && !el.disabled && el.getAttribute('aria-disabled') !== 'true';
export function step(items, current, delta, wrap = true) {
  const list = items.filter(enabled);
  if (!list.length) return null;
  const i = list.indexOf(current);
  if (i < 0) return delta > 0 ? list[0] : list.at(-1);
  const n = i + delta;
  return wrap ? list[(n + list.length) % list.length] : list[Math.min(list.length - 1, Math.max(0, n))];
}

export function typeahead(ms = 550) {
  let buf = '', timer;
  return (key, items, current, text = (el) => el.textContent) => {
    if (key.length !== 1 || (key === ' ' && !buf)) return null;
    clearTimeout(timer);
    timer = setTimeout(() => (buf = ''), ms);
    buf += key.toLowerCase();
    const same = [...buf].every((c) => c === buf[0]);
    const q = same ? buf[0] : buf;
    const list = items.filter(enabled);
    const from = list.indexOf(current) + (same ? 1 : 0);
    return [...list.slice(Math.max(0, from)), ...list.slice(0, Math.max(0, from))].find((el) => text(el).trim().toLowerCase().startsWith(q)) || null;
  };
}

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Skor kecocokan kabur. 0 = tidak cocok. Awal kata dan urutan berdekatan bernilai lebih. */
export function fuzzy(query, text) {
  const q = norm(query.trim()), s = norm(text);
  if (!q) return { score: 1, hits: [] };
  const at = s.indexOf(q);
  if (at >= 0) return { score: 100 - at * 0.4 - (s.length - q.length) * 0.05 + (at === 0 || /\W/.test(s[at - 1]) ? 40 : 0), hits: Array.from({ length: q.length }, (_, i) => at + i) };
  const hits = [];
  let i = 0, score = 0, last = -2;
  for (let j = 0; j < s.length && i < q.length; j++) {
    if (q[i] === ' ') { i++; j--; continue; }
    if (s[j] === q[i]) { score += j === last + 1 ? 4 : 1; if (j === 0 || /\W/.test(s[j - 1])) score += 3; hits.push(j); last = j; i++; }
  }
  // Huruf yang tercecer terlalu jauh bukan kecocokan, hanya kebetulan
  return i < q.length || hits.at(-1) - hits[0] > q.length * 4 ? { score: 0, hits: [] } : { score: score / (1 + hits.at(-1) - hits[0] - hits.length + 1) + score * 0.2, hits };
}
/** Teks dengan huruf cocok dibungkus <mark>, tanpa innerHTML. */
export function highlight(text, hits) {
  if (!hits?.length) return [text];
  const set = new Set(hits), out = [];
  let buf = '', on = false;
  const flush = () => { if (buf) out.push(on ? h('mark', null, buf) : buf); buf = ''; };
  [...text].forEach((c, i) => { if (set.has(i) !== on) { flush(); on = !on; } buf += c; });
  flush();
  return out;
}
