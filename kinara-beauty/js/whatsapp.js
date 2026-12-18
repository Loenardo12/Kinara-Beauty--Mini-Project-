import { CONFIG } from './config.js';
import { formatIdr } from './price.js';

export function productUrl(p) {
  const u = new URL(location.href);
  u.search = '';
  u.searchParams.set('produk', p.id);
  return u.toString();
}

export function buildWaLink(p, qty = 1) {
  const jumlah = Math.max(1, Number(qty) || 1);
  const brandPart = p.brand ? ` (${p.brand})` : '';
  const total = p.priceIdr * jumlah;
  const text = p.stockStatus === 'out_of_stock'
    ? `Halo Kak, *${p.title}* (SKU: ${p.sku}) sedang habis di katalog.\n` +
      `Kapan restock? Tolong kabari saya ya 🙏`
    : `Halo Kak, saya mau pesan:\n\n*${p.title}*${brandPart}\n` +
      `SKU: ${p.sku}\nJumlah: ${jumlah}\nHarga: ${formatIdr(p.priceIdr)}\n` +
      `Total: ${formatIdr(total)}\n\n` +
      `Apakah masih ready? Terima kasih 🙏`;
  return `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(text)}`;
}

export function buildWaLinkCari(kataKunci) {
  const text = `Halo Kak, saya cari *${kataKunci}* tapi tidak ketemu di katalog.`;
  return `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(text)}`;
}
