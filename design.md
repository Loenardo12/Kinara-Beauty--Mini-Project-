# Design: Katalog Produk "Kinara Beauty"

Stack: **HTML + CSS + JavaScript biasa**. Mengacu pada `prd.md`, `requirements.md`, dan **`ui-ux.md`** (panduan visual lengkap).

---

## 1. Arsitektur

Halaman statis tanpa backend. Browser memanggil DummyJSON langsung.

```
┌────────────────────┐  fetch   ┌─────────────────────────┐
│ index.html + JS    │ ───────▶ │ dummyjson.com/products  │
│ (ES Modules)       │ ◀─────── │ /category/{slug}        │
└─────────┬──────────┘   JSON   └─────────────────────────┘
          │ wa.me/{nomor}?text=...
          ▼
   WhatsApp (aplikasi/Web) ──▶ Admin
```

| Hal | Pilihan | Alasan |
|---|---|---|
| Bahasa | HTML, CSS, JavaScript (ES2020+) | Sesuai permintaan: dasar saja |
| Modul | `<script type="module">` | Kode terpisah per tugas tanpa bundler |
| Data | `fetch` + `Promise.all` | Hanya 3 request |
| Render | Fungsi yang mengembalikan string HTML, dipasang lewat `innerHTML` (teks di-escape) | Sederhana, tanpa library |
| State | Satu objek `state` + fungsi `render()` | Mudah diikuti |
| Filter di URL | `URLSearchParams` + `history.replaceState` | Link bisa dibagikan |
| Detail produk | Elemen `<dialog>` | Modal bawaan browser, sudah aksesibel |
| Styling | CSS biasa + CSS variables | Tanpa framework |

> **Menjalankan:** modul ES tidak jalan lewat `file://`. Pakai ekstensi **Live Server** di VS Code atau `npx serve`.

## 2. Struktur Folder

```
kinara-beauty/
├── index.html
├── css/
│   └── style.css
└── js/
    ├── config.js       # nomor WA, kurs, nama toko
    ├── api.js          # fetch DummyJSON + normalisasi
    ├── price.js        # hargaAkhir, formatIdr
    ├── filter.js       # applyFilters, sortProducts
    ├── whatsapp.js     # buildWaLink
    ├── url.js          # baca/tulis filter ke URL
    ├── ui.js           # fungsi render (kartu, grid, state, modal)
    ├── icons.js        # ikon Lucide sebagai string SVG
    ├── app.js          # state, event, alur utama
    └── tests.html      # uji fungsi murni di browser
```

## 3. Model Data

Objek produk setelah normalisasi (`api.js`):

```js
{
  id, title, brand, sku,
  categorySlug,        // 'beauty' | 'skin-care' | 'fragrances'
  categoryLabel,       // 'Makeup' | 'Perawatan Kulit' | 'Parfum'
  description, tags, rating,
  stock,
  stockStatus,         // 'in_stock' | 'low_stock' | 'out_of_stock'
  minOrder,
  thumbnail, images,
  priceIdr,            // harga akhir setelah diskon, dibulatkan 1.000
  originalPriceIdr,    // sebelum diskon
  discountPercent,
  shippingInfo, warrantyInfo, returnPolicy,
}
```

Objek state di `app.js`:

```js
const state = {
  status: 'loading',   // 'loading' | 'error' | 'success'
  products: [],
  params: { q: '', cat: 'all', harga: 'all', ready: false, urut: 'rekomendasi' },
  openId: null,        // id produk di modal
};
```

**Pemetaan label kategori**

| Slug | Label UI |
|---|---|
| `beauty` | Makeup |
| `skin-care` | Perawatan Kulit |
| `fragrances` | Parfum |

**Pemetaan stok:** `availabilityStatus` `In Stock` → `in_stock`, `Low Stock` → `low_stock`, `Out of Stock` atau `stock === 0` → `out_of_stock`.

## 4. Logika Inti

### 4.1 `api.js`

```js
import { CONFIG } from './config.js';
import { hargaAkhir } from './price.js';

const KATEGORI = {
  'beauty': 'Makeup',
  'skin-care': 'Perawatan Kulit',
  'fragrances': 'Parfum',
};

async function getJson(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

export async function fetchCatalog() {
  const hasil = await Promise.all(
    Object.keys(KATEGORI).map(slug =>
      getJson(`${CONFIG.apiBase}/products/category/${slug}?limit=0`)
    )
  );
  return hasil.flatMap(r => r.products).map(normalize);
}

function normalize(p) {
  const disc = p.discountPercentage ?? 0;
  const stockStatus =
    p.stock === 0 || p.availabilityStatus === 'Out of Stock' ? 'out_of_stock'
    : p.availabilityStatus === 'Low Stock' ? 'low_stock'
    : 'in_stock';
  return {
    id: p.id,
    title: p.title ?? 'Tanpa nama',
    brand: p.brand ?? '',
    sku: p.sku ?? '-',
    categorySlug: p.category,
    categoryLabel: KATEGORI[p.category] ?? p.category,
    description: p.description ?? '',
    tags: p.tags ?? [],
    rating: p.rating ?? 0,
    stock: p.stock ?? 0,
    stockStatus,
    minOrder: p.minimumOrderQuantity ?? 1,
    thumbnail: p.thumbnail ?? '',
    images: p.images ?? [],
    priceIdr: hargaAkhir(p.price, disc, CONFIG.usdToIdr),
    originalPriceIdr: hargaAkhir(p.price, 0, CONFIG.usdToIdr),
    discountPercent: Math.round(disc),
    shippingInfo: p.shippingInformation ?? '',
    warrantyInfo: p.warrantyInformation ?? '',
    returnPolicy: p.returnPolicy ?? '',
  };
}
```

### 4.2 `price.js`

```js
export const hargaAkhir = (usd, disc, kurs) =>
  Math.round((usd * (1 - disc / 100) * kurs) / 1000) * 1000;

export const formatIdr = n =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
  }).format(n); // "Rp 125.000"
```

### 4.3 `filter.js`

```js
const RANGE = {
  all: [0, Infinity],
  lt100: [0, 100000],
  '100-250': [100000, 250000],
  gt250: [250000, Infinity],
};

export function applyFilters(list, p) {
  const q = p.q.trim().toLowerCase();
  const [min, max] = RANGE[p.harga] ?? RANGE.all;
  const hasil = list.filter(x =>
    (p.cat === 'all' || x.categorySlug === p.cat) &&
    x.priceIdr >= min && x.priceIdr < max &&
    (!p.ready || x.stockStatus !== 'out_of_stock') &&
    (!q || [x.title, x.brand, x.categoryLabel, ...x.tags]
      .join(' ').toLowerCase().includes(q))
  );
  return sortProducts(hasil, p.urut);
}

export function sortProducts(list, urut) {
  const a = [...list];
  const habis = x => (x.stockStatus === 'out_of_stock' ? 1 : 0);
  if (urut === 'termurah') return a.sort((x, y) => x.priceIdr - y.priceIdr);
  if (urut === 'termahal') return a.sort((x, y) => y.priceIdr - x.priceIdr);
  if (urut === 'rating')   return a.sort((x, y) => y.rating - x.rating);
  // rekomendasi (BR-01): ready dulu, lalu rating tertinggi
  return a.sort((x, y) => habis(x) - habis(y) || y.rating - x.rating);
}
```

### 4.4 `whatsapp.js`

```js
import { CONFIG } from './config.js';
import { formatIdr } from './price.js';

export function productUrl(p) {
  const u = new URL(location.href);
  u.search = '';
  u.searchParams.set('produk', p.id);
  return u.toString();
}

export function buildWaLink(p, qty = p.minOrder) {
  const url = productUrl(p);
  const text = p.stockStatus === 'out_of_stock'
    ? `Halo Kak, *${p.title}* (SKU: ${p.sku}) sedang habis di katalog.\n` +
      `Kapan restock? Tolong kabari saya ya 🙏\n\nLink: ${url}`
    : `Halo Kak, saya mau pesan:\n\n*${p.title}* (${p.brand})\n` +
      `SKU: ${p.sku}\nJumlah: ${qty}\nHarga: ${formatIdr(p.priceIdr)}\n\n` +
      `Link: ${url}\n\nApakah masih ready? Terima kasih 🙏`;
  return `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(text)}`;
}

export function buildWaLinkCari(kataKunci) {
  const text = `Halo Kak, saya cari *${kataKunci}* tapi tidak ketemu di katalog.`;
  return `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(text)}`;
}
```

### 4.5 `url.js`

```js
const DEFAULT = { q: '', cat: 'all', harga: 'all', ready: false, urut: 'rekomendasi' };

export function readParams() {
  const s = new URLSearchParams(location.search);
  return {
    q: s.get('q') ?? DEFAULT.q,
    cat: s.get('cat') ?? DEFAULT.cat,
    harga: s.get('harga') ?? DEFAULT.harga,
    ready: s.get('ready') === '1',
    urut: s.get('urut') ?? DEFAULT.urut,
  };
}

export function writeParams(p, openId) {
  const s = new URLSearchParams();
  if (p.q) s.set('q', p.q);
  if (p.cat !== 'all') s.set('cat', p.cat);
  if (p.harga !== 'all') s.set('harga', p.harga);
  if (p.ready) s.set('ready', '1');
  if (p.urut !== 'rekomendasi') s.set('urut', p.urut);
  if (openId) s.set('produk', openId);
  const qs = s.toString();
  history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
}
```

### 4.6 `ui.js` (keamanan)

```js
export const esc = s =>
  String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
```

Setiap teks dari API yang masuk ke template HTML **wajib** lewat `esc()` (NFR-07).

## 5. Alur Render

```
init():
  state.params = readParams()
  muat()

muat():
  state.status = 'loading'; render()
  try   { state.products = await fetchCatalog(); state.status = 'success' }
  catch { state.status = 'error' }
  render()
  buka modal jika URL punya ?produk=

render():
  loading                       → renderSkeleton()
  error                         → renderError()   (tombol memanggil muat())
  success && hasil.length === 0 → renderKosong(q)
  success                       → renderGrid(hasil)
  tulis filter ke URL
```

Event memakai **event delegation** pada wadah grid dan wadah filter (`data-aksi="..."`), sehingga tidak perlu memasang listener per kartu.

## 6. Desain Antarmuka

### 6.1 Prinsip
1. **Mobile-first.** Pelanggan memakai HP; pencarian dan chip dapat dijangkau satu ibu jari.
2. **Status stok terlihat sekilas** pada kartu (menjawab "ready?").
3. **Harga selalu Rupiah** dan menonjol setelah nama produk.
4. **Satu aksi utama per kartu:** tombol WhatsApp hijau.

### 6.2 Palet dan Tipografi

Panduan visual lengkap (palet, tipografi, komponen, microcopy) ada di **`ui-ux.md`**. Ringkasan token utama:

```css
:root {
  --navy-900: #0B1F3A;  --navy-700: #17335C;  --blue-600: #2F5D9B;
  --blue-400: #6F9BD1;  --blue-100: #E6EEF8;  --blue-50:  #F4F8FC;
  --surface: #FFFFFF;   --text: #14213D;      --muted: #5B6B82;  --line: #D9E2EF;
  --gold: #B08D57;      --wa: #128C4A;        --warn: #B45309;   --out: #6B7280;
  --radius: 14px;
}
```

- Tema: **biru navy elegan**; hijau `--wa` hanya untuk tombol WhatsApp.
- Font: **Cormorant Garamond** (judul, serif) + **Plus Jakarta Sans** (isi, sans) dari Google Fonts.
- Ikon: Lucide, SVG inline di `js/icons.js`.

### 6.3 Layout Halaman Katalog (mobile 360 px)

```
┌─────────────────────────────┐
│ Kinara Beauty    [Chat Admin]│  header navy (sticky)
├─────────────────────────────┤
│  HERO RINGKAS (gradasi biru)│  judul serif + 1 kalimat + [Lihat Katalog]
├─────────────────────────────┤
│ ✓ Dibalas WA · ✓ Stok live · ✓ Harga Rupiah │ strip kepercayaan
├──────────────┬──────────────┤
│ [Semua]      │ [Makeup]     │  kartu kategori bergambar
│ [Kulit]      │ [Parfum]     │  (sinkron dengan filter kategori)
├─────────────────────────────┤
│ 🔍 Cari produk, merek...    │  bar cari + filter (sticky)
│ (<100rb)(100-250rb)(>250rb) →   │
│ [✓] Hanya yang ready  Urut: ▾   │
├─────────────────────────────┤
│ 12 produk              Reset │
├──────────────┬──────────────┤
│ [Terlaris]   │ [foto]       │  Grid 2 kolom (mobile)
│ [foto]       │ Nama produk  │  3 kolom ≥ 768 px
│ Nama produk  │ ★4.2  HABIS  │  4 kolom ≥ 1024 px
│ ★4.5  Sisa 3 │ Rp 89.000    │
│ Rp 125.000   │              │
│ [Pesan WA]   │ [Tanya Restock]│
├──────────────┴──────────────┤
│ Footer ringkas              │
└─────────────────────────────┘
```

Kartu kategori memakai `thumbnail` produk pertama tiap kategori dan jumlah produknya. Label "Terlaris" dihitung dari 3 produk dengan rating tertinggi yang masih ready.

### 6.4 Komponen (fungsi di `ui.js`)

| Fungsi | Detail |
|---|---|
| `renderHero()`, `renderTrust()`, `renderKategori(list, cat)` | Hero ringkas, strip kepercayaan, kartu kategori bergambar (klik = ubah filter kategori) |
| `renderCard(p)` | Foto rasio 1:1 (`aspect-ratio: 1`); judul maks 2 baris (`-webkit-line-clamp: 2`); area kartu membuka modal (`data-aksi="buka" data-id`); produk habis: foto `opacity: .6` + label "Habis" |
| `renderStok(p)` | Hijau "Ready", kuning "Sisa {n}", abu "Habis" (teks + warna, tidak hanya warna) |
| `renderHarga(p)` | Harga akhir tebal; harga asli dicoret jika diskon ≥ 5%; badge `-{n}%` |
| `renderTombolWa(p, qty)` | `<a>` hijau ber-ikon; varian "Pesan via WhatsApp" dan "Tanya Restock via WhatsApp" (outline abu) |
| `renderFilter(params)` | Chip `<button aria-pressed>`; checkbox ber-`<label>`; `<select>` urutan |
| `renderModal(p)` | Isi `<dialog>`: galeri, info, jumlah, tombol WA |

### 6.5 State Tampilan

| State | Tampilan |
|---|---|
| **Loading** | 8 kartu skeleton (kotak abu dengan animasi `@keyframes` berdenyut, 3 garis teks, tombol); wadah `aria-busy="true"` |
| **Error** | Ikon peringatan, judul "Katalog gagal dimuat", teks "Periksa internet Anda lalu coba lagi", tombol utama **Coba Lagi**, tautan kecil "Hubungi admin via WhatsApp" |
| **Kosong** | Ikon pencarian, "Produk "{q}" tidak ditemukan", saran "Coba kata lain atau hapus filter", tombol **Reset Filter** dan **Tanya Admin via WhatsApp** |
| **Gambar gagal** | `onerror` mengganti `src` dengan placeholder SVG (data URI) |

### 6.6 Modal Detail (`<dialog>`)

- Dibuka dengan `dialog.showModal()`, ditutup dengan tombol ✕, tombol Esc, atau klik latar.
- Foto utama + thumbnail kecil di bawah (klik mengganti foto utama).
- Nama, merek, kategori, rating, label stok, harga.
- Deskripsi, tag, info pengiriman, garansi, retur (hanya yang ada).
- Pilihan jumlah (− 1 +), awal = `minOrder`, batas 10. Disembunyikan jika produk habis.
- Tombol WhatsApp lebar penuh di bagian bawah modal. Pada mobile modal tampil hampir layar penuh.
- URL diperbarui dengan `?produk={id}` saat dibuka dan dihapus saat ditutup.

### 6.7 Aksesibilitas
- Chip memakai `<button aria-pressed>`; toggle memakai `<input type="checkbox">` dengan `<label>`.
- Tombol WA punya `aria-label="Pesan {title} via WhatsApp"`.
- Fokus terlihat: `:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; }`.
- Penghitung hasil memakai `aria-live="polite"`.
- Hormati `prefers-reduced-motion` (matikan animasi skeleton).

## 7. Penanganan Kesalahan

| Situasi | Perilaku |
|---|---|
| Jaringan putus / HTTP ≥ 400 | `status = 'error'`, tombol Coba Lagi |
| Salah satu kategori gagal | Seluruh daftar `error` (agar katalog tidak tampak tidak lengkap) |
| Field API hilang | `normalize` memberi nilai default |
| `?produk=` tidak ditemukan | Abaikan, tampilkan katalog biasa |
| Nomor WA belum diganti | `console.warn` saat startup |
| Request > 10 detik | Dibatalkan oleh `AbortController`, tampil error |

## 8. Strategi Pengujian

| Level | Cakupan |
|---|---|
| Fungsi murni (`js/tests.html`) | `hargaAkhir`, `formatIdr`, `applyFilters` (kombinasi AND, urutan), `buildWaLink` (encode, templat ready vs habis), `normalize` |
| Manual | Android Chrome + iOS Safari 360-414 px; tombol WA di HP dan desktop; throttling "Slow 3G"; mode offline (DevTools) |

Contoh `tests.html`: halaman yang mengimpor modul, menjalankan beberapa `assert(kondisi, 'nama tes')`, dan menulis ✅/❌ ke halaman.

## 9. Deployment

Situs statis. Unggah folder ke GitHub Pages, Netlify (drag & drop), Vercel, atau Cloudflare Pages. Tidak ada langkah build.
