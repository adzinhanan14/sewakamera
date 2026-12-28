import type { Product } from './queries'

export type Urutan = 'pilihan' | 'termurah' | 'termahal'
export function saring(produk: Product[], { q, kategori, urut }: { q: string; kategori: string; urut: Urutan }): Product[] {
  const kata = q.toLowerCase().split(/\s+/).filter(Boolean)
  const hasil = produk.filter((p) => {
    const teks = `${p.name} ${p.brand}`.toLowerCase()
    return (!kategori || p.categories?.slug === kategori) && kata.every((k) => teks.includes(k))
  })
  if (urut === 'termurah') hasil.sort((a, b) => a.daily_price - b.daily_price)
  if (urut === 'termahal') hasil.sort((a, b) => b.daily_price - a.daily_price)
  return hasil
}
