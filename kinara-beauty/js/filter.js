const RANGE = {
  all: [0, Infinity],
  lt100: [0, 100000],
  '100-250': [100000, 250000],
  gt250: [250000, Infinity],
};

export function applyFilters(list, p) {
  const q = (p.q ?? '').trim().toLowerCase();
  const [min, max] = RANGE[p.harga] ?? RANGE.all;
  const hasil = list.filter(x =>
    (p.cat === 'all' || x.categorySlug === p.cat) &&
    x.priceIdr >= min && x.priceIdr < max &&
    (!p.ready || x.stockStatus !== 'out_of_stock') &&
    (!q || [x.title, x.brand, x.categoryLabel, ...(x.tags ?? [])]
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
