// Raut · memotret tokoh contoh (SVG jadi WebP kecil) dan empat halaman contoh buat galeri "Halaman jadi" di dokumentasi.
//   node tools/potret.mjs             semuanya
//   node tools/potret.mjs tokoh       tokohnya saja, jalankan sesudah gambar.mjs
//   node tools/potret.mjs dasbor      halaman yang disebut saja
// Butuh Node 22 dan Chrome atau Edge. Kalau lokasinya tidak biasa: CHROME=/jalur/ke/chrome node tools/potret.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(akar, 'docs/assets/halaman');
const UKURAN = { desktop: [1360, 884, 1], ponsel: [390, 520, 2] }, MODE = { terang: 'light', gelap: 'dark' };
const semua = ['beranda', 'dasbor', 'masuk', 'pengaturan'], pilihan = process.argv.slice(2), halaman = pilihan.length ? semua.filter((x) => pilihan.includes(x)) : semua;
const tunggu = (ms) => new Promise((ok) => { setTimeout(ok, ms); });

if (!globalThis.WebSocket) { console.error('Butuh Node 22 atau lebih baru.'); process.exit(1); }
const { PROGRAMFILES = '', 'PROGRAMFILES(X86)': PF86 = '', LOCALAPPDATA = '', CHROME } = process.env;
const browser = [CHROME, ...[PROGRAMFILES, PF86, LOCALAPPDATA].flatMap((d) => (d ? [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')] : [])),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && fs.existsSync(p));
if (!browser) { console.error('Chrome atau Edge tidak ketemu. Tunjukkan lewat CHROME=/jalur/ke/chrome'); process.exit(1); }

const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'raut-potret-'));
const proses = spawn(browser, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
try {
  const catatan = path.join(profil, 'DevToolsActivePort');
  for (let n = 0; !fs.existsSync(catatan); n++) { if (n > 100) throw new Error('browser tidak mau terbuka'); await tunggu(100); }
  await tunggu(100);
  const [port, jalur] = fs.readFileSync(catatan, 'utf8').trim().split('\n'), ws = new WebSocket(`ws://127.0.0.1:${port}${jalur}`);
  await new Promise((ok, gagal) => { ws.onopen = ok; ws.onerror = () => gagal(new Error('browser tidak bisa dihubungi')); });
  let nomor = 0; const janji = new Map(), dengar = new Set();
  ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (!m.id) { dengar.forEach((f) => f(m)); return; } const [ok, gagal] = janji.get(m.id); janji.delete(m.id); if (m.error) gagal(new Error(m.error.message)); else ok(m.result); };
  const kirim = (method, params = {}, sessionId) => new Promise((ok, gagal) => { janji.set(++nomor, [ok, gagal]); ws.send(JSON.stringify({ id: nomor, method, params, sessionId })); });

  // Tokoh dipakai kecil dan berulang-ulang (tabel, obrolan, deretan avatar). Sebagai gambar jadi, browser tidak perlu menggambar belasan bentuk bergradasi di setiap baris
  if (!pilihan.length || pilihan.includes('tokoh')) {
    const { targetId } = await kirim('Target.createTarget', { url: 'about:blank' }), { sessionId } = await kirim('Target.attachToTarget', { targetId, flatten: true }), dir = path.join(akar, 'docs/assets/img');
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.svg'))) {
      const isi = fs.readFileSync(path.join(dir, f), 'utf8'); if (!isi.includes('viewBox="0 0 200 200"')) continue; // pemandangannya tetap SVG
      const lukis = async (s) => { const g = new Image(); g.src = `data:image/svg+xml,${encodeURIComponent(s.replace('<svg ', '<svg width="200" height="200" '))}`; await g.decode(); const c = document.createElement('canvas'); c.width = c.height = 200; c.getContext('2d').drawImage(g, 0, 0, 200, 200); return c.toDataURL('image/webp', 0.9).split(',')[1]; };
      const { result } = await kirim('Runtime.evaluate', { expression: `(${lukis})(${JSON.stringify(isi)})`, awaitPromise: true, returnByValue: true }, sessionId), data = Buffer.from(result.value, 'base64');
      fs.writeFileSync(path.join(dir, f.replace('.svg', '.webp')), data); console.log(f.replace('.svg', '.webp').padEnd(32), `${(data.length / 1024).toFixed(1)} KB`);
    }
    await kirim('Target.closeTarget', { targetId });
  }

  fs.mkdirSync(out, { recursive: true });
  for (const id of halaman) for (const [ukuran, [width, height, deviceScaleFactor]] of Object.entries(UKURAN)) for (const [mode, value] of Object.entries(MODE)) {
    const { targetId } = await kirim('Target.createTarget', { url: 'about:blank' }), { sessionId } = await kirim('Target.attachToTarget', { targetId, flatten: true }), tab = (m, p) => kirim(m, p, sessionId);
    await tab('Page.enable');
    await tab('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: ukuran === 'ponsel' });
    await tab('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] });
    await tab('Emulation.setScrollbarsHidden', { hidden: true });
    const termuat = new Promise((ok) => { const f = (m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { dengar.delete(f); ok(); } }; dengar.add(f); });
    await tab('Page.navigate', { url: pathToFileURL(path.join(akar, 'examples', `${id}.html`)).href });
    await termuat; await tunggu(4200); // sampai semuanya selesai membal
    const { data } = await tab('Page.captureScreenshot', { format: 'webp', quality: 80 }), berkas = `${id}-${ukuran}-${mode}.webp`;
    fs.writeFileSync(path.join(out, berkas), Buffer.from(data, 'base64'));
    console.log(berkas.padEnd(32), `${(Buffer.byteLength(data, 'base64') / 1024).toFixed(0)} KB`);
    await kirim('Target.closeTarget', { targetId });
  }
  await kirim('Browser.close').catch(() => {});
} finally {
  await Promise.race([new Promise((ok) => { if (proses.exitCode !== null) ok(); else proses.once('exit', ok); }), tunggu(4000)]);
  if (proses.exitCode === null) proses.kill();
  fs.rmSync(profil, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
}
