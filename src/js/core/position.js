// Raut · mesin posisi untuk elemen melayang: balik arah, geser, batasi tinggi.
import { clamp, isRTL } from './core.js';

const OPP = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/**
 * @param anchor  elemen atau {x, y} (menu konteks)
 * @param spec    "bottom-start", "right", "top-end" … start/end mengikuti arah baca
 */
export function place(anchor, float, { spec = 'bottom-start', offset = 6, pad = 8, match = false, arrow = false } = {}) {
  const virtual = !(anchor instanceof Element);
  const a = virtual ? { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y, width: 0, height: 0 } : anchor.getBoundingClientRect();
  const rtl = isRTL(virtual ? document.documentElement : anchor);
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let [side, align = 'center'] = spec.split('-');
  if (side === 'start') side = rtl ? 'right' : 'left';
  if (side === 'end') side = rtl ? 'left' : 'right';

  float.style.setProperty('--rt-pop-max', `${vh - pad * 2}px`);
  if (match) float.style.minWidth = `${a.width}px`;
  const w = float.offsetWidth;
  let ht = float.offsetHeight;
  const room = { top: a.top - offset - pad, bottom: vh - a.bottom - offset - pad, left: a.left - offset - pad, right: vw - a.right - offset - pad };
  const need = side === 'top' || side === 'bottom' ? ht : w;
  if (need > room[side] && room[OPP[side]] > room[side]) side = OPP[side];

  const vertical = side === 'top' || side === 'bottom';
  let x, y;
  if (vertical) {
    const max = Math.max(140, room[side]);
    float.style.setProperty('--rt-pop-max', `${max}px`);
    ht = Math.min(ht, max);
    const startLeft = rtl ? a.right - w : a.left, endLeft = rtl ? a.left : a.right - w;
    x = align === 'start' ? startLeft : align === 'end' ? endLeft : a.left + a.width / 2 - w / 2;
    y = side === 'bottom' ? a.bottom + offset : a.top - offset - ht;
  } else {
    y = align === 'start' ? a.top : align === 'end' ? a.bottom - ht : a.top + a.height / 2 - ht / 2;
    x = side === 'right' ? a.right + offset : a.left - offset - w;
  }
  x = clamp(x, pad, Math.max(pad, vw - w - pad));
  y = clamp(y, pad, Math.max(pad, vh - ht - pad));
  float.style.left = `${Math.round(x)}px`;
  float.style.top = `${Math.round(y)}px`;

  const cx = clamp(a.left + a.width / 2 - x, 10, w - 10), cy = clamp(a.top + a.height / 2 - y, 10, ht - 10);
  float.style.setProperty('--rt-pop-origin', vertical ? `${cx}px ${side === 'bottom' ? '0' : '100%'}` : `${side === 'right' ? '0' : '100%'} ${cy}px`);
  float.dataset.side = side;
  if (arrow) {
    // Panah memakai posisi logis pada sumbu inline, jadi dibalik untuk RTL.
    const ax = vertical ? cx - 4 : side === 'right' ? -3 : w - 5;
    float.style.setProperty('--rt-arrow-x', `${rtl ? w - ax - 8 : ax}px`);
    float.style.setProperty('--rt-arrow-y', `${vertical ? (side === 'bottom' ? -3 : ht - 5) : cy - 4}px`);
  }
  return side;
}

/** Menjaga posisi selama scroll, resize, atau perubahan ukuran. Mengembalikan fungsi berhenti. */
export function track(anchor, float, opts) {
  let frame = 0;
  const update = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { if (anchor instanceof Element && !anchor.isConnected) return; place(anchor, float, opts); }); };
  place(anchor, float, opts);
  const onScroll = (e) => { if (e.target !== float && !float.contains(e.target)) update(); };
  addEventListener('scroll', onScroll, { capture: true, passive: true });
  addEventListener('resize', update, { passive: true });
  const ro = new ResizeObserver(update);
  ro.observe(float);
  if (anchor instanceof Element) ro.observe(anchor);
  return () => { cancelAnimationFrame(frame); removeEventListener('scroll', onScroll, { capture: true }); removeEventListener('resize', update); ro.disconnect(); };
}
