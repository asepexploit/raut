// Raut · pengunggah berkas: seret, tempel, pratinjau, progres, batal, ulangi
import { Component, register, h, icon, uid, $, get, init, reducedMotion } from '../core/core.js';
import { blip } from './juice.js';
import { t, fmtBytes, fmtNumber } from '../core/i18n.js';

const bytes = (v) => { const m = /^([\d.]+)\s*(k|m|g)?b?$/i.exec(String(v)); return m ? m[1] * 1024 ** ({ k: 1, m: 2, g: 3 }[m[2]?.toLowerCase()] || 0) : 0; };
const matches = (file, accept) => !accept || accept.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).some((a) => (a.startsWith('.') ? file.name.toLowerCase().endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a));

/** <div class="rt-upload" data-rt="uploader" data-url="/unggah" data-accept="image/*,.pdf" data-max-size="5MB" data-max-files="4">
      <input type="file" name="lampiran" multiple></div>
    Tanpa data-url, berkas tetap terkirim bersama <form> seperti input biasa. */
register('uploader', class extends Component {
  static defaults = { url: '', name: 'file', accept: '', maxSize: '', maxFiles: 0, parallel: 3, hint: '', headers: null, upload: null };
  constructor(el, o) {
    super(el, o);
    const p = this.opts, id = uid('up');
    this.input = $('input[type="file"]', el) || h('input', { type: 'file', multiple: true });
    const accept0 = this.input.accept, own = !this.input.isConnected, home = this.input.parentElement;
    if (p.accept) this.input.accept = p.accept; else p.accept = this.input.accept;
    this.input.id ||= `${id}-f`;
    this.limit = bytes(p.maxSize);
    this.items = [];
    this.remote = !!(p.url || p.upload);
    const [a, b] = t('fileDrop', '\u0000').split('\u0000');
    const hint = p.hint || [p.accept && p.accept.replace(/image\/\*/, 'JPG, PNG, WebP').replace(/\./g, '').split(',').map((s) => (s.includes('/') ? s.split('/').pop() : s)).map((s) => (s.trim() === s.trim().toLowerCase() ? s.trim().toUpperCase() : s.trim())).join(', '), this.limit && `≤ ${fmtBytes(this.limit)}`].filter(Boolean).join(' · ');
    this.zone = $('.rt-upload__zone', el);
    const made = !this.zone;
    if (made) { this.zone = h('label.rt-upload__zone', null, h('i.rt-face', { 'data-rt': 'face', 'data-shape': 'permen', 'data-mood': 'biasa', 'data-poke': 'false' }), h('b', null, a, h('u', null, t('fileBrowse')), b), hint && h('span', { id: `${id}-h` }, hint)); el.prepend(this.zone); }
    this.zone.append(this.input); init(this.zone);
    if (hint) this.input.setAttribute('aria-describedby', `${id}-h`);
    this.note = h('p.rt-error', { role: 'alert' });
    this.list = h('ul.rt-upload__list', { role: 'list' });
    this.sum = h('div.rt-upload__summary', { hidden: true, 'aria-live': 'polite' });
    el.append(this.note, this.list, this.sum);
    this.on(this.input, 'change', () => { const f = [...this.input.files]; if (!this._own) this.add(f); });
    let depth = 0;
    const muka = () => { const f = $('.rt-face', this.zone); return f && get(f, 'face'); };
    this.muka = muka;
    const has = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
    this.on(el, 'dragenter', (e) => { if (has(e)) { e.preventDefault(); if (!depth++) muka()?.mood('mangap', 6e4); el.dataset.drag = ''; } });
    this.on(el, 'dragover', (e) => { if (has(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; muka()?.gaze(e.clientX, e.clientY); } });
    this.on(el, 'dragleave', () => { if (--depth <= 0) { depth = 0; delete el.dataset.drag; muka()?.mood('sedih', 1200); } });
    this.on(el, 'drop', (e) => { if (!has(e)) return; e.preventDefault(); depth = 0; const f = [...e.dataTransfer.files]; this.eat(f, e.clientX, e.clientY); delete el.dataset.drag; this.add(f); });
    this.on(el, 'paste', (e) => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); this.add(f); } });
    if (this.input.form) this.on(this.input.form, 'reset', () => setTimeout(() => this.clear()));
    this.own(() => {
      this.items.forEach((x) => { x.abort?.abort(); if (x.preview) URL.revokeObjectURL(x.preview); });
      this.input.accept = accept0; if (own) this.input.remove(); else home.append(this.input);
      if (made) this.zone.remove(); for (const x of [this.note, this.list, this.sum]) x.remove();
    });
  }
  /** Berkas terbang ke mulut, lalu mengunyah */
  eat(files, x, y) {
    const f = this.muka(), mouth = f?.el.getBoundingClientRect(); if (!f) return;
    const chew = () => { f.squish(1.3); f.mood('girang', 1300); blip('cipak'); };
    if (reducedMotion() || x === undefined) return chew();
    files.slice(0, 5).forEach((file, i) => {
      const c = h('span.rt-upload__fly', { 'aria-hidden': 'true' }, (file.name.split('.').pop() || '').slice(0, 4).toUpperCase()); (this.el.closest('dialog') || document.body).append(c);
      const at = (px, py, s, r) => ({ transform: `translate(${px - 23}px, ${py - 27}px) rotate(${r}deg) scale(${s})` });
      c.animate([at(x + (i - 2) * 12, y, 1, i * 9 - 12), at((x + mouth.left + mouth.width / 2) / 2, Math.min(y, mouth.top) - 26, 1.08, 30), { ...at(mouth.left + mouth.width / 2, mouth.top + mouth.height * 0.66, 0.08, 120), offset: 1 }], { duration: 430, delay: i * 70, easing: 'cubic-bezier(.4, 0, .7, 1)', fill: 'both' }).finished.then(() => { c.remove(); chew(); }, () => c.remove());
    });
  }
  get files() { return this.items.filter((x) => x.state !== 'error' || x.file.rtOk).map((x) => x.file); }
  add(files) {
    this.note.textContent = '';
    const max = this.opts.maxFiles || (this.input.multiple ? Infinity : 1);
    if (max === 1) this.items.slice().forEach((x) => this.remove(x, true));
    for (const file of files) {
      if (this.items.length >= max) { this.note.textContent = t('fileCount', fmtNumber(max)); break; }
      const bad = !matches(file, this.opts.accept) ? t('fileType') : this.limit && file.size > this.limit ? t('fileSize', fmtBytes(this.limit)) : '';
      const x = { id: uid('f'), file, state: bad ? 'error' : 'queued', bad };
      if (!this.emit('add', { file, error: bad || null }, true)) continue;
      this.items.push(x); this.list.append(this.row(x)); this.paint(x);
    }
    this.sync(); this.pump();
  }
  row(x) {
    const { file } = x, ext = (file.name.includes('.') ? file.name.split('.').pop() : 'file').slice(0, 4).toUpperCase();
    x.meta = h('div.rt-upload__meta'); x.bar = h('div.rt-progress.rt-progress--sm', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': file.name });
    const thumb = h('span.rt-upload__thumb', { 'aria-hidden': 'true' }, ext);
    if (file.type.startsWith('image/') && !x.bad) { x.preview = URL.createObjectURL(file); thumb.replaceChildren(h('img', { src: x.preview, alt: '' })); }
    x.again = h('button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm', { type: 'button', 'aria-label': `${t('retry')}: ${file.name}`, hidden: true, onClick: () => { x.state = 'queued'; this.paint(x); this.pump(); } }, icon('arrow-clockwise'));
    x.el = h('li.rt-upload__item', null, thumb, h('div', { style: { 'min-inline-size': '0' } }, h('div.rt-upload__name', { title: file.name }, file.name), x.meta, x.bar), h('span.rt-upload__acts', null, x.again, h('button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm', { type: 'button', 'aria-label': t('remove', file.name), onClick: () => this.remove(x) }, icon('x'))));
    return x.el;
  }
  paint(x, p = 0) {
    x.el.dataset.state = x.state;
    const size = fmtBytes(x.file.size);
    x.meta.textContent = x.state === 'error' ? x.bad || t('fileFail') : x.state === 'uploading' ? `${fmtBytes(x.file.size * p)} / ${size}` : x.state === 'done' ? `${size} · ${t('fileDone')}` : this.remote ? `${size} · ${t('fileWait')}` : size;
    x.bar.style.setProperty('--rt-value', p * 100); x.bar.setAttribute('aria-valuenow', Math.round(p * 100));
    x.again.hidden = !(x.state === 'error' && !x.bad);
  }
  pump() {
    if (!this.remote) return this.total();
    let busy = this.items.filter((x) => x.state === 'uploading').length;
    for (const x of this.items) { if (busy >= this.opts.parallel) break; if (x.state === 'queued') { busy++; this.send(x); } }
    this.total();
  }
  async send(x) {
    x.state = 'uploading'; x.abort = new AbortController(); this.paint(x, 0);
    const progress = (p) => { if (x.state === 'uploading') { this.paint(x, p); this.emit('progress', { file: x.file, progress: p }); } };
    try {
      x.result = await (this.opts.upload ? this.opts.upload(x.file, { progress, signal: x.abort.signal }) : this.xhr(x.file, progress, x.abort.signal));
      x.state = 'done'; this.paint(x, 1); this.emit('done', { file: x.file, result: x.result });
    } catch (err) {
      if (x.abort.signal.aborted) return;
      x.state = 'error'; this.paint(x); this.emit('error', { file: x.file, error: err });
    }
    this.pump();
    if (this.items.length && this.items.every((i) => i.state === 'done')) this.emit('complete', { results: this.items.map((i) => i.result) });
  }
  xhr(file, progress, signal) {
    return new Promise((ok, no) => {
      const r = new XMLHttpRequest(), body = new FormData();
      body.append(this.opts.name, file);
      r.open('POST', this.opts.url);
      for (const k in this.opts.headers || {}) r.setRequestHeader(k, this.opts.headers[k]);
      r.upload.onprogress = (e) => e.lengthComputable && progress(e.loaded / e.total);
      r.onload = () => { if (r.status < 200 || r.status > 299) return no(new Error(`HTTP ${r.status}`)); try { ok(JSON.parse(r.responseText)); } catch { ok(r.responseText); } };
      r.onerror = () => no(new Error('network'));
      signal.addEventListener('abort', () => { r.abort(); no(new Error('abort')); });
      r.send(body);
    });
  }
  total() { const ok = this.items.filter((x) => !x.bad), done = ok.filter((x) => x.state === 'done').length; this.sum.hidden = !this.remote || ok.length < 2; this.sum.textContent = t('fileSummary', done, ok.length); }
  /** Menyamakan input asli dengan daftar, supaya berkas ikut saat <form> dikirim. */
  sync() {
    if (this.remote) { this._own = true; this.input.value = ''; this._own = false; return; }
    const dt = new DataTransfer(); this.items.filter((x) => !x.bad).forEach((x) => dt.items.add(x.file));
    this._own = true; this.input.files = dt.files; this._own = false;
  }
  remove(x, silent) {
    x.abort?.abort(); this.items = this.items.filter((i) => i !== x);
    if (x.preview) URL.revokeObjectURL(x.preview);
    const next = x.el.nextElementSibling || x.el.previousElementSibling, focus = x.el.contains(document.activeElement);
    x.el.remove(); this.note.textContent = '';
    if (focus) (next?.querySelector('button:last-child') || this.input).focus();
    this.sync(); this.pump(); if (!silent) this.emit('remove', { file: x.file });
  }
  clear() { [...this.items].forEach((x) => this.remove(x, true)); }
});
