export const DEFAULT_PARAMS = {
  q: '',
  cat: 'all',
  harga: 'all',
  ready: false,
  urut: 'rekomendasi',
};

export function readParams(search = location.search) {
  const s = new URLSearchParams(search);
  return {
    q: s.get('q') ?? DEFAULT_PARAMS.q,
    cat: s.get('cat') ?? DEFAULT_PARAMS.cat,
    harga: s.get('harga') ?? DEFAULT_PARAMS.harga,
    ready: s.get('ready') === '1',
    urut: s.get('urut') ?? DEFAULT_PARAMS.urut,
  };
}

export function readProdukId(search = location.search) {
  const s = new URLSearchParams(search);
  return s.get('produk');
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
