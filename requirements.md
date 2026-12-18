# Requirements: Katalog Produk "Kinara Beauty"

Stack: **HTML + CSS + JavaScript biasa**. Format: ID, kebutuhan, kriteria penerimaan (AC). Prioritas: **M** = Must, **S** = Should, **C** = Could.

---

## 1. Data dari API

Dokumentasi: https://dummyjson.com/docs/products

| Endpoint | Dipakai untuk |
|---|---|
| `GET /products/category/{slug}?limit=0` | Semua produk satu kategori (`beauty`, `skin-care`, `fragrances`) |

Field yang dipakai: `id`, `title`, `description`, `category`, `price` (USD), `discountPercentage`, `rating`, `stock`, `availabilityStatus` (`In Stock` / `Low Stock` / `Out of Stock`), `tags`, `brand`, `sku`, `thumbnail`, `images`, `minimumOrderQuantity`, `shippingInformation`, `warrantyInformation`, `returnPolicy`.

| ID | Kebutuhan | AC | P |
|---|---|---|---|
| FR-01 | Ambil produk 3 kategori paralel (`Promise.all`) saat halaman dibuka lalu gabungkan | Satu daftar ±20 produk; jika satu kategori gagal, halaman masuk state error | M |
| FR-02 | Request memakai timeout 10 detik (`AbortController`) | Request lambat berakhir sebagai error | S |
| FR-03 | Data API dinormalisasi ke objek produk internal di satu tempat (`js/api.js`) | Bagian lain kode tidak membaca field mentah API | M |

## 2. State Tampilan (Loading, Error, Kosong)

| ID | Kebutuhan | AC | P |
|---|---|---|---|
| FR-10 | **Loading:** skeleton 8 kartu | Tampil selama request; tidak ada layout melompat saat data muncul | M |
| FR-11 | **Error:** pesan ramah + tombol "Coba Lagi" | Pesan: "Katalog gagal dimuat. Periksa internet Anda lalu coba lagi." Tombol memanggil ulang request tanpa reload halaman | M |
| FR-12 | **Kosong:** pesan + tombol "Reset Filter" + tombol "Tanya Admin via WhatsApp" | Pesan menyebut kata kunci. Pesan WA: "Halo Kak, saya cari *{kata kunci}* tapi tidak ketemu di katalog" | M |
| FR-13 | Tampilkan jumlah hasil ("12 produk") | Berubah mengikuti filter | S |
| FR-14 | Gambar gagal dimuat menampilkan placeholder (`onerror`) | Tidak ada ikon gambar rusak | S |

## 3. Cari dan Filter

| ID | Kebutuhan | AC | P |
|---|---|---|---|
| FR-20 | **Pencarian teks** pada `title`, `brand`, `tags`, nama kategori (tidak peka huruf besar/kecil) | Mengetik "mascara" menampilkan produk bertag/berjudul mascara | M |
| FR-21 | Pencarian ditunda 300 ms (debounce) | Tidak memfilter di setiap ketukan | S |
| FR-22 | **Filter kategori** berupa tombol chip: Semua, Makeup, Perawatan Kulit, Parfum | Satu pilihan aktif; label bahasa Indonesia | M |
| FR-23 | **Filter harga (Rupiah)** chip: "< Rp100rb", "Rp100rb-250rb", "> Rp250rb" | Memakai harga akhir setelah diskon | M |
| FR-24 | **Toggle "Hanya yang ready"** | Menyembunyikan produk habis | M |
| FR-25 | **Urutkan:** Rekomendasi (default), Termurah, Termahal, Rating tertinggi | Default mengikuti BR-01 | M |
| FR-26 | Semua filter bekerja bersamaan (AND) | Kategori + harga + ready + kata kunci dapat dipakai sekaligus | M |
| FR-27 | State filter disimpan di URL (`?q=&cat=&harga=&ready=&urut=`) lewat `URLSearchParams` + `history.replaceState` | Link dapat dibagikan dan menampilkan hasil yang sama saat dibuka | S |
| FR-28 | Tombol "Reset" menghapus semua filter | Mengembalikan daftar penuh | M |

> **Catatan teknis:** endpoint `/products/search` dan `/products/category/...` DummyJSON tidak bisa digabung, dan datanya kecil. Karena itu pencarian dan filter dilakukan di sisi klien atas data yang sudah diambil (FR-01).

## 4. Tombol Pesan WhatsApp

| ID | Kebutuhan | AC | P |
|---|---|---|---|
| FR-30 | Setiap kartu dan modal detail punya tombol **"Pesan via WhatsApp"** | Terlihat tanpa membuka detail | M |
| FR-31 | Tombol berupa tautan `https://wa.me/{NOMOR}?text={PESAN}` dengan `target="_blank"` dan `rel="noopener noreferrer"` | Di HP membuka aplikasi WhatsApp; di desktop membuka WhatsApp Web | M |
| FR-32 | Pesan berisi nama produk, merek, SKU, harga, jumlah, dan tautan produk | Sesuai templat di bawah; teks di-encode dengan `encodeURIComponent` | M |
| FR-33 | Nomor WhatsApp dibaca dari `js/config.js` (format `62812...`, tanpa `+` dan `0`) | Tidak ada nomor yang ditulis di tempat lain | M |
| FR-34 | Produk **habis** memakai templat berbeda dan label tombol "Tanya Restock via WhatsApp" | Lihat BR-02 | M |
| FR-35 | Pilihan jumlah (1-10) di modal detail; nilai awal = `minimumOrderQuantity` | Jumlah ikut masuk ke pesan | S |

**Templat pesan (ready):**

```
Halo Kak, saya mau pesan:

*{title}* ({brand})
SKU: {sku}
Jumlah: {qty}
Harga: {harga_rupiah}

Link: {url_produk}

Apakah masih ready? Terima kasih 🙏
```

**Templat pesan (habis):**

```
Halo Kak, *{title}* (SKU: {sku}) sedang habis di katalog.
Kapan restock? Tolong kabari saya ya 🙏

Link: {url_produk}
```

`{url_produk}` = URL halaman katalog dengan parameter `?produk={id}`. Saat halaman dibuka dengan parameter itu, modal detail produk langsung terbuka.

## 4A. Tampilan dan Pengalaman Pengguna

Detail visual ada di `ui-ux.md`.

| ID | Kebutuhan | AC | P |
|---|---|---|---|
| FR-40 | **Hero ringkas** (gradasi CSS, tanpa foto) dengan tombol "Lihat Katalog" yang menggulir ke daftar produk | Tinggi hero ≤ ±260 px di layar 360 px | M |
| FR-41 | **Kartu kategori bergambar** (Semua, Makeup, Perawatan Kulit, Parfum) memakai thumbnail produk dan jumlah produk | Klik kartu mengubah filter kategori; tampilan aktif sinkron dengan filter | S |
| FR-42 | **Label "Terlaris"** pada 3 produk dengan rating tertinggi yang masih ready | Dihitung dari data, bukan hardcode | S |
| FR-43 | **Strip kepercayaan** 3 poin (dibalas via WhatsApp, stok terlihat, harga Rupiah) | Terlihat di bawah hero | C |
| FR-44 | **Bar cari dan filter sticky** di bawah header | Tetap terlihat saat menggulir | S |
| FR-45 | **Tema biru navy** memakai design tokens di `css/style.css`; hijau hanya untuk tombol WhatsApp | Tidak ada warna di luar token | M |
| FR-46 | **Font:** judul serif (Cormorant Garamond), isi sans (Plus Jakarta Sans), dengan font cadangan sistem | Tampilan tetap rapi saat Google Fonts gagal dimuat | M |
| FR-47 | **Animasi** ≤ 250 ms dan mati saat `prefers-reduced-motion` | Skeleton shimmer, hover kartu, dan modal ikut mati | S |
| FR-48 | **Footer ringkas** dengan keterangan "Data contoh dari DummyJSON" | Ada di bawah grid | C |

## 5. Aturan Bisnis

| ID | Aturan |
|---|---|
| **BR-01** | Urutan default: produk ready dahulu, lalu `rating` menurun; produk habis selalu di akhir. |
| **BR-02** | **Keputusan bisnis, stok habis:** produk habis tetap tampil, berlabel "Habis" (abu-abu), berada di akhir daftar, dan tombol berubah menjadi "Tanya Restock via WhatsApp". Tidak disembunyikan, tombol tidak dinonaktifkan. Alasan lengkap di `prd.md` bagian 5. |
| BR-03 | `Low Stock` menampilkan label "Sisa {stock}" berwarna peringatan. |
| BR-04 | **Harga Rupiah:** `harga_akhir = Math.round(price × (1 − discountPercentage/100) × KURS / 1000) × 1000`. Harga sebelum diskon dicoret jika diskon ≥ 5%. Format `Rp 125.000` memakai `Intl.NumberFormat('id-ID')`. |
| BR-05 | Filter harga dan pengurutan memakai harga akhir Rupiah, bukan USD. |

## 6. Kebutuhan Non-Fungsional

| ID | Kebutuhan | Target |
|---|---|---|
| NFR-01 | **Mobile-first** | Nyaman pada lebar 360 px; target sentuh ≥ 44 px |
| NFR-02 | **Performa** | Gambar `loading="lazy"` dengan `width`/`height`; tanpa library eksternal |
| NFR-03 | **Aksesibilitas** | Kontras teks ≥ 4,5:1; semua gambar ber-`alt`; input ber-`label`; fokus keyboard terlihat; wadah daftar memakai `aria-busy` saat loading; jumlah hasil memakai `aria-live="polite"`; modal memakai `<dialog>` |
| NFR-04 | **Bahasa** | Seluruh teks antarmuka berbahasa Indonesia, nada ramah dan singkat (lihat `ui-ux.md` bagian 7) |
| NFR-05 | **Ketahanan** | Tidak crash saat API lambat/gagal/data tak lengkap |
| NFR-06 | **Mudah ganti sumber data** | Hanya `js/api.js` yang tahu format DummyJSON |
| NFR-07 | **Keamanan** | Teks dari API yang disisipkan ke HTML harus di-escape (fungsi `esc()`) atau memakai `textContent`; link eksternal memakai `rel="noopener noreferrer"` |
| NFR-08 | **Browser** | Chrome/Safari 2 versi terakhir (Android & iOS) |
| NFR-09 | **Kualitas kode** | ES Modules, tanpa variabel global; fungsi murni terpisah (harga, filter, WA) dan diuji lewat `js/tests.html` |

## 7. Konfigurasi (`js/config.js`)

```js
export const CONFIG = {
  waNumber: '6281234567890',
  usdToIdr: 16000,
  storeName: 'Kinara Beauty',
  apiBase: 'https://dummyjson.com',
};
```

## 8. Di Luar Lingkup

Keranjang, checkout/pembayaran, login, panel admin, ongkir, multi-bahasa, dan manajemen stok nyata (stok DummyJSON hanya contoh).

## 9. Matriks Penelusuran

| Masalah klien | Kebutuhan |
|---|---|
| Foto dikirim satu per satu | FR-01, FR-10, FR-30 |
| Pelanggan sulit mencari | FR-20 s.d. FR-28 |
| Pertanyaan "ready?" berulang | BR-02, BR-03, FR-24 |
| Pertanyaan "harga?" berulang | BR-04, FR-23 |
| Pesan WA tidak jelas produknya | FR-31, FR-32 |
