// Raut · rasa tekan: arah penyok, bunyi kenyal, getar, dan cipratan jeli
import { $, reducedMotion } from '../core/core.js';
import { tick } from '../core/spring.js';

/* Bunyi: dibuat langsung oleh Web Audio, tidak ada berkas suara. Mati sampai Raut.sound(true) ------ */
let audio, loud = false;
try { loud = localStorage.getItem('raut-bunyi') === '1'; } catch { /* penyimpanan diblokir */ }
const TUNE = { tekan: [[330, 190, 0.07, 0.16]], lepas: [[260, 520, 0.09, 0.12]], colek: [[240, 620, 0.13, 0.2]], nyala: [[420, 560, 0.06, 0.13], [640, 900, 0.09, 0.13, 0.055]], mati: [[620, 420, 0.07, 0.12], [380, 240, 0.09, 0.12, 0.055]], hore: [[523, 540, 0.1, 0.13], [659, 680, 0.1, 0.13, 0.08], [784, 1060, 0.2, 0.14, 0.16]], yah: [[330, 300, 0.12, 0.14], [262, 170, 0.24, 0.14, 0.12]], cipak: [[700, 180, 0.12, 0.15]] };
/** blip('tekan') · tekan, lepas, colek, nyala, mati, hore, yah, cipak */
export function blip(name = 'tekan') {
  if (!loud) return; navigator.vibrate?.(name === 'yah' ? [12, 40, 18] : 7);
  try {
    audio ||= new AudioContext(); if (audio.state === 'suspended') audio.resume();
    for (const [from, to, len, vol, wait = 0] of TUNE[name] || TUNE.tekan) {
      const t = audio.currentTime + wait, o = audio.createOscillator(), g = audio.createGain(), k = 1 + (Math.random() - 0.5) * 0.07;
      o.type = 'sine'; o.frequency.setValueAtTime(from * k, t); o.frequency.exponentialRampToValueAtTime(to * k, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len + 0.03);
    }
  } catch { /* perangkat tanpa suara */ }
}
/** sound() membaca, sound(true/false) mengubah dan mengingatnya */
export function sound(on) { if (on === undefined) return loud; loud = !!on; try { localStorage.setItem('raut-bunyi', loud ? '1' : '0'); } catch { /* diabaikan */ } if (loud) blip('nyala'); return loud; }

/* Cipratan ------------------------------------------------------------------------------------------ */
const FLAVOR = ['stroberi', 'jeruk', 'lemon', 'apel', 'soda', 'anggur', 'karet'];
/** burst(elemen atau {x, y}, { count, colors, power }) : butiran jeli muncrat lalu jatuh */
export function burst(target, { count = 22, colors = FLAVOR, power = 1 } = {}) {
  if (reducedMotion()) return;
  const el = target instanceof Element || typeof target === 'string' ? $(target) : null, r = el?.getBoundingClientRect();
  if (el && !el.getClientRects().length) return; // sasarannya lagi disembunyikan
  const x = r ? r.left + r.width / 2 : target?.x ?? innerWidth / 2, y = r ? r.top + r.height / 2 : target?.y ?? innerHeight / 2, spread = r ? Math.min(r.width / 2, 120) : 0;
  const host = el?.closest('dialog[open], [popover]:popover-open') || document.body, box = document.createElement('div'); box.className = 'rt-burst'; box.setAttribute('aria-hidden', 'true');
  const bits = Array.from({ length: count }, (_, i) => {
    const b = document.createElement('i'), size = 7 + Math.random() * 13, c = colors[i % colors.length]; b.dataset.bentuk = i % 4;
    b.style.cssText = `inline-size:${size}px;block-size:${size * (i % 3 ? 1 : 0.62)}px;--j:${/^[a-z]+$/.test(c) && FLAVOR.includes(c) ? `var(--rt-${c})` : c}`; box.append(b);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.5, v = (300 + Math.random() * 480) * power;
    return { b, x: (Math.random() - 0.5) * spread * 2, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 360, vr: (Math.random() - 0.5) * 900, life: 0.85 + Math.random() * 0.6 };
  });
  // Di dalam dialog bertransformasi, posisi fixed dihitung dari dialognya
  const off = host === document.body ? { left: 0, top: 0 } : host.getBoundingClientRect(); box.style.left = `${x - off.left}px`; box.style.top = `${y - off.top}px`; box.style.position = host === document.body ? 'fixed' : 'absolute';
  host.append(box); let t = 0;
  tick((dt) => {
    t += dt; let alive = false;
    for (const p of bits) { p.vy += 1500 * dt; p.vx *= 1 - 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; const k = Math.min(1, t / 0.08) * Math.min(1, Math.max(0, (p.life - t) / 0.22)), v = Math.min(0.35, Math.abs(p.vy) / 2600); p.b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(0)}deg) scale(${(k * (1 - v)).toFixed(3)},${(k * (1 + v)).toFixed(3)})`; if (t < p.life) alive = true; }
    if (!alive) box.remove(); return alive;
  });
}

/* Penyok mengikuti titik tekan ----------------------------------------------------------------------- */
const PRESS = '.rt-btn, .rt-press, .rt-chip, .rt-tabs__tab, .rt-seg > *, .rt-pages__item, .rt-card--link, .rt-card--pick, .rt-menu__item, .rt-switch, .rt-check, .rt-radio';
export function mountJuice() {
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest?.(PRESS); if (!b || e.button) return;
    const r = b.getBoundingClientRect(); if (r.width) { b.style.setProperty('--rt-ox', `${(((e.clientX - r.left) / r.width) * 100).toFixed(0)}%`); b.style.setProperty('--rt-lean', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(2)); }
    blip('tekan');
  }, { passive: true });
  document.addEventListener('change', (e) => { const i = e.target; if (i.matches?.('.rt-switch, .rt-check')) blip(i.checked ? 'nyala' : 'mati'); else if (i.matches?.('input[type="radio"]')) blip('lepas'); });
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-rt-burst]'); if (b) { burst(b); blip('hore'); } });
}
