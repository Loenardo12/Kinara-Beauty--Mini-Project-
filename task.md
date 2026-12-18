# Task: Katalog Produk "Kinara Beauty"

Stack: **HTML + CSS + JavaScript biasa**. Centang `[x]` saat selesai. Estimasi untuk 1 developer: ±3 hari kerja.

Referensi: `prd.md`, `requirements.md` (FR/BR/NFR), `design.md`, `ui-ux.md` (panduan visual).

---

## Fase 0: Persiapan (0,25 hari)

- [x] **T0.1** Buat folder proyek `kinara-beauty/` dengan struktur `index.html`, `css/style.css`, `js/`
- [x] **T0.2** `index.html`: kerangka halaman (`lang="id"`, meta viewport, header, kolom cari, wadah filter, wadah grid, `<dialog>`, `<script type="module" src="js/app.js">`)
- [x] **T0.3** `js/config.js`: `waNumber`, `usdToIdr`, `storeName`, `apiBase` → *FR-33*
- [x] **T0.4** `css/style.css`: CSS variables (warna, radius), reset sederhana, font sistem
- [x] **T0.5** Siapkan server lokal (Live Server atau `npx serve`) dan pastikan modul ES terbaca

**Selesai bila:** halaman kosong ber-tema terbuka lewat server lokal tanpa error di konsol.

## Fase 1: Data dan Logika Inti (0,75 hari)

- [x] **T1.1** `js/price.js`: `hargaAkhir`, `formatIdr` → *BR-04*
- [x] **T1.2** `js/api.js`: `fetchCatalog()` (3 kategori paralel, `limit=0`, timeout 10 dtk) dan `normalize()` → *FR-01, FR-02, FR-03, NFR-06*
- [x] **T1.3** `js/filter.js`: `applyFilters`, `sortProducts` → *FR-20 s.d. FR-26, BR-01, BR-05*
- [x] **T1.4** `js/whatsapp.js`: `buildWaLink` (templat ready dan habis), `buildWaLinkCari` → *FR-31, FR-32, FR-34, BR-02*
- [x] **T1.5** `js/url.js`: `readParams`, `writeParams` → *FR-27*
- [x] **T1.6** `js/tests.html`: uji fungsi murni T1.1-T1.4

**Uji penting:**
- [x] `hargaAkhir(9.99, 10, 16000)` dibulatkan ke kelipatan Rp1.000
- [x] Pencarian "mascara" cocok dengan tag, bukan hanya judul
- [x] Pesan WA memuat nama produk; karakter `&`, `#`, `*`, baris baru ter-encode benar
- [x] Produk habis menghasilkan templat restock
- [x] Urutan default menaruh produk habis di akhir

**Selesai bila:** semua tes di `tests.html` menampilkan ✅, dan `fetchCatalog()` dari konsol mengembalikan ±20 produk.

## Fase 1B: Fondasi Visual (0,5 hari)

Lampirkan dua gambar referensi tampilan saat mengerjakan fase ini. Ambil **gaya dan susunan**, bukan foto, logo, atau teks. Warna harus **biru navy elegan**.

- [x] **T1B.1** Masukkan Google Fonts (Cormorant Garamond + Plus Jakarta Sans) ke `index.html` → *FR-46*
- [x] **T1B.2** Tulis design tokens di `css/style.css` (`ui-ux.md` bagian 2) → *FR-45*
- [x] **T1B.3** Siapkan `js/icons.js` (ikon Lucide inline: search, x, message-circle, star, package, truck, shield-check, rotate-ccw, wifi-off, search-x)
- [x] **T1B.4** Komponen dasar CSS: `.btn-wa`, `.btn-restock`, `.btn-primary`, `.btn-ghost`, chip, label, `:focus-visible`
- [x] **T1B.5** Header navy sticky + hero ringkas + strip kepercayaan → *FR-40, FR-43*
- [x] **T1B.6** Footer ringkas → *FR-48*
- [x] **T1B.7** Aturan `prefers-reduced-motion` → *FR-47*

**Selesai bila:** halaman statis (tanpa data) sudah terlihat elegan di 360 px dan 1280 px, dan hanya memakai warna dari token.

## Fase 2: Antarmuka Katalog (1 hari)

- [x] **T2.1** `js/ui.js`: `esc()`, `renderStok`, `renderHarga`, `renderTombolWa` → *BR-03, BR-04, NFR-07*
- [x] **T2.2** `renderCard` + grid CSS responsif 2/3/4 kolom; gambar `loading="lazy"`, `aspect-ratio` tetap → *NFR-01, NFR-02*
- [x] **T2.3** Skeleton loading 8 kartu + `aria-busy` → *FR-10*
- [x] **T2.4** State error dengan tombol **Coba Lagi** → *FR-11*
- [x] **T2.5** State kosong dengan **Reset Filter** + **Tanya Admin via WhatsApp** → *FR-12*
- [x] **T2.6** Kolom cari + debounce 300 ms → *FR-20, FR-21*
- [x] **T2.7** Filter: chip kategori, chip harga, checkbox "Hanya yang ready", `<select>` urutan, tombol Reset → *FR-22 s.d. FR-25, FR-28*
- [x] **T2.8** `js/app.js`: objek `state`, `render()`, event delegation, sinkron URL → *FR-26, FR-27*
- [x] **T2.9** Penghitung hasil dengan `aria-live` → *FR-13*
- [x] **T2.10** Gambar gagal → placeholder (`onerror`) → *FR-14*
- [x] **T2.11** Kartu kategori bergambar yang sinkron dengan filter → *FR-41*
- [x] **T2.12** Label "Terlaris" untuk 3 produk rating tertinggi yang ready → *FR-42*
- [x] **T2.13** Bar cari + filter sticky → *FR-44*
- [x] **T2.14** Skeleton shimmer, state error, dan state kosong bergaya sesuai `ui-ux.md` bagian 6

**Selesai bila:** semua kombinasi filter bekerja; ketiga state (loading/error/kosong) bisa dipicu dan terlihat benar.

> Cara memicu state: **error** → DevTools › Network › Offline, lalu muat ulang; **loading** → throttling Slow 3G; **kosong** → ketik kata acak ("zzzz").

## Fase 3: Modal Detail (0,5 hari)

- [x] **T3.1** `<dialog>` modal: galeri (foto utama + thumbnail), info, deskripsi, tag, pengiriman/garansi/retur
- [x] **T3.2** Pilihan jumlah (awal = `minOrder`, maks 10; disembunyikan jika habis) → *FR-35*
- [x] **T3.3** Tombol tutup (✕, Esc, klik latar); URL ikut berubah `?produk={id}`
- [x] **T3.4** Buka halaman dengan `?produk={id}` langsung membuka modal; id tidak valid diabaikan
- [x] **T3.5** Tombol WhatsApp di modal memakai jumlah terpilih → *FR-30, FR-32*

## Fase 4: Keputusan Bisnis: Stok Habis (0,25 hari)

- [x] **T4.1** Produk habis tampil, foto diredam, label "Habis" → *BR-02*
- [x] **T4.2** Urutan default menaruh produk habis di akhir → *BR-01*
- [x] **T4.3** Tombol berubah menjadi "Tanya Restock via WhatsApp" pada kartu dan modal
- [x] **T4.4** Label "Sisa n" untuk `Low Stock` → *BR-03*
- [x] **T4.5** Tambahkan tes di `tests.html`: produk habis menghasilkan templat restock

## Fase 5: Kualitas dan Rilis (0,5 hari)

- [x] **T5.1** Audit aksesibilitas: kontras, label, fokus keyboard, `alt` gambar → *NFR-03*
- [ ] **T5.2** Uji di HP nyata (Android Chrome, iOS Safari); tombol WA membuka aplikasi
- [ ] **T5.3** Uji jaringan: Slow 3G dan offline (error muncul, Coba Lagi berfungsi)
- [x] **T5.4** Periksa konsol: tidak ada error atau peringatan
- [ ] **T5.4b** Jalankan "Daftar Periksa Visual" di `ui-ux.md` bagian 11 (uji di 360, 390, 768, 1280 px)
- [ ] **T5.5** Ganti nomor WhatsApp placeholder di `js/config.js` dengan nomor toko asli
- [ ] **T5.6** Deploy (GitHub Pages / Netlify / Vercel / Cloudflare Pages)
- [x] **T5.7** Tulis `README.md`: cara menjalankan, isi `config.js`, cara mengganti sumber data
- [ ] **T5.8** Demo ke klien dan siapkan panduan: "bagikan link katalog ke pelanggan di WhatsApp"

---

## Daftar Periksa Penerimaan Akhir

| # | Kriteria | ✔ |
|---|---|---|
| 1 | Data tampil dari DummyJSON, bukan hardcode | [x] |
| 2 | Loading, error, dan hasil kosong masing-masing punya tampilan | [x] |
| 3 | Cari + kategori + harga Rupiah + ready + urutan bekerja bersamaan | [x] |
| 4 | Tombol WA membawa nama produk, SKU, jumlah, harga, dan link | [x] |
| 5 | Produk habis: tampil, berlabel, di akhir, tombol "Tanya Restock" | [x] |
| 6 | Semua harga dalam Rupiah, format `Rp 125.000` | [x] |
| 7 | Nyaman di layar 360 px | [x] |
| 8 | Link hasil filter dan link produk bisa dibagikan dan menampilkan hal yang sama | [x] |
| 9 | Teks dari API di-escape sebelum masuk HTML | [x] |
| 10 | Tema biru navy konsisten; hijau hanya di tombol WhatsApp | [x] |
| 11 | Hero ringkas, kartu kategori sinkron dengan filter | [x] |

## Urutan Ketergantungan

```
Fase 0 → Fase 1 → Fase 1B → Fase 2 → Fase 3
                               └──→ Fase 4 → Fase 5
```

## Ide Lanjutan (setelah MVP)

- Pelacakan klik tombol WhatsApp per produk (untuk melihat produk paling diminati dan sering ditanyakan restock).
- Tombol "Bagikan produk" langsung ke WhatsApp.
- Ganti DummyJSON dengan Google Sheets / API toko asli agar admin dapat mengubah stok dan harga sendiri.
