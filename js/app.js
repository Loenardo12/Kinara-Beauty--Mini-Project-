import { CONFIG } from './config.js';
import { fetchCatalog } from './api.js';
import { applyFilters } from './filter.js';
import { DEFAULT_PARAMS, readParams, readProdukId, writeParams } from './url.js';
import { formatIdr } from './price.js';
import { buildWaLink } from './whatsapp.js';
import {
  getBestsellerIds,
  getQtyBounds,
  renderCarousel,
  renderError,
  renderFilter,
  renderGrid,
  renderHeroPreview,
  renderKategori,
  renderKosong,
  renderModal,
  renderSkeleton,
} from './ui.js';

const state = {
  status: 'loading',
  products: [],
  params: { ...DEFAULT_PARAMS },
  openId: null,
  modalQty: 1,
  qtyById: {},
  carouselTab: 'unggulan',
};

const headerWaLink = document.getElementById('header-wa-link');
const footerWaLink = document.getElementById('footer-wa-link');
const heroBgCarousel = document.getElementById('hero-bg-carousel');
const featuredSection = document.getElementById('featured-section');
const featuredCarousel = document.getElementById('featured-carousel');
const carouselPrevBtn = document.getElementById('carousel-prev');
const carouselNextBtn = document.getElementById('carousel-next');
const searchInput = document.getElementById('search-input');
const searchClearBtn = document.getElementById('search-clear');
const categoryContainer = document.getElementById('category-container');
const filterContainer = document.getElementById('filter-container');
const resultCountEl = document.getElementById('result-count');
const resetBtn = document.getElementById('reset-btn');
const catalogGrid = document.getElementById('catalog-grid');
const productModal = document.getElementById('product-modal');

let searchTimer = null;
let fadeTimer = null;
let pendingProdukId = null;
let lastTriggerEl = null;
let lastFeaturedKey = '';
let lastHeroKey = '';

function isFiltered(p) {
  return (
    p.q.trim() !== '' ||
    p.cat !== DEFAULT_PARAMS.cat ||
    p.harga !== DEFAULT_PARAMS.harga ||
    p.ready !== DEFAULT_PARAMS.ready ||
    p.urut !== DEFAULT_PARAMS.urut
  );
}

function syncSearchClear() {
  if (searchClearBtn && searchInput) {
    searchClearBtn.hidden = searchInput.value.length === 0;
  }
}

function resetFilters() {
  clearTimeout(searchTimer);
  state.params = { ...DEFAULT_PARAMS };
  if (searchInput) searchInput.value = '';
  syncSearchClear();
  render(true);
}

function renderWithFocus(container, html) {
  if (!container) return;
  const active = document.activeElement;
  const focusSelector =
    active && container.contains(active)
      ? active.id
        ? `#${active.id}`
        : active.dataset.aksi && active.dataset.val
          ? `[data-aksi="${active.dataset.aksi}"][data-val="${active.dataset.val}"]`
          : null
      : null;

  container.innerHTML = html;

  if (focusSelector) {
    const target = container.querySelector(focusSelector);
    if (target) target.focus();
  }
}

function pulseGrid() {
  if (!catalogGrid) return;
  catalogGrid.classList.add('is-updating');
  clearTimeout(fadeTimer);
  fadeTimer = setTimeout(() => {
    catalogGrid.classList.remove('is-updating');
  }, 150);
}

function updateCarouselNav() {
  if (!featuredCarousel || !carouselPrevBtn || !carouselNextBtn) return;
  const maxScroll = Math.max(0, featuredCarousel.scrollWidth - featuredCarousel.clientWidth - 2);
  carouselPrevBtn.disabled = featuredCarousel.scrollLeft <= 2;
  carouselNextBtn.disabled = featuredCarousel.scrollLeft >= maxScroll;
}

function renderFeatured() {
  if (!featuredSection || !featuredCarousel) return;

  featuredSection.querySelectorAll('[data-aksi="carousel-tab"]').forEach(btn => {
    const aktif = btn.dataset.val === state.carouselTab;
    btn.classList.toggle('chip--active', aktif);
    btn.setAttribute('aria-pressed', String(aktif));
  });

  if (state.status === 'error') {
    featuredSection.hidden = true;
    return;
  }

  featuredSection.hidden = false;
  const key = `${state.status}:${state.carouselTab}:${state.products.length}`;
  if (key === lastFeaturedKey) return;
  lastFeaturedKey = key;

  const isLoading = state.status === 'loading';
  featuredCarousel.setAttribute('aria-busy', String(isLoading));
  const bestsellerIds = isLoading ? null : getBestsellerIds(state.products);
  featuredCarousel.innerHTML = renderCarousel(
    state.products,
    state.carouselTab,
    bestsellerIds,
    isLoading,
    state.qtyById
  );
  featuredCarousel.scrollLeft = 0;
  requestAnimationFrame(updateCarouselNav);
}

function renderHeroBg() {
  if (!heroBgCarousel) return;
  const key = `${state.status}:${state.products.length}`;
  if (key === lastHeroKey) return;
  lastHeroKey = key;
  heroBgCarousel.innerHTML = renderHeroPreview(state.products, state.status === 'loading');
}

function render(animateFilter = false) {
  renderHeroBg();
  renderFeatured();
  renderWithFocus(
    categoryContainer,
    renderKategori(state.products, state.params.cat, state.status === 'loading')
  );
  renderWithFocus(filterContainer, renderFilter(state.params));
  resetBtn.hidden = !isFiltered(state.params);
  syncSearchClear();

  if (state.status === 'loading') {
    catalogGrid.setAttribute('aria-busy', 'true');
    resultCountEl.textContent = 'Memuat produk…';
    catalogGrid.innerHTML = renderSkeleton(8);
  } else if (state.status === 'error') {
    catalogGrid.setAttribute('aria-busy', 'false');
    resultCountEl.textContent = '';
    catalogGrid.innerHTML = renderError();
  } else {
    catalogGrid.setAttribute('aria-busy', 'false');
    const bestsellerIds = getBestsellerIds(state.products);
    const hasil = applyFilters(state.products, state.params);
    resultCountEl.textContent = `${hasil.length} produk`;
    catalogGrid.innerHTML =
      hasil.length === 0
        ? renderKosong(state.params.q)
        : renderGrid(hasil, bestsellerIds, state.qtyById);
    if (animateFilter) pulseGrid();
  }

  writeParams(state.params, state.openId ?? pendingProdukId);
}

function getProductQty(produk) {
  const bounds = getQtyBounds(produk);
  const saved = state.qtyById[produk.id];
  return Math.min(bounds.max, Math.max(bounds.min, Number(saved) || bounds.initial));
}

function syncProductQtyDom(produk, qty) {
  const bounds = getQtyBounds(produk);
  const waHref = buildWaLink(produk, qty);
  const totalText = formatIdr(produk.priceIdr * qty);

  document.querySelectorAll(`[data-card-actions="${produk.id}"]`).forEach(actionsEl => {
    const qtyEl = actionsEl.querySelector('[data-qty-val]');
    if (qtyEl) qtyEl.textContent = String(qty);

    const totalEl = actionsEl.querySelector('[data-total-val]');
    if (totalEl) totalEl.textContent = totalText;

    const btnKurang = actionsEl.querySelector('[data-aksi="card-qty-kurang"]');
    if (btnKurang) btnKurang.disabled = qty <= bounds.min;

    const btnTambah = actionsEl.querySelector('[data-aksi="card-qty-tambah"]');
    if (btnTambah) btnTambah.disabled = qty >= bounds.max;

    const waBtn = actionsEl.querySelector('[data-card-wa]');
    if (waBtn) waBtn.href = waHref;
  });

  if (state.openId === produk.id) {
    state.modalQty = qty;
    const qtyEl = productModal.querySelector('#modal-qty-value');
    if (qtyEl) qtyEl.textContent = String(qty);

    const totalEl = productModal.querySelector('#modal-total-val');
    if (totalEl) totalEl.textContent = totalText;

    const btnKurang = productModal.querySelector('[data-aksi="qty-kurang"]');
    if (btnKurang) btnKurang.disabled = qty <= bounds.min;

    const btnTambah = productModal.querySelector('[data-aksi="qty-tambah"]');
    if (btnTambah) btnTambah.disabled = qty >= bounds.max;

    const waBtn = productModal.querySelector('#modal-wa-btn');
    if (waBtn) waBtn.href = waHref;
  }
}

function changeProductQty(id, delta) {
  const produk = state.products.find(x => String(x.id) === String(id));
  if (!produk || produk.stockStatus === 'out_of_stock') return;

  const bounds = getQtyBounds(produk);
  const current = getProductQty(produk);
  const nextQty = Math.min(bounds.max, Math.max(bounds.min, current + delta));
  if (nextQty === current) return;

  state.qtyById[produk.id] = nextQty;
  syncProductQtyDom(produk, nextQty);
}

function openModal(id, triggerEl = null) {
  const produk = state.products.find(x => String(x.id) === String(id));
  if (!produk) return false;

  lastTriggerEl = triggerEl;
  state.openId = produk.id;
  state.modalQty = getProductQty(produk);

  productModal.innerHTML = renderModal(produk, state.modalQty);
  productModal.setAttribute('aria-labelledby', 'modal-title');
  if (!productModal.open) {
    productModal.showModal();
  }
  writeParams(state.params, state.openId);
  return true;
}

function closeModal() {
  if (productModal.open) {
    productModal.close();
  }
}

function updateModalQty(delta) {
  if (state.openId === null) return;
  changeProductQty(state.openId, delta);
}

async function muat() {
  state.status = 'loading';
  render();
  try {
    state.products = await fetchCatalog();
    state.status = 'success';
  } catch {
    state.status = 'error';
  }
  render();

  if (state.status === 'success' && pendingProdukId !== null) {
    const idTarget = pendingProdukId;
    pendingProdukId = null;
    const dibuka = openModal(idTarget);
    if (!dibuka) {
      writeParams(state.params, null);
    }
  }
}

function setupEvents() {
  searchInput.addEventListener('input', e => {
    const nilai = e.target.value;
    syncSearchClear();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.params.q = nilai;
      render(true);
    }, 300);
  });

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', () => {
      clearTimeout(searchTimer);
      searchInput.value = '';
      state.params.q = '';
      syncSearchClear();
      render(true);
      searchInput.focus();
    });
  }

  if (featuredSection) {
    featuredSection.addEventListener('click', e => {
      const target = e.target.closest('[data-aksi]');
      if (!target) return;
      const { aksi, val, id } = target.dataset;
      if (aksi === 'carousel-tab' && val && val !== state.carouselTab) {
        state.carouselTab = val;
        renderFeatured();
      } else if (aksi === 'carousel-prev' && featuredCarousel) {
        const step = Math.max(240, Math.round(featuredCarousel.clientWidth * 0.8));
        featuredCarousel.scrollBy({ left: -step, behavior: 'smooth' });
      } else if (aksi === 'carousel-next' && featuredCarousel) {
        const step = Math.max(240, Math.round(featuredCarousel.clientWidth * 0.8));
        featuredCarousel.scrollBy({ left: step, behavior: 'smooth' });
      } else if (aksi === 'buka' && id) {
        openModal(id, target);
      } else if (aksi === 'card-qty-kurang' && id) {
        changeProductQty(id, -1);
      } else if (aksi === 'card-qty-tambah' && id) {
        changeProductQty(id, 1);
      }
    });
  }

  if (featuredCarousel) {
    featuredCarousel.addEventListener('scroll', updateCarouselNav, { passive: true });
    window.addEventListener('resize', updateCarouselNav, { passive: true });
  }

  if (categoryContainer) {
    categoryContainer.addEventListener('click', e => {
      const btn = e.target.closest('button[data-aksi="cat"]');
      if (!btn) return;
      state.params.cat = btn.dataset.val;
      render(true);
    });
  }

  filterContainer.addEventListener('click', e => {
    const btn = e.target.closest('button[data-aksi]');
    if (!btn) return;
    const { aksi, val } = btn.dataset;
    if (aksi === 'cat') {
      state.params.cat = val;
      render(true);
    } else if (aksi === 'harga') {
      state.params.harga = state.params.harga === val ? 'all' : val;
      render(true);
    }
  });

  filterContainer.addEventListener('change', e => {
    const el = e.target.closest('[data-aksi]');
    if (!el) return;
    const { aksi } = el.dataset;
    if (aksi === 'ready') {
      state.params.ready = el.checked;
      render(true);
    } else if (aksi === 'urut') {
      state.params.urut = el.value;
      render(true);
    }
  });

  resetBtn.addEventListener('click', resetFilters);

  catalogGrid.addEventListener('click', e => {
    const target = e.target.closest('[data-aksi]');
    if (!target) return;
    const { aksi, id } = target.dataset;
    if (aksi === 'coba-lagi') {
      muat();
    } else if (aksi === 'reset-filter') {
      resetFilters();
    } else if (aksi === 'buka' && id) {
      openModal(id, target);
    } else if (aksi === 'card-qty-kurang' && id) {
      changeProductQty(id, -1);
    } else if (aksi === 'card-qty-tambah' && id) {
      changeProductQty(id, 1);
    }
  });

  productModal.addEventListener('click', e => {
    if (e.target === productModal) {
      closeModal();
      return;
    }

    const target = e.target.closest('[data-aksi]');
    if (!target) return;
    const { aksi, src } = target.dataset;

    if (aksi === 'tutup-modal') {
      closeModal();
    } else if (aksi === 'pilih-foto' && src) {
      const mainImg = productModal.querySelector('#modal-main-img');
      if (mainImg) mainImg.src = src;
      productModal.querySelectorAll('.modal-thumb').forEach(btn => {
        const aktif = btn === target;
        btn.classList.toggle('modal-thumb--active', aktif);
        btn.setAttribute('aria-pressed', String(aktif));
      });
    } else if (aksi === 'qty-kurang') {
      updateModalQty(-1);
    } else if (aksi === 'qty-tambah') {
      updateModalQty(1);
    }
  });

  productModal.addEventListener('close', () => {
    state.openId = null;
    productModal.removeAttribute('aria-labelledby');
    writeParams(state.params, null);
    if (lastTriggerEl && document.contains(lastTriggerEl)) {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  });
}

function init() {
  if (CONFIG.waNumber === '6281234567890') {
    console.warn('[Kinara Beauty] Nomor WhatsApp masih placeholder. Ganti di js/config.js sebelum rilis.');
  }

  const pesanUmum = `Halo Kak, saya mau tanya tentang produk ${CONFIG.storeName}.`;
  const waUmumHref = `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(pesanUmum)}`;
  if (headerWaLink) headerWaLink.href = waUmumHref;
  if (footerWaLink) footerWaLink.href = waUmumHref;

  state.params = readParams();
  pendingProdukId = readProdukId();
  if (searchInput) searchInput.value = state.params.q;
  syncSearchClear();

  setupEvents();
  muat();
}

init();
