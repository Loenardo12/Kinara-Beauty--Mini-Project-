import { CONFIG } from './config.js';
import { KATEGORI } from './api.js';
import { ICONS } from './icons.js';
import { formatIdr } from './price.js';
import { buildWaLink, buildWaLinkCari } from './whatsapp.js';

export const esc = s =>
  String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PLACEHOLDER_SVG =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">' +
      '<rect width="300" height="300" fill="#E6EEF8"/>' +
      '<g fill="none" stroke="#6B7280" stroke-opacity="0.55" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="90" y="92" width="120" height="90" rx="12"/>' +
        '<circle cx="126" cy="124" r="10"/>' +
        '<path d="M98 172l34-34 26 24 18-16 26 26"/>' +
      '</g>' +
      '<text x="150" y="216" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="#5B6B82">Foto tidak tersedia</text>' +
    '</svg>'
  );

function safeImgUrl(url) {
  const s = String(url ?? '').trim();
  if (/^(https?:\/\/|data:image\/)/i.test(s)) return s;
  return PLACEHOLDER_SVG;
}

function renderRating(rating) {
  const val = esc(Number(rating || 0).toFixed(1).replace('.', ','));
  return `<span class="card-rating">${ICONS.star}<span class="sr-only">Rating </span><span>${val}</span><span class="sr-only"> dari 5</span></span>`;
}

const KATEGORI_LIST = [
  { slug: 'all', label: 'Semua' },
  ...Object.entries(KATEGORI).map(([slug, label]) => ({ slug, label })),
];

const HARGA_CHIPS = [
  { val: 'lt100', label: '< Rp100rb' },
  { val: '100-250', label: 'Rp100rb-250rb' },
  { val: 'gt250', label: '> Rp250rb' },
];

export function getBestsellerIds(products) {
  const top3 = products
    .filter(p => p.stockStatus !== 'out_of_stock')
    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    .slice(0, 3)
    .map(p => p.id);
  return new Set(top3);
}

export function renderHeroPreview(products, isLoading = false) {
  if (isLoading || !Array.isArray(products) || products.length === 0) {
    const placeholders = Array.from({ length: 8 }, () =>
      '<div class="hero-preview-tile hero-preview-tile--placeholder"></div>'
    ).join('');
    return `<div class="hero-bg-track">${placeholders}${placeholders}</div>`;
  }

  const pilihan = products
    .filter(p => p.stockStatus !== 'out_of_stock' && p.thumbnail)
    .slice(0, 10);
  const sumber = pilihan.length > 0 ? pilihan : products.slice(0, 8);

  const tiles = sumber.map(p => `
    <div class="hero-preview-tile">
      <div class="hero-preview-media">
        <img
          src="${esc(safeImgUrl(p.thumbnail))}"
          alt=""
          width="120"
          height="120"
          loading="lazy"
          class="hero-preview-img"
          onerror="this.onerror=null;this.src='${PLACEHOLDER_SVG}'"
        >
      </div>
      <div class="hero-preview-caption">
        <span class="hero-preview-name">${esc(p.title)}</span>
        <span class="hero-preview-price">${esc(formatIdr(p.priceIdr))}</span>
      </div>
    </div>
  `).join('');

  return `<div class="hero-bg-track">${tiles}${tiles}</div>`;
}

export function getFeaturedProducts(products, tab = 'unggulan', limit = 8) {
  const ready = products.filter(p => p.stockStatus !== 'out_of_stock');
  if (tab === 'diskon') {
    return [...ready]
      .filter(p => p.discountPercent >= 5 && p.originalPriceIdr > p.priceIdr)
      .sort((a, b) => b.discountPercent - a.discountPercent || Number(b.rating || 0) - Number(a.rating || 0))
      .slice(0, limit);
  }
  return [...ready]
    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0) || b.discountPercent - a.discountPercent)
    .slice(0, limit);
}

export function renderCarousel(products, tab = 'unggulan', bestsellerIds = null, isLoading = false, qtyById = {}) {
  if (isLoading) {
    return Array.from({ length: 4 }, () => `
      <div class="carousel-item" aria-hidden="true">
        <div class="skeleton-card">
          <div class="skeleton-box skeleton-media"></div>
          <div class="skeleton-body">
            <div class="skeleton-box skeleton-line skeleton-line--short"></div>
            <div class="skeleton-box skeleton-line"></div>
            <div class="skeleton-box skeleton-line skeleton-line--mid"></div>
            <div class="skeleton-box skeleton-btn"></div>
          </div>
        </div>
      </div>
    `).join('');
  }

  const items = getFeaturedProducts(products, tab);
  return items.map(p => {
    const hemat = p.originalPriceIdr - p.priceIdr;
    const extraHemat = tab === 'diskon' && hemat > 0
      ? `<p class="carousel-savings">Hemat ${esc(formatIdr(hemat))}</p>`
      : '';
    const qty = qtyById?.[p.id] ?? 1;
    return `
      <div class="carousel-item">
        ${renderCard(p, bestsellerIds, extraHemat, qty)}
      </div>
    `;
  }).join('');
}

export function renderKategori(products, activeCat = 'all', isLoading = false) {
  if (isLoading) {
    return Array.from({ length: KATEGORI_LIST.length }, () =>
      '<div class="skeleton-box cat-skeleton" aria-hidden="true"></div>'
    ).join('');
  }

  return KATEGORI_LIST.map(({ slug, label }) => {
    const items = slug === 'all'
      ? products
      : products.filter(p => p.categorySlug === slug);
    const thumb = safeImgUrl(items[0]?.thumbnail);
    const aktif = activeCat === slug;
    const jumlahText = `${items.length} produk`;

    return `
      <button
        type="button"
        class="cat-card${aktif ? ' cat-card--active' : ''}"
        data-aksi="cat"
        data-val="${slug}"
        aria-pressed="${aktif}"
      >
        <span class="cat-media">
          <img
            src="${esc(thumb)}"
            alt=""
            width="52"
            height="52"
            loading="lazy"
            class="cat-img"
            onerror="this.onerror=null;this.src='${PLACEHOLDER_SVG}'"
          >
        </span>
        <span class="cat-info">
          <span class="cat-name">${label}</span>
          <span class="cat-count">${jumlahText}</span>
        </span>
      </button>
    `;
  }).join('');
}

export function renderStok(p) {
  if (p.stockStatus === 'out_of_stock') {
    return '<span class="badge badge--out">Habis</span>';
  }
  if (p.stockStatus === 'low_stock') {
    return `<span class="badge badge--warn">Sisa ${esc(p.stock)}</span>`;
  }
  return '<span class="badge badge--ready">Ready</span>';
}

export function renderHarga(p, showBadge = false) {
  const adaDiskon = p.discountPercent >= 5 && p.originalPriceIdr > p.priceIdr;
  return `
    <div class="card-price">
      <strong class="price-final">${esc(formatIdr(p.priceIdr))}</strong>
      ${
        adaDiskon
          ? `<div class="price-original-row">
               <s class="price-original">${esc(formatIdr(p.originalPriceIdr))}</s>
               ${showBadge ? `<span class="badge-disc">-${esc(p.discountPercent)}%</span>` : ''}
             </div>`
          : ''
      }
    </div>
  `;
}

export function renderTombolWa(p, qty = 1, extraAttrs = '') {
  const habis = p.stockStatus === 'out_of_stock';
  const label = habis ? 'Tanya Restock via WhatsApp' : 'Pesan via WhatsApp';
  const ariaLabel = habis
    ? `Tanya restock ${p.title} via WhatsApp`
    : `Pesan ${p.title} via WhatsApp`;
  const cls = habis ? 'btn-restock' : 'btn-wa';

  return `
    <a
      ${extraAttrs}
      class="${cls}"
      href="${esc(buildWaLink(p, qty))}"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="${esc(ariaLabel)}"
    >${ICONS.whatsapp}<span>${label}</span></a>
  `;
}

export function renderCard(p, bestsellerIds = null, extraPriceHtml = '', qty = 1) {
  const habis = p.stockStatus === 'out_of_stock';
  const imgSrc = safeImgUrl(p.thumbnail);
  const terlaris = Boolean(bestsellerIds && bestsellerIds.has(p.id));
  const adaDiskon = p.discountPercent >= 5 && p.originalPriceIdr > p.priceIdr;
  const bounds = getQtyBounds(p);
  const jumlah = Math.min(bounds.max, Math.max(bounds.min, Number(qty) || bounds.initial));
  const totalIdr = p.priceIdr * jumlah;

  const buyBoxHtml = !habis
    ? `<div class="card-buy-box" data-qty-box="${esc(p.id)}">
        <div class="qty-stepper qty-stepper--card" role="group" aria-label="Pilih jumlah ${esc(p.title)}">
          <button
            type="button"
            class="qty-btn qty-btn--card"
            data-aksi="card-qty-kurang"
            data-id="${esc(p.id)}"
            aria-label="Kurangi jumlah ${esc(p.title)}"
            ${jumlah <= bounds.min ? 'disabled' : ''}
          >−</button>
          <span class="qty-value qty-value--card" data-qty-val aria-live="polite">${jumlah}</span>
          <button
            type="button"
            class="qty-btn qty-btn--card"
            data-aksi="card-qty-tambah"
            data-id="${esc(p.id)}"
            aria-label="Tambah jumlah ${esc(p.title)}"
            ${jumlah >= bounds.max ? 'disabled' : ''}
          >+</button>
        </div>
        <div class="card-total-row">
          <span class="card-total-label">Total</span>
          <strong class="card-total-val" data-total-val>${esc(formatIdr(totalIdr))}</strong>
        </div>
      </div>`
    : '';

  return `
    <article class="product-card${habis ? ' product-card--habis' : ''}">
      <button
        type="button"
        class="card-body-btn"
        data-aksi="buka"
        data-id="${esc(p.id)}"
        aria-label="Lihat detail ${esc(p.title)}"
      >
        <div class="card-media">
          ${
            terlaris || adaDiskon
              ? `<div class="card-badges-top">
                   ${terlaris ? '<span class="badge-bestseller">Terlaris</span>' : ''}
                   ${adaDiskon ? `<span class="badge-disc">-${esc(p.discountPercent)}%</span>` : ''}
                 </div>`
              : ''
          }
          <img
            src="${esc(imgSrc)}"
            alt="${esc(p.title)}"
            width="300"
            height="300"
            loading="lazy"
            class="card-img"
            onerror="this.onerror=null;this.src='${PLACEHOLDER_SVG}'"
          >
        </div>
        <div class="card-info">
          <p class="card-category-text">${esc(p.categoryLabel)}</p>
          <h2 class="card-title">${esc(p.title)}</h2>
          <div class="card-meta">
            ${renderRating(p.rating)}
            <span class="meta-dot" aria-hidden="true">·</span>
            ${renderStok(p)}
          </div>
          ${renderHarga(p, false)}
          ${extraPriceHtml}
        </div>
      </button>
      <div class="card-actions" data-card-actions="${esc(p.id)}">
        ${buyBoxHtml}
        ${renderTombolWa(p, jumlah, `data-card-wa="${esc(p.id)}"`)}
      </div>
    </article>
  `;
}

export function renderGrid(products, bestsellerIds = null, qtyById = {}) {
  return products.map(p => renderCard(p, bestsellerIds, '', qtyById?.[p.id] ?? 1)).join('');
}

export function renderSkeleton(jumlah = 8) {
  return Array.from({ length: jumlah }, () => `
    <div class="skeleton-card" aria-hidden="true">
      <div class="skeleton-box skeleton-media"></div>
      <div class="skeleton-body">
        <div class="skeleton-box skeleton-line skeleton-line--short"></div>
        <div class="skeleton-box skeleton-line"></div>
        <div class="skeleton-box skeleton-line skeleton-line--mid"></div>
        <div class="skeleton-box skeleton-btn"></div>
      </div>
    </div>
  `).join('');
}

export function renderError() {
  const waAdmin = `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(
    `Halo Kak, katalog ${CONFIG.storeName} sedang gagal dimuat di HP saya. Boleh dibantu info produknya?`
  )}`;
  return `
    <div class="state-box state-box--error" role="alert">
      <div class="state-icon-wrap" aria-hidden="true">${ICONS.wifiOff}</div>
      <h2 class="state-title">Katalog gagal dimuat</h2>
      <p class="state-desc">Katalog gagal dimuat. Periksa internet Anda lalu coba lagi.</p>
      <div class="state-actions">
        <button type="button" class="btn-primary" data-aksi="coba-lagi">Coba Lagi</button>
        <a
          class="btn-ghost"
          href="${esc(waAdmin)}"
          target="_blank"
          rel="noopener noreferrer"
        >Hubungi admin via WhatsApp</a>
      </div>
    </div>
  `;
}

export function renderKosong(kataKunci = '') {
  const q = kataKunci.trim();
  const judul = q
    ? `Produk "${esc(q)}" tidak ditemukan`
    : 'Tidak ada produk yang sesuai filter';
  const waCari = buildWaLinkCari(q || 'produk di katalog');

  return `
    <div class="state-box state-box--empty">
      <div class="state-icon-wrap" aria-hidden="true">${ICONS.searchX}</div>
      <h2 class="state-title">${judul}</h2>
      <p class="state-desc">Coba kata lain atau hapus filter untuk melihat semua produk kami.</p>
      <div class="state-actions">
        <button type="button" class="btn-primary" data-aksi="reset-filter">Reset Filter</button>
        <a
          class="btn-wa"
          href="${esc(waCari)}"
          target="_blank"
          rel="noopener noreferrer"
        >${ICONS.whatsapp}<span>Tanya Admin via WhatsApp</span></a>
      </div>
    </div>
  `;
}

export function renderFilter(params) {
  const chipHarga = HARGA_CHIPS.map(c => `
    <button
      type="button"
      class="chip${params.harga === c.val ? ' chip--active' : ''}"
      aria-pressed="${params.harga === c.val}"
      data-aksi="harga"
      data-val="${c.val}"
    >${c.label}</button>
  `).join('');

  return `
    <div class="chip-row" role="group" aria-label="Filter rentang harga">
      ${chipHarga}
    </div>
    <div class="filter-controls">
      <label class="toggle-ready" for="filter-ready">
        <input
          id="filter-ready"
          type="checkbox"
          data-aksi="ready"
          ${params.ready ? 'checked' : ''}
        >
        <span>Hanya yang ready</span>
      </label>
      <div class="sort-control">
        <label for="filter-urut" class="sort-label">Urut:</label>
        <select id="filter-urut" class="sort-select" data-aksi="urut">
          <option value="rekomendasi"${params.urut === 'rekomendasi' ? ' selected' : ''}>Rekomendasi</option>
          <option value="termurah"${params.urut === 'termurah' ? ' selected' : ''}>Harga terendah</option>
          <option value="termahal"${params.urut === 'termahal' ? ' selected' : ''}>Harga tertinggi</option>
          <option value="rating"${params.urut === 'rating' ? ' selected' : ''}>Rating tertinggi</option>
        </select>
      </div>
    </div>
  `;
}

export function getQtyBounds(p) {
  const stok = Number(p.stock);
  const max = stok > 0 ? Math.min(10, stok) : 10;
  return { min: 1, max, initial: 1 };
}

export function renderModal(p, qty) {
  const bounds = getQtyBounds(p);
  const jumlah = Math.min(bounds.max, Math.max(bounds.min, Number(qty) || bounds.initial));
  const habis = p.stockStatus === 'out_of_stock';
  const adaDiskon = p.discountPercent >= 5 && p.originalPriceIdr > p.priceIdr;
  const totalIdr = p.priceIdr * jumlah;

  const rawPhotos = Array.isArray(p.images) && p.images.length > 0
    ? p.images.filter(Boolean).map(safeImgUrl)
    : p.thumbnail
      ? [safeImgUrl(p.thumbnail)]
      : [];
  const fotos = [...new Set(rawPhotos)];
  const fotoUtama = fotos[0] || PLACEHOLDER_SVG;

  const thumbsHtml = fotos.length > 1
    ? `<div class="modal-thumbs" role="group" aria-label="Pilihan foto produk">
        ${fotos.map((src, idx) => `
          <button
            type="button"
            class="modal-thumb${idx === 0 ? ' modal-thumb--active' : ''}"
            data-aksi="pilih-foto"
            data-src="${esc(src)}"
            aria-label="Tampilkan foto ${idx + 1} dari ${fotos.length}"
            aria-pressed="${idx === 0}"
          >
            <img
              src="${esc(src)}"
              alt="${esc(p.title)} foto ${idx + 1}"
              width="56"
              height="56"
              loading="lazy"
              onerror="this.onerror=null;this.src='${PLACEHOLDER_SVG}'"
            >
          </button>
        `).join('')}
      </div>`
    : '';

  const tagsHtml = Array.isArray(p.tags) && p.tags.length > 0
    ? `<div class="modal-tags" aria-label="Tag produk">
        ${p.tags.map(tag => `<span class="modal-tag">#${esc(tag)}</span>`).join('')}
      </div>`
    : '';

  const infoItems = [
    { label: 'Pengiriman', val: p.shippingInfo, icon: ICONS.truck },
    { label: 'Garansi', val: p.warrantyInfo, icon: ICONS.shieldCheck },
    { label: 'Kebijakan Retur', val: p.returnPolicy, icon: ICONS.rotateCcw },
  ].filter(item => item.val && String(item.val).trim() !== '');

  const infoHtml = infoItems.length > 0
    ? `<dl class="modal-details">
        ${infoItems.map(item => `
          <div class="modal-detail-row">
            <span class="modal-detail-icon" aria-hidden="true">${item.icon}</span>
            <div class="modal-detail-text">
              <dt>${item.label}</dt>
              <dd>${esc(item.val)}</dd>
            </div>
          </div>
        `).join('')}
      </dl>`
    : '';

  const qtyHtml = !habis
    ? `<div class="modal-buy-summary">
        <div class="modal-qty-row">
          <div class="modal-qty-label-wrap">
            <span class="modal-qty-label" id="modal-qty-label">Jumlah</span>
            <span class="modal-qty-hint">Total: <strong id="modal-total-val" class="modal-total-val">${esc(formatIdr(totalIdr))}</strong></span>
          </div>
          <div class="qty-stepper" role="group" aria-labelledby="modal-qty-label">
            <button
              type="button"
              class="qty-btn"
              data-aksi="qty-kurang"
              aria-label="Kurangi jumlah"
              ${jumlah <= bounds.min ? 'disabled' : ''}
            >−</button>
            <span id="modal-qty-value" class="qty-value" aria-live="polite">${jumlah}</span>
            <button
              type="button"
              class="qty-btn"
              data-aksi="qty-tambah"
              aria-label="Tambah jumlah"
              ${jumlah >= bounds.max ? 'disabled' : ''}
            >+</button>
          </div>
        </div>
      </div>`
    : '';

  return `
    <div class="modal-shell">
      <div class="modal-header">
        <span class="modal-category">${esc(p.categoryLabel)}</span>
        <button
          type="button"
          class="modal-close"
          data-aksi="tutup-modal"
          aria-label="Tutup detail produk"
        >${ICONS.x}</button>
      </div>

      <div class="modal-body">
        <div class="modal-gallery">
          <div class="modal-main-media${habis ? ' modal-main-media--habis' : ''}">
            ${adaDiskon ? `<div class="card-badges-top"><span class="badge-disc">-${esc(p.discountPercent)}%</span></div>` : ''}
            <img
              id="modal-main-img"
              src="${esc(fotoUtama)}"
              alt="${esc(p.title)}"
              width="480"
              height="480"
              class="modal-main-img"
              onerror="this.onerror=null;this.src='${PLACEHOLDER_SVG}'"
            >
          </div>
          ${thumbsHtml}
        </div>

        <div class="modal-info">
          <div class="modal-submeta">
            ${p.brand ? `<span class="modal-brand">${esc(p.brand)}</span>` : ''}
            <span class="modal-sku">SKU: ${esc(p.sku)}</span>
          </div>
          <h2 id="modal-title" class="modal-title">${esc(p.title)}</h2>
          <div class="modal-rating-stock">
            ${renderRating(p.rating)}
            ${renderStok(p)}
          </div>
          <div class="modal-price">
            ${renderHarga(p, false)}
          </div>
          ${p.description ? `<section class="modal-section"><h3 class="modal-section-title">Deskripsi</h3><p class="modal-desc">${esc(p.description)}</p></section>` : ''}
          ${tagsHtml}
          ${infoHtml}
        </div>
      </div>

      <div class="modal-footer">
        ${qtyHtml}
        ${renderTombolWa(p, jumlah, 'id="modal-wa-btn"')}
      </div>
    </div>
  `;
}
