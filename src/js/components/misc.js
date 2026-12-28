// Raut · atribut serbaguna: salin, tutup, konfirmasi, toast deklaratif, tombol sibuk
import { $, h, emit, announce } from '../core/core.js';
import { t } from '../core/i18n.js';
import { toast } from './toast.js';
import { confirm } from './overlay.js';

export { announce };

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    // http biasa atau izin ditolak: pakai cara lama lewat textarea sementara
    const host = document.querySelector('dialog[open]:last-of-type') || document.body;
    const area = h('textarea', { readonly: true, style: { position: 'fixed', inset: '0 auto auto -999px' } }); area.value = text;
    const back = document.activeElement; host.append(area); area.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* tidak didukung */ }
    area.remove(); back?.focus?.({ preventScroll: true }); return ok;
  }
}
/** Tandai tombol berhasil sebentar */
export function done(btn, ms = 1500) { clearTimeout(btn.rtDone); btn.dataset.state = 'done'; btn.rtDone = setTimeout(() => delete btn.dataset.state, ms); }

/** Raut.busy(tombol, janji) : pemutar → centang. Lebar tombol tidak berubah. */
export async function busy(target, work) {
  const btn = $(target); btn.setAttribute('aria-busy', 'true');
  try { const v = await (typeof work === 'function' ? work() : work); btn.removeAttribute('aria-busy'); done(btn); return v; } catch (err) { btn.removeAttribute('aria-busy'); throw err; }
}

export function dismiss(target) {
  const el = $(target);
  if (!el || !emit(el, 'dismiss', null, true)) return;
  el.style.blockSize = `${el.offsetHeight}px`; void el.offsetHeight;
  el.setAttribute('data-rt-leaving', '');
  Object.assign(el.style, { blockSize: '0px', paddingBlock: '0px', marginBlock: '0px', minBlockSize: '0px' });
  const end = () => el.remove(); setTimeout(end, 340);
}

export function mountMisc() {
  document.addEventListener('click', async (e) => {
    const at = (sel) => e.target.closest?.(sel);
    const ask = at('[data-rt-confirm]');
    if (ask && !ask.rtYes) {
      e.preventDefault(); e.stopImmediatePropagation();
      const [title, text] = ask.dataset.rtConfirm.split('|');
      if (await confirm({ title, text, confirm: ask.dataset.rtConfirmYes || ask.textContent.trim() || t('confirm'), tone: ask.dataset.rtConfirmTone || 'danger' })) { ask.rtYes = true; ask.click(); ask.rtYes = false; }
      return;
    }
    const c = at('[data-rt-copy]');
    if (c) { const v = c.dataset.rtCopy, src = /^#[\w-]+$/.test(v) ? $(v) : null, text = src ? src.value ?? src.textContent : v; if (await copy(text)) { done(c); announce(t('copied')); emit(c, 'copy', { text }); } }
    const d = at('[data-rt-dismiss]');
    if (d) dismiss(d.dataset.rtDismiss ? $(d.dataset.rtDismiss) : d.closest('.rt-alert, .rt-card, .rt-tag, .rt-notif__item'));
    const s = at('[data-rt-toast]');
    if (s) { const v = s.dataset.rtToast; toast(v.startsWith('{') ? JSON.parse(v) : v); }
  }, true);
}
