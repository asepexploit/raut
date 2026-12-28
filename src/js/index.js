/*! Raut 1.0.0 | MIT */
import { init, observe, create, get, destroy, register, names, Component, hotkey, h, emit } from './core/core.js';
import { strings, formatter, fmtDate, fmtNumber } from './core/i18n.js';
import { place, track } from './core/position.js';
import { open, close, toggle, confirm, mountOverlay } from './components/overlay.js';
import { toast } from './components/toast.js';
import { loading } from './components/progress.js';
import { theme, mountTheme } from './components/theme.js';
import { copy, busy, dismiss, announce, mountMisc } from './components/misc.js';
import './components/fields.js';
import './components/select.js';
import './components/datepicker.js';
import './components/calendar.js';
import './components/nav.js';
import './components/chart.js';
import './components/table.js';
import './components/command.js';
import './components/uploader.js';
import './components/stepper.js';
import './components/datagrid.js';
import './components/notif.js';
import { sound, blip, burst, mountJuice } from './components/juice.js';
import { moods, shapes } from './components/face.js';
import { spring, springEase, tick } from './core/spring.js';
import './components/effects.js';
import './components/fun.js';
import './components/pit.js';
import './components/carousel.js';

const Raut = {
  version: '1.0.0',
  init, observe, create, get, destroy, register, Component,
  open, close, toggle, confirm, toast, loading, theme,
  copy, busy, dismiss, announce, hotkey, strings, h, emit,
  sound, blip, burst, spring, springEase, tick, moods, shapes,
  format: { number: fmtNumber, date: fmtDate, make: formatter }, position: { place, track },
};
// Pintasan per komponen: Raut.tabs('#x') sama dengan Raut.create('tabs', '#x')
for (const name of names()) if (!(name in Raut)) Raut[name] = (target, opts) => create(name, target, opts);

let started = false;
export function start() {
  if (started) return Raut;
  started = true;
  mountTheme(); mountOverlay(); mountMisc(); mountJuice();
  init(); observe();
  emit(document.documentElement, 'ready', { version: Raut.version });
  return Raut;
}
Raut.start = start;

if (typeof window !== 'undefined') {
  window.Raut = Raut;
  // <html data-rt-manual> menunda pemasangan otomatis; panggil Raut.start() sendiri.
  if (!document.documentElement.hasAttribute('data-rt-manual')) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start(); }
}

export { init, observe, create, get, destroy, register, Component, open, close, toggle, confirm, toast, loading, theme, copy, busy, dismiss, announce, hotkey, strings, sound, blip, burst, spring, springEase, tick };
export default Raut;
