// Raut · pegas: satu rumus untuk semua gerak, di CSS maupun di JavaScript.
import { clamp, reducedMotion } from './core.js';

/** kenyal 0 (kaku) sampai 1 (kenyal banget) → rasio redam */
const zeta = (k) => clamp(1 - 0.78 * Math.sqrt(clamp(k, 0, 1)), 0.2, 1);
const at = (t, z) => {
  if (z >= 0.999) { const w = 7.6; return 1 - Math.exp(-w * t) * (1 + w * t); }
  const w = 5.6 / z, d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
};
/** Pegas sebagai easing CSS: springEase(.5) → "linear(0, .03, …)" */
export function springEase(k = 0.5, steps = 44) {
  const z = zeta(k), out = [];
  for (let i = 0; i <= steps; i++) out.push(i === steps ? 1 : +at(i / steps, z).toFixed(3));
  return `linear(${out.join(',')})`;
}

/* Satu requestAnimationFrame untuk semua pegas yang sedang bergerak */
const live = new Set(); let on = 0, last = 0;
function frame(now) {
  // `now` adalah awal frame. Di halaman yang tersendat ia bisa lebih tua dari saat tick() dipanggil, dan pegas yang mundur akan meledak
  const dt = clamp((now - last) / 1000, 0.002, 0.032); last = now;
  for (const f of live) if (f(dt, now) === false) live.delete(f);
  if (live.size) requestAnimationFrame(frame); else on = 0;
}
/** tick(fn) dipanggil tiap frame dengan (dt, now) sampai fn mengembalikan false. Hasilnya fungsi untuk berhenti. */
export function tick(fn) { live.add(fn); if (!on) { on = 1; last = performance.now(); requestAnimationFrame(frame); } return () => live.delete(fn); }

/** Sekumpulan angka yang mengejar tujuannya: const s = spring({ x: 0 }, (v) => …); s.to({ x: 40 }); s.kick({ x: 900 }) */
export function spring(start, draw, { stiff = 260, damp = 15 } = {}) {
  const v = { ...start }, goal = { ...start }, speed = {}; let moving = false;
  const run = (dt) => {
    let busy = false;
    for (let n = 0; n < 2; n++) for (const k in v) { // dua langkah kecil: tetap stabil pada layar 30 fps
      const s = speed[k] || 0, a = (goal[k] - v[k]) * stiff - s * damp;
      speed[k] = s + (a * dt) / 2; v[k] += (speed[k] * dt) / 2;
    }
    for (const k in v) { if (Math.abs(goal[k] - v[k]) > 0.004 || Math.abs(speed[k] || 0) > 0.05) busy = true; }
    if (!busy) for (const k in v) { v[k] = goal[k]; speed[k] = 0; }
    draw(v); if (!busy) moving = false; return busy;
  };
  const go = () => { if (reducedMotion()) { Object.assign(v, goal); for (const k in speed) speed[k] = 0; draw(v); return; } if (!moving) { moving = true; tick(run); } };
  return { v, goal, to(next) { Object.assign(goal, next); go(); return this; }, set(next) { Object.assign(v, next); Object.assign(goal, next); for (const k in next) speed[k] = 0; draw(v); return this; }, kick(next) { if (reducedMotion()) return this; for (const k in next) speed[k] = (speed[k] || 0) + next[k]; go(); return this; }, stop() { live.delete(run); moving = false; } };
}
