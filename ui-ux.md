# UI/UX Guide: Katalog "Kinara Beauty"

Panduan visual dan pengalaman pengguna. Melengkapi `design.md`. Stack tetap **HTML + CSS + JavaScript biasa**.

---

## 1. Arah Visual

**Kata kunci:** elegan, bersih, tenang, tepercaya. Nuansa **biru navy dan biru es** dengan banyak ruang putih. Aksen emas tipis hanya untuk detail kecil.

### 1.1 Apa yang diambil dari dua referensi

| Referensi | Yang diambil | Yang **tidak** diambil |
|---|---|---|
| **Gambar 1 (BeautyGlow, serba pink)** | Urutan halaman: hero → belanja per kategori → produk terlaris. Kartu kategori bergambar. Strip kepercayaan (gratis ongkir, pembayaran aman, dst). Kartu produk dengan latar warna lembut. Tombol berbentuk pil. | Warna pink, banner promosi besar, toko multi-halaman, newsletter, footer panjang (di luar lingkup) |
| **Gambar 2 (True Botanicals, cokelat gelap)** | Kesan mewah lewat **judul serif**, jarak lega, banyak ruang kosong. Label kecil "Bestseller" di sudut kartu. Tombol lebar penuh di bawah kartu. Pilihan "belanja berdasarkan kebutuhan". Foto produk bersih di latar polos. | Warna cokelat, video testimoni, logo sertifikasi, foto model berukuran besar |

> **Catatan hak cipta:** ambil **gaya dan susunannya**, bukan foto, logo, nama, atau teks dari referensi. Foto produk memakai gambar dari API DummyJSON. Hero memakai gradasi CSS, bukan foto.

### 1.2 Penerjemahan ke kebutuhan proyek

| Elemen referensi | Versi untuk katalog ini |
|---|---|
| Hero besar | **Hero ringkas** (tinggi ±180 px di HP): judul, 1 kalimat, tombol "Lihat Katalog". Tidak boleh mendorong produk terlalu jauh ke bawah. |
| Belanja per kategori | **Kartu kategori** (4 buah: Semua, Makeup, Perawatan Kulit, Parfum) memakai foto produk pertama dari kategori itu. Sekaligus berfungsi sebagai filter kategori. |
| Belanja per kebutuhan | **Chip tag cepat** (misalnya: mascara, serum, moisturizer, parfum) yang diambil dari `tags` API. Opsional (C). |
| Produk terlaris | Label **"Terlaris"** pada 3 produk dengan rating tertinggi yang masih ready. Dihitung dari data, bukan hardcode. |
| Strip kepercayaan | Strip 3 poin: "Dibalas admin via WhatsApp", "Stok terlihat langsung", "Harga jelas dalam Rupiah". |
| Add to bag | Tombol **Pesan via WhatsApp** (tombol hijau WhatsApp tetap dipakai agar dikenali). |

---

## 2. Design Tokens (CSS)

Taruh di bagian atas `css/style.css`.

```css
:root {
  /* Biru: elegan */
  --navy-900: #0B1F3A;   /* header, hero, judul */
  --navy-700: #17335C;   /* tombol sekunder, chip aktif */
  --blue-600: #2F5D9B;   /* tautan, aksen */
  --blue-400: #6F9BD1;   /* ikon, garis aksen */
  --blue-100: #E6EEF8;   /* latar chip, latar foto produk */
  --blue-50:  #F4F8FC;   /* latar halaman */

  /* Netral */
  --surface: #FFFFFF;
  --text:    #14213D;
  --muted:   #5B6B82;
  --line:    #D9E2EF;

  /* Aksen dan status */
  --gold:  #B08D57;      /* detail kecil: label Terlaris */
  --wa:    #128C4A;      /* HANYA untuk tombol WhatsApp */
  --wa-dark: #0E6F3B;    /* hover tombol WA */
  --warn:  #B45309;      /* "Sisa n" */
  --out:   #6B7280;      /* "Habis" */
  --danger:#B42318;      /* pesan error */

  /* Bentuk dan bayangan */
  --radius-sm: 8px;
  --radius:    14px;
  --radius-pill: 999px;
  --shadow-sm: 0 1px 2px rgba(11,31,58,.06);
  --shadow:    0 6px 20px rgba(11,31,58,.10);

  /* Jarak (skala 4 px) */
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px;
  --s5: 24px; --s6: 32px; --s7: 48px;
}
```

**Aturan pemakaian warna**

| Warna | Dipakai untuk | Jangan dipakai untuk |
|---|---|---|
| Navy | Header, hero, judul, tombol sekunder, chip aktif | Latar blok teks panjang |
| Biru es (`--blue-100/50`) | Latar halaman, latar foto produk, chip tidak aktif | Teks |
| Hijau `--wa` | **Hanya** tombol WhatsApp | Elemen lain, supaya tombol pesan selalu menonjol |
| Emas | Label "Terlaris", garis tipis di bawah judul | Tombol, teks panjang |
| Oranye/abu | Status stok | Dekorasi |

**Kontras (cek dengan WebAIM Contrast Checker):** teks putih di navy dan di `--wa` memenuhi ≥ 4,5:1. Teks `--muted` di latar putih juga lolos. Warna status selalu disertai teks (bukan warna saja).

---

## 3. Tipografi

Gaya **serif untuk judul** (kesan mewah seperti referensi 2) dan **sans untuk isi** (mudah dibaca di HP).

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
```

```css
:root {
  --font-serif: "Cormorant Garamond", Georgia, "Times New Roman", serif;
  --font-sans:  "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
body { font-family: var(--font-sans); font-size: 16px; line-height: 1.5; color: var(--text); }
h1, h2, .brand { font-family: var(--font-serif); letter-spacing: .01em; }
```

| Elemen | Font | Ukuran (HP / desktop) | Berat |
|---|---|---|---|
| Nama toko (logo teks) | Serif | 24 / 28 px | 700 |
| Judul hero (h1) | Serif | 32 / 48 px | 600 |
| Judul bagian (h2) | Serif | 24 / 32 px | 600 |
| Nama produk di kartu | Sans | 15 / 16 px | 600 |
| Harga | Sans | 17 / 18 px | 700 |
| Harga coret, keterangan | Sans | 13 px | 400 |
| Tombol, chip | Sans | 14 px | 600 |

Judul produk **tetap sans** agar mudah dibaca. Serif hanya untuk judul bagian dan nama toko. Ukuran font input minimal 16 px agar iOS tidak memperbesar layar saat diketik.

---

## 4. Layout per Bagian

### 4.1 Urutan halaman

```
1. Header (sticky)         nama toko + tombol WhatsApp
2. Hero ringkas            judul + 1 kalimat + tombol "Lihat Katalog"
3. Strip kepercayaan       3 poin singkat
4. Kartu kategori          4 kartu bergambar (juga berfungsi sebagai filter)
5. Bar cari + filter       sticky saat scroll
6. Penghitung + Reset
7. Grid produk
8. Footer ringkas          nama toko, tombol WhatsApp, "Data contoh dari DummyJSON"
```

### 4.2 Header
- Latar `--navy-900`, teks putih. Tinggi 56 px. Logo teks serif di kiri, tombol "Chat Admin" (hijau, ikon WhatsApp) di kanan.
- Sticky (`position: sticky; top: 0`).

### 4.3 Hero ringkas
- Latar gradasi: `linear-gradient(135deg, var(--navy-900), var(--navy-700) 60%, var(--blue-600))`. Boleh ditambah lingkaran blur samar sebagai hiasan (CSS `radial-gradient`), **tanpa foto**.
- Isi: label kecil emas ("Katalog Kecantikan"), h1 serif putih ("Rawat diri, tanpa ribet bertanya"), satu kalimat pendukung (warna `--blue-100`), tombol pil putih "Lihat Katalog" (menggulir ke grid).
- Padding 32 px atas-bawah di HP. Tinggi total sebaiknya tidak lebih dari 260 px.

### 4.4 Strip kepercayaan
- 3 item horizontal (di HP boleh scroll horizontal atau tumpuk 1 kolom), masing-masing ikon Lucide + teks 13 px.
- Latar putih, garis tipis `--line` di atas dan bawah.

### 4.5 Kartu kategori
- 4 kartu: **Semua**, **Makeup**, **Perawatan Kulit**, **Parfum**. Di HP: 2×2 atau baris yang bisa digeser. Di desktop: 4 kolom.
- Isi kartu: foto produk pertama kategori (`object-fit: contain`) di atas latar `--blue-100`, nama kategori, jumlah produk ("10 produk").
- Kartu aktif: border `--navy-700` 2 px dan latar `--blue-100` lebih gelap sedikit.
- Klik = mengisi filter kategori (sama dengan chip kategori; keduanya sinkron).

### 4.6 Bar cari dan filter
- Kolom cari berbentuk pil: tinggi 48 px, ikon kaca pembesar di kiri, tombol hapus (✕) muncul saat ada teks.
- Di bawahnya chip filter (satu baris yang bisa digeser horizontal): harga (3 chip), toggle "Hanya yang ready", `<select>` urutan.
- Chip tidak aktif: latar putih, border `--line`. Aktif: latar `--navy-700`, teks putih.
- Bar ini `sticky` di bawah header agar filter selalu terjangkau.
- Chip kategori tidak diulang di sini jika kartu kategori sudah terlihat. Jika hero dan kartu kategori sudah tergulir lewat, tampilkan chip kategori ringkas di bar (opsional, C).

### 4.7 Grid produk
- HP: 2 kolom, gap 12 px. Tablet: 3 kolom. Desktop: 4 kolom, gap 20 px.
- Maksimal lebar konten 1200 px, di tengah, padding samping 16 px (HP) / 24 px (desktop).

### 4.8 Footer
- Latar `--navy-900`, teks `--blue-100`. Satu baris nama toko, tombol WhatsApp, dan catatan kecil "Data contoh dari DummyJSON".

---

## 5. Spesifikasi Komponen

### 5.1 Kartu produk

```
┌────────────────────────┐
│ [Terlaris]     [-15%]  │  label di sudut (emas) dan badge diskon
│                        │
│     (foto produk)      │  rasio 1:1, latar --blue-100, object-fit: contain
│                        │
├────────────────────────┤
│ Perawatan Kulit        │  kategori, 12 px, --muted, huruf kapital kecil
│ Essence Mascara Lash.. │  nama, maks 2 baris, 600
│ ★ 4,5   · Sisa 3       │  rating + status stok
│ Rp 125.000             │  harga, 700
│ Rp 150.000 (dicoret)   │  jika diskon ≥ 5%
│ [ Pesan via WhatsApp ] │  tombol lebar penuh, hijau
└────────────────────────┘
```

| Properti | Nilai |
|---|---|
| Latar / border | `--surface`, border 1 px `--line` |
| Radius | `--radius` (14 px) |
| Padding isi | 12 px (HP) / 16 px (desktop) |
| Hover (desktop) | `translateY(-4px)` + `--shadow`, transisi 200 ms |
| Foto | Latar `--blue-100`, padding 12 px agar produk tidak menempel tepi |
| Tombol | Tinggi 44 px, radius `--radius-pill`, teks putih 600 |
| Produk habis | Foto `opacity: .55`, label "Habis" abu, tombol outline abu: "Tanya Restock via WhatsApp" |
| Label "Terlaris" | Latar putih, teks emas gelap, border emas tipis; maksimal 3 produk (rating tertinggi yang ready) |

### 5.2 Tombol

| Varian | Tampilan | Dipakai untuk |
|---|---|---|
| `.btn-wa` | Hijau `--wa`, teks putih, ikon WhatsApp | Pesan |
| `.btn-restock` | Latar putih, border dan teks `--out` | Tanya restock |
| `.btn-primary` | Navy `--navy-700`, teks putih | Coba Lagi, Reset Filter, Lihat Katalog |
| `.btn-ghost` | Transparan, teks navy, garis bawah saat hover | Tautan sekunder |

Semua tombol: tinggi minimal 44 px, `cursor: pointer`, `:focus-visible` dengan outline 3 px `--blue-600` offset 2 px, `:active` mengecil sedikit (`scale(.98)`).

### 5.3 Modal detail
- HP: hampir layar penuh (`width: 100%; max-height: 92vh`), muncul dari bawah (animasi `translateY`). Desktop: lebar 880 px, dua kolom (foto kiri, info kanan).
- Foto utama latar `--blue-100`, thumbnail 56 px di bawahnya, thumbnail aktif ber-border navy.
- Judul serif (h2), harga besar, status stok, deskripsi, tag sebagai chip kecil, info pengiriman/garansi/retur dalam daftar berikon.
- Tombol WhatsApp **menempel di bawah modal** (sticky) pada HP.
- Latar belakang gelap: `dialog::backdrop { background: rgba(11,31,58,.55); backdrop-filter: blur(2px); }`.

### 5.4 Ikon (Lucide, SVG inline)

| Kebutuhan | Nama ikon Lucide |
|---|---|
| Cari | `search` |
| Hapus teks | `x` |
| WhatsApp / chat | `message-circle` (atau SVG logo WhatsApp resmi) |
| Rating | `star` |
| Stok / pengiriman | `package`, `truck` |
| Garansi | `shield-check` |
| Retur | `rotate-ccw` |
| Error | `wifi-off` atau `alert-triangle` |
| Kosong | `search-x` |
| Tutup modal | `x` |

Salin SVG dari https://lucide.dev dan simpan di `js/icons.js` sebagai objek string agar mudah dipakai ulang.

---

## 6. State dan Mikro-Interaksi

| State | Desain |
|---|---|
| **Loading** | 8 kartu skeleton; blok abu-biru `--blue-100` dengan animasi *shimmer* (gradasi bergerak, 1,4 detik). Bentuknya sama dengan kartu asli supaya tidak melompat. |
| **Error** | Kartu di tengah: ikon `wifi-off` biru, judul serif "Katalog gagal dimuat", teks "Periksa internet Anda lalu coba lagi", tombol **Coba Lagi** (navy), tautan "Hubungi admin via WhatsApp". |
| **Kosong** | Ikon `search-x`, judul "Produk "{q}" tidak ditemukan", saran "Coba kata lain atau hapus filter", tombol **Reset Filter** (navy) dan **Tanya Admin via WhatsApp** (hijau). |
| **Gambar gagal** | Kotak `--blue-100` dengan ikon gambar abu. |
| **Hover/fokus** | Kartu naik 4 px; chip berubah latar; fokus keyboard selalu terlihat. |
| **Perubahan filter** | Grid memudar singkat (opacity 0,6 → 1, 150 ms) agar pengguna sadar hasil berubah. |
| **Gulir ke atas** | Tombol bulat kecil "↑" muncul setelah scroll 600 px (opsional, C). |

**Gerak:** semua animasi ≤ 250 ms, easing `ease-out`. Tambahkan:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

---

## 7. Teks Antarmuka (microcopy)

Nada: ramah, singkat, sopan, seperti admin toko yang baik.

| Tempat | Teks |
|---|---|
| Placeholder cari | "Cari produk, merek, atau jenis kulit…" |
| Tombol pesan | "Pesan via WhatsApp" |
| Tombol produk habis | "Tanya Restock via WhatsApp" |
| Label stok | "Ready" · "Sisa 3" · "Habis" |
| Penghitung | "12 produk" / "1 produk" |
| Toggle | "Hanya yang ready" |
| Urutan | "Rekomendasi", "Harga terendah", "Harga tertinggi", "Rating tertinggi" |
| Hero judul | "Rawat diri, tanpa ribet bertanya" |
| Hero kalimat | "Lihat semua produk, harga, dan stok di satu tempat. Pesan langsung lewat WhatsApp." |
| Loading (aksesibel, tersembunyi) | "Memuat produk…" |

---

## 8. Responsif

| Lebar | Perilaku |
|---|---|
| < 480 px | Grid 2 kolom; kartu kategori 2×2; modal layar penuh; tombol WA di modal sticky |
| 480-767 px | Sama seperti di atas dengan gap lebih lega |
| 768-1023 px | Grid 3 kolom; kartu kategori 4 kolom; modal 2 kolom |
| ≥ 1024 px | Grid 4 kolom; konten maks. 1200 px; efek hover aktif |

Uji minimal di **360 px**, **390 px**, **768 px**, dan **1280 px**.

---

## 9. Aksesibilitas Visual (ringkas)

- Teks isi ≥ 16 px, target sentuh ≥ 44 px.
- Kontras teks ≥ 4,5:1, status tidak hanya dengan warna.
- Fokus keyboard terlihat di semua elemen interaktif.
- Gambar produk ber-`alt` berisi nama produk; ikon dekoratif `aria-hidden="true"`.
- Tidak ada teks di atas gambar tanpa latar yang cukup gelap.

---

## 10. Hal yang Dihindari

| Jangan | Karena |
|---|---|
| Menyalin foto, logo, atau teks dari gambar referensi | Hak cipta dan ketidakaslian |
| Memakai hijau selain untuk tombol WhatsApp | Tombol pesan harus paling menonjol |
| Hero setinggi layar | Produk, bukan banner, adalah inti halaman |
| Lebih dari 2 jenis font | Terlihat ramai |
| Animasi besar atau berulang | Mengganggu dan menguras baterai HP |
| Menyembunyikan produk habis | Melanggar keputusan bisnis BR-02 |
| Bayangan tebal dan warna jenuh | Merusak kesan elegan |

---

## 11. Daftar Periksa Visual Sebelum Rilis

- [ ] Palet hanya memakai token di bagian 2
- [ ] Judul bagian memakai serif, isi memakai sans
- [ ] Hijau hanya muncul di tombol WhatsApp
- [ ] Hero tidak lebih tinggi dari ±260 px di HP
- [ ] Kartu kategori sinkron dengan filter kategori
- [ ] Label "Terlaris" muncul maksimal 3 produk dan berasal dari data
- [ ] Skeleton, error, dan kosong terlihat konsisten dengan gaya halaman
- [ ] Diuji di 360, 390, 768, dan 1280 px
- [ ] Animasi mati saat `prefers-reduced-motion`
- [ ] Kontras diperiksa dengan WebAIM Contrast Checker

---

## 12. Prompt untuk Antigravity (tampilan)

Lampirkan kedua screenshot referensi, lalu kirim:

```
Baca docs/ui-ux.md dan docs/design.md.

Terapkan tampilan sesuai ui-ux.md, dengan acuan dua gambar terlampir.
Ambil gaya dan susunannya saja. Jangan menyalin foto, logo, atau teks dari gambar.
Warna harus BIRU navy elegan (bukan pink atau cokelat seperti gambar).

Kerjakan:
1. Design tokens di css/style.css (bagian 2) dan font Google Fonts (bagian 3).
2. Header, hero ringkas (gradasi CSS, tanpa foto), strip kepercayaan,
   kartu kategori yang sinkron dengan filter, bar cari dan filter yang sticky,
   grid produk, dan footer ringkas.
3. Kartu produk sesuai bagian 5.1, termasuk label "Terlaris" (3 produk
   rating tertinggi yang ready) dan tampilan produk habis.
4. Skeleton shimmer, state error, dan state kosong sesuai bagian 6.
5. Ikon Lucide inline di js/icons.js.

Tetap patuhi requirements.md dan task.md. Jangan mengubah logika di
price.js, filter.js, whatsapp.js. Setelah selesai, jalankan di browser dan
tunjukkan screenshot pada lebar 360 px dan 1280 px, lalu berhenti.
```
