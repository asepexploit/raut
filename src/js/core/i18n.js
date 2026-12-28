// Raut · teks bawaan + bantuan format. Bahasa mengikuti <html lang>.
const dict = {
  id: {
    close: 'Tutup', cancel: 'Batal', ok: 'Oke', confirm: 'Lanjutkan', clear: 'Kosongkan', apply: 'Terapkan', save: 'Simpan', remove: 'Hapus {0}', search: 'Cari', none: 'Tidak ada hasil', noneFor: 'Tidak ada hasil untuk “{0}”',
    choose: 'Pilih', selected: '{0} dipilih', selectAll: 'Pilih semua', create: 'Tambah “{0}”', max: 'Maksimal {0} pilihan', prev: 'Sebelumnya', next: 'Berikutnya', page: 'Halaman {0}', pages: 'Navigasi halaman', more: '{0} lagi',
    today: 'Hari ini', prevMonth: 'Bulan sebelumnya', nextMonth: 'Bulan berikutnya', pickMonth: 'Pilih bulan', pickYear: 'Pilih tahun', openCalendar: 'Buka kalender', days: '{0} hari', from: 'Mulai', to: 'Selesai',
    showPassword: 'Tampilkan sandi', hidePassword: 'Sembunyikan sandi', copied: 'Tersalin', required: 'Wajib diisi', typeMismatchEmail: 'Tulis alamat email yang lengkap, misalnya nama@contoh.id', typeMismatchUrl: 'Tulis URL lengkap, diawali https://', tooShort: 'Minimal {0} karakter, sekarang {1}', tooLong: 'Maksimal {0} karakter', rangeUnderflow: 'Nilai terkecil {0}', rangeOverflow: 'Nilai terbesar {0}', patternMismatch: 'Format belum sesuai', badInput: 'Isian tidak dikenali', stepMismatch: 'Gunakan kelipatan {0}', mismatch: 'Belum sama dengan isian sebelumnya', customError: 'Isian belum sesuai',
    fileDrop: 'Jatuhkan berkas di sini atau {0}', fileBrowse: 'pilih dari perangkat', fileType: 'Jenis berkas tidak didukung', fileSize: 'Melebihi batas {0}', fileCount: 'Maksimal {0} berkas', fileDone: 'Selesai', fileFail: 'Gagal diunggah', fileWait: 'Menunggu', retry: 'Coba lagi', fileSummary: '{0} dari {1} berkas selesai',
    addEvent: 'Tambah acara', eventName: 'Nama acara', eventTime: 'Jam', noEvents: 'Tidak ada acara', deleteEvent: 'Hapus acara', moveTo: 'Pindahkan ke', move: 'Pindahkan', movedTo: '{0} dipindah ke {1}',
    columns: 'Kolom', density: 'Kerapatan', compact: 'Rapat', normal: 'Normal', roomy: 'Lega', exportCsv: 'Ekspor CSV', rowsPerPage: 'Baris', rowsInfo: '{0}–{1} dari {2}', rowsAll: '{0} baris', selectRow: 'Pilih baris', filter: 'Saring', deselect: 'Batalkan pilihan', sortAsc: 'urut naik', sortDesc: 'urut turun',
    table: 'Lihat tabel', chart: 'Lihat grafik', total: 'Total', step: 'Langkah {0} dari {1}', notifications: 'Notifikasi', cmdSelect: 'pilih', cmdMove: 'pindah', cmdClose: 'tutup', cmdNone: 'Tidak ada yang cocok dengan “{0}”', cmdHint: 'Coba kata kunci yang lebih pendek.', back: 'Kembali', typeToConfirm: 'Ketik {0} untuk melanjutkan', less: 'Kurangi', add: 'Tambah',
    carousel: 'korsel', slides: 'Pilih slide', slide: 'Slide {0}', slideOf: 'Slide {0} dari {1}',
    skip: 'Skip', want: 'Mau', deck: 'tumpukan kartu', reveal: 'Buka saja', scratch: 'Gosok aku', tapAgain: 'Ketuk sekali lagi', working: 'Sebentar', sticker: 'stiker, pindahkan dengan panah', pause: 'Jeda gerakan', play: 'Jalankan gerakan', messages: 'Percakapan', typing: 'Sedang mengetik',
  },
  en: {
    close: 'Close', cancel: 'Cancel', ok: 'OK', confirm: 'Continue', clear: 'Clear', apply: 'Apply', save: 'Save', remove: 'Remove {0}', search: 'Search', none: 'No results', noneFor: 'No results for “{0}”',
    choose: 'Select', selected: '{0} selected', selectAll: 'Select all', create: 'Add “{0}”', max: 'Up to {0} choices', prev: 'Previous', next: 'Next', page: 'Page {0}', pages: 'Pagination', more: '{0} more',
    today: 'Today', prevMonth: 'Previous month', nextMonth: 'Next month', pickMonth: 'Choose month', pickYear: 'Choose year', openCalendar: 'Open calendar', days: '{0} days', from: 'Start', to: 'End',
    showPassword: 'Show password', hidePassword: 'Hide password', copied: 'Copied', required: 'This field is required', typeMismatchEmail: 'Enter a full email address, like name@example.com', typeMismatchUrl: 'Enter a full URL starting with https://', tooShort: 'Use at least {0} characters, currently {1}', tooLong: 'Use at most {0} characters', rangeUnderflow: 'Minimum is {0}', rangeOverflow: 'Maximum is {0}', patternMismatch: 'The format does not match', badInput: 'This value is not recognised', stepMismatch: 'Use steps of {0}', mismatch: 'Does not match the previous field', customError: 'This value is not valid',
    fileDrop: 'Drop files here or {0}', fileBrowse: 'browse your device', fileType: 'File type not supported', fileSize: 'Larger than {0}', fileCount: 'Up to {0} files', fileDone: 'Done', fileFail: 'Upload failed', fileWait: 'Waiting', retry: 'Retry', fileSummary: '{0} of {1} files done',
    addEvent: 'Add event', eventName: 'Event name', eventTime: 'Time', noEvents: 'No events', deleteEvent: 'Delete event', moveTo: 'Move to', move: 'Move', movedTo: '{0} moved to {1}',
    columns: 'Columns', density: 'Density', compact: 'Compact', normal: 'Normal', roomy: 'Roomy', exportCsv: 'Export CSV', rowsPerPage: 'Rows', rowsInfo: '{0}–{1} of {2}', rowsAll: '{0} rows', selectRow: 'Select row', filter: 'Filter', deselect: 'Clear selection', sortAsc: 'sorted ascending', sortDesc: 'sorted descending',
    table: 'View table', chart: 'View chart', total: 'Total', step: 'Step {0} of {1}', notifications: 'Notifications', cmdSelect: 'select', cmdMove: 'move', cmdClose: 'close', cmdNone: 'Nothing matches “{0}”', cmdHint: 'Try a shorter keyword.', back: 'Back', typeToConfirm: 'Type {0} to continue', less: 'Decrease', add: 'Increase',
    carousel: 'carousel', slides: 'Choose slide', slide: 'Slide {0}', slideOf: 'Slide {0} of {1}',
    skip: 'Skip', want: 'Want', deck: 'card pile', reveal: 'Just open it', scratch: 'Scratch me', tapAgain: 'Tap once more', working: 'One moment', sticker: 'sticker, move with arrow keys', pause: 'Pause motion', play: 'Play motion', messages: 'Conversation', typing: 'Typing',
  },
};

export const locale = () => document.documentElement.lang || 'id';
const lang = () => (dict[locale()] ? locale() : dict[locale().split('-')[0]] ? locale().split('-')[0] : 'en');
export const t = (key, ...args) => (dict[lang()][key] ?? dict.en[key] ?? key).replace(/\{(\d)\}/g, (_, i) => args[i] ?? '');
/** Raut.strings('id', { close: 'Selesai' }) */
export const strings = (code, map) => { dict[code] = { ...(dict[code] || dict.en), ...map }; };

const cache = new Map();
const memo = (Ctor, opts) => { const k = Ctor.name + locale() + JSON.stringify(opts); if (!cache.has(k)) cache.set(k, new Ctor(locale(), opts)); return cache.get(k); };
export const fmtNumber = (n, opts = {}) => memo(Intl.NumberFormat, opts).format(n);
export const fmtDate = (d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) => memo(Intl.DateTimeFormat, opts).format(d);
export const compare = (a, b) => memo(Intl.Collator, { numeric: true, sensitivity: 'base' }).compare(a, b);
export function fmtBytes(n) {
  const u = ['B', 'KB', 'MB', 'GB'];
  const i = n < 1 ? 0 : Math.min(3, Math.floor(Math.log(n) / Math.log(1024)));
  return `${fmtNumber(n / 1024 ** i, { maximumFractionDigits: i ? 1 : 0 })} ${u[i]}`;
}
/** Format angka deklaratif: "number", "compact", "percent", "idr", "usd", atau fungsi. */
export function formatter(spec, unit = '') {
  if (typeof spec === 'function') return spec;
  const o = { compact: { notation: 'compact', maximumFractionDigits: 1 }, percent: { style: 'percent', maximumFractionDigits: 1 }, idr: { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }, usd: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, idrc: { style: 'currency', currency: 'IDR', notation: 'compact', maximumFractionDigits: 1 } }[spec] || { maximumFractionDigits: 2 };
  return (n) => fmtNumber(n, o) + unit;
}
