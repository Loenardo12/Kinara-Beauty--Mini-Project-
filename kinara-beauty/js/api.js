import { CONFIG } from './config.js';
import { hargaAkhir } from './price.js';

export const KATEGORI = {
  'beauty': 'Makeup',
  'skin-care': 'Perawatan Kulit',
  'fragrances': 'Parfum',
  'womens-jewellery': 'Perhiasan',
  'womens-bags': 'Tas Wanita',
  'sunglasses': 'Kacamata',
  'womens-watches': 'Jam Tangan',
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
  return hasil.flatMap(r => r.products ?? []).map(normalize);
}

export function normalize(p) {
  const disc = p.discountPercentage ?? 0;
  const priceUsd = Number(p.price) || 0;
  const stock = p.stock ?? 0;
  const stockStatus =
    stock === 0 || p.availabilityStatus === 'Out of Stock' ? 'out_of_stock'
    : p.availabilityStatus === 'Low Stock' ? 'low_stock'
    : 'in_stock';
  return {
    id: p.id,
    title: p.title ?? 'Tanpa nama',
    brand: p.brand ?? '',
    sku: p.sku ?? '-',
    categorySlug: p.category ?? '',
    categoryLabel: KATEGORI[p.category] ?? p.category ?? '',
    description: p.description ?? '',
    tags: Array.isArray(p.tags) ? p.tags : [],
    rating: p.rating ?? 0,
    stock,
    stockStatus,
    minOrder: p.minimumOrderQuantity ?? 1,
    thumbnail: p.thumbnail ?? '',
    images: Array.isArray(p.images) ? p.images : [],
    priceIdr: hargaAkhir(priceUsd, disc, CONFIG.usdToIdr),
    originalPriceIdr: hargaAkhir(priceUsd, 0, CONFIG.usdToIdr),
    discountPercent: Math.round(disc),
    shippingInfo: p.shippingInformation ?? '',
    warrantyInfo: p.warrantyInformation ?? '',
    returnPolicy: p.returnPolicy ?? '',
  };
}
