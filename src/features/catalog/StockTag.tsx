import type { Stok } from './queries'

/** Label stok. Dipasang ulang setiap kali isinya berubah sehingga animasi baliknya berjalan. */
export function StockTag({ productId, stok, adaTanggal, tanggal, i = 0, className = '', polos }: {
  productId: number; stok: Stok; adaTanggal: boolean; tanggal: string; i?: number; className?: string
  /** Tanpa lubang dan bingkai, untuk dipasang di dalam label rak */
  polos?: boolean
}) {
  const n = stok.data?.get(productId) ?? 0
  const [teks, warna] = !adaTanggal ? ['Cek tanggal', 'text-ink']
    : stok.isError ? ['Stok gagal dimuat', 'text-bad']
    : !stok.data ? ['Mengecek stok', 'text-muted']
    : n > 0 ? [`${n} unit kosong`, 'text-ok'] : ['Habis', 'text-bad']
  return (
    <span className={`tag ${polos ? 'block w-full' : 'inline-block'} ${className}`}>
      <span key={`${tanggal}${teks}`} style={{ '--i': i } as React.CSSProperties}
        className={`tag tag-flip num flex items-center bg-white text-sm font-bold ${polos ? 'justify-center border-t border-ink py-1.5' : 'gap-2 rounded-control border border-ink py-1 pr-2.5 pl-2'} ${warna}`}>
        {!polos && <span className="size-2 shrink-0 rounded-full border border-ink bg-bg" aria-hidden />}
        {teks}
      </span>
    </span>
  )
}
