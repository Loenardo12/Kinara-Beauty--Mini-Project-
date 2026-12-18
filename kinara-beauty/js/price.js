export const hargaAkhir = (usd, disc, kurs) =>
  Math.round((usd * (1 - disc / 100) * kurs) / 1000) * 1000;

export const formatIdr = n =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
