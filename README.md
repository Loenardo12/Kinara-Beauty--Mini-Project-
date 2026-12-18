# Katalog Produk "Kinara Beauty"

Katalog produk kecantikan (makeup, perawatan kulit, dan parfum) berbasis **HTML, CSS, dan JavaScript biasa (ES Modules)** tanpa framework dan tanpa build tool. Dirancang mobile-first untuk pelanggan yang berbelanja lewat HP dan memesan langsung melalui WhatsApp.

## Fitur Utama

- **Data produk langsung dari API** (DummyJSON: kategori `beauty`, `skin-care`, dan `fragrances`) dengan timeout 10 detik dan normalisasi data terpusat di `js/api.js`.
- **Tiga state tampilan lengkap:** skeleton loading (8 kartu), state error dengan tombol **Coba Lagi**, dan state hasil kosong dengan **Reset Filter** serta **Tanya Admin via WhatsApp**.
- **Pencarian, filter, dan pengurutan bersamaan (AND):** pencarian teks (debounce 300 ms) pada judul, merek, tag, dan kategori; chip kategori; chip rentang harga Rupiah; toggle **Hanya yang ready**; serta pengurutan (Rekomendasi, Termurah, Termahal, Rating tertinggi).
- **Link dapat dibagikan:** state filter (`?q=&cat=&harga=&ready=&urut=`) dan modal produk (`?produk={id}`) tersimpan otomatis di URL.
- **Modal detail produk (`<dialog>`):** galeri foto + thumbnail, deskripsi, tag, info pengiriman/garansi/retur, dan pemilih jumlah (mulai `minOrder`, maks 10).
- **Penanganan stok habis (BR-01 s.d. BR-03):** produk habis tetap tampil dengan foto diredam, label **Habis**, ditaruh di urutan paling akhir, tanpa pemilih jumlah, dan tombolnya berubah menjadi **Tanya Restock via WhatsApp**. Produk stok menipis menampilkan label **Sisa {n}**.

## Struktur Folder

```text
kinara-beauty/
├── index.html          # Kerangka halaman utama
├── README.md           # Dokumentasi proyek
├── css/
│   └── style.css       # Gaya mobile-first, variabel warna, grid responsif, modal
└── js/
    ├── config.js       # Nomor WA, kurs USD→IDR, nama toko, URL API
    ├── api.js          # Fetch DummyJSON (Promise.all + timeout) & normalisasi data
    ├── price.js        # Perhitungan harga akhir Rupiah & format IDR
    ├── filter.js       # Filter kombinasi AND & pengurutan produk
    ├── whatsapp.js     # Pembuat tautan wa.me (templat pesan, restock, cari)
    ├── url.js          # Baca & tulis parameter filter/produk ke URL
    ├── ui.js           # Fungsi render HTML + esc() untuk keamanan XSS
    ├── app.js          # State aplikasi, event delegation, alur utama & modal
    └── tests.html      # Pengujian fungsi murni di browser
```

## Cara Menjalankan Secara Lokal

> **Penting:** Aplikasi memakai ES Modules (`<script type="module">`), sehingga **tidak bisa** dibuka langsung lewat `file://` (klik ganda `index.html`). Jalankan menggunakan server HTTP lokal.

### Opsi 1 — VS Code Live Server
1. Buka folder `kinara-beauty/` di VS Code.
2. Pasang ekstensi **Live Server** (Ritwick Dey) bila belum terpasang.
3. Klik kanan `index.html` → pilih **Open with Live Server**.

### Opsi 2 — `npx serve` (Node.js)
Jalankan dari dalam folder `kinara-beauty/`:
```bash
npx serve .
```
Lalu buka alamat lokal yang ditampilkan di terminal (biasanya `http://localhost:3000`).

### Menjalankan Pengujian Otomatis
Saat server lokal aktif, buka alamat `/js/tests.html` di browser (misalnya `http://localhost:3000/js/tests.html`). Semua kasus uji akan tampil dengan tanda ✅.

## Konfigurasi (`js/config.js`)

Ubah pengaturan toko di satu tempat pada file `js/config.js`:

```js
export const CONFIG = {
  waNumber: '6281234567890',      // Ganti dengan nomor WhatsApp admin (format 628..., tanpa + dan 0 di depan)
  usdToIdr: 16000,                // Kurs konversi USD → Rupiah
  storeName: 'Kinara Beauty',     // Nama toko
  apiBase: 'https://dummyjson.com',
};
```

> **Catatan sebelum rilis:** Ganti `waNumber` placeholder (`6281234567890`) dengan nomor WhatsApp toko asli. Selama masih memakai nomor placeholder, konsol browser akan menampilkan peringatan pengingat saat halaman dimuat.

## Cara Mengganti Sumber Data

Format data DummyJSON **hanya dikenal di `js/api.js`** (`NFR-06`). Modul lain (`filter.js`, `ui.js`, `whatsapp.js`, `app.js`) hanya membaca objek produk internal hasil normalisasi.

Untuk berpindah ke API toko asli, CMS, atau JSON dari Google Sheets:
1. Buka `js/api.js`.
2. Ubah fungsi `fetchCatalog()` agar mengambil data dari endpoint baru Anda.
3. Sesuaikan fungsi `normalize(p)` agar tetap mengembalikan struktur field berikut:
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
     priceIdr,            // harga akhir Rupiah (sudah dalam IDR, tidak perlu kurs jika API sudah Rupiah)
     originalPriceIdr,    // harga sebelum diskon dalam Rupiah
     discountPercent,
     shippingInfo, warrantyInfo, returnPolicy,
   }
   ```
4. Jika sumber data baru sudah memakai harga Rupiah, isi `priceIdr` dan `originalPriceIdr` langsung tanpa mengalikan `CONFIG.usdToIdr`.

## Cara Deploy

Karena seluruh aplikasi berupa file statis tanpa langkah build, Anda cukup mengunggah isi folder `kinara-beauty/`:

- **Netlify (paling cepat):** buka [app.netlify.com/drop](https://app.netlify.com/drop), lalu seret (*drag & drop*) folder `kinara-beauty/` ke halaman tersebut.
- **GitHub Pages:** push folder `kinara-beauty/` ke repositori GitHub, buka **Settings → Pages**, lalu pilih branch dan folder sumbernya.
- **Vercel:** jalankan `npx vercel` dari dalam folder `kinara-beauty/` atau impor repositori tanpa perintah build.
- **Cloudflare Pages:** unggah folder `kinara-beauty/` melalui **Workers & Pages → Create → Pages → Direct Upload**.
