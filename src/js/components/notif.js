// Raut · pusat notifikasi + waktu relatif
import { Component, register, h, icon, $, $$ } from '../core/core.js';
import { t, locale } from '../core/i18n.js';

/** <time data-rt="ago" datetime="2026-12-27T08:00:00Z"> → "3 jam yang lalu", diperbarui berkala */
register('ago', class extends Component {
  constructor(el, o) {
    super(el, o);
    const raw = el.getAttribute('datetime');
    // "-90m" membuat waktu relatif terhadap saat halaman dibuka: berguna untuk contoh dan templat.
    const rel = /^-(\d+)([smhd])$/.exec(raw || '');
    this.at = rel ? Date.now() - rel[1] * { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[rel[2]] : Date.parse(raw);
    if (Number.isNaN(this.at)) return;
    if (rel) el.setAttribute('datetime', new Date(this.at).toISOString());
    const tick = () => { el.textContent = ago(this.at); };
    tick(); const timer = setInterval(tick, 3e4); this.own(() => clearInterval(timer));
    if (!el.title) el.title = new Date(this.at).toLocaleString(locale());
  }
});
export function ago(at) {
  const s = Math.round((+new Date(at) - Date.now()) / 1000), f = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto', style: 'long' });
  for (const [u, n] of [['year', 31536e3], ['month', 2592e3], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]]) if (Math.abs(s) >= n) return f.format(Math.trunc(s / n), u);
  return f.format(0, 'second');
}

/** <section class="rt-notif" data-rt="notif" data-badge="#lonceng"> */
register('notif', class extends Component {
  static defaults = { badge: '', empty: '' };
  constructor(el, o) {
    super(el, o);
    this.list = $('.rt-notif__list', el); this.view = 'all';
    this.list.setAttribute('role', 'list');
    this.items.forEach((x) => { x.setAttribute('role', 'listitem'); });
    this.none = h('p.rt-notif__empty', { hidden: true }, this.opts.empty || t('none')); this.list.after(this.none); this.own(() => this.none.remove());
    this.on(el, 'click', (e) => {
      if (e.target.closest('[data-notif="read-all"]')) return this.readAll();
      const item = e.target.closest('.rt-notif__item'); if (item) this.read(item);
    });
    this.on(el, 'rt:change', (e) => { if (e.detail?.value) { this.view = e.detail.value; this.sync(); } });
    this.sync();
  }
  get items() { return $$('.rt-notif__item', this.list); }
  get unread() { return this.items.filter((x) => 'unread' in x.dataset).length; }
  read(item) { if (!('unread' in item.dataset)) return; delete item.dataset.unread; this.emit('read', { item }); this.sync(true); }
  readAll() { this.items.forEach((x) => delete x.dataset.unread); this.emit('read', { item: null }); this.sync(); }
  /** notif.add({ title, text, icon, tone, time }) */
  add({ title, text, icon: ic = 'bell', tone = 'accent', time = Date.now() }) {
    const item = h('div.rt-notif__item', { role: 'listitem', dataset: { unread: '' } }, h(`span.rt-chip-icon.rt-chip-icon--sm.rt-tone-${tone}`, null, icon(ic)), h('p.rt-notif__text', null, h('b', null, title), text && ` ${text}`), h('time.rt-notif__time', { datetime: new Date(time).toISOString(), dataset: { rt: 'ago' } }, ago(time)));
    this.list.prepend(item); this.sync(); this.emit('add', { item });
    return item;
  }
  sync(keep) {
    const n = this.unread;
    // Item yang baru dibaca tidak langsung lenyap dari tab "Belum dibaca", supaya klik terasa aman.
    if (!keep) this.items.forEach((x) => { x.hidden = this.view === 'unread' && !('unread' in x.dataset); });
    this.none.hidden = this.items.some((x) => !x.hidden); this.list.hidden = !this.none.hidden;
    $$('[data-notif="count"]', this.el).forEach((c) => { c.textContent = n; c.hidden = !n; });
    const all = $('[data-notif="read-all"]', this.el); if (all) all.disabled = !n;
    if (this.opts.badge) $$(this.opts.badge).forEach((b) => { b.textContent = n > 99 ? '99+' : n; b.hidden = !n; });
    this.emit('count', { unread: n });
  }
});
