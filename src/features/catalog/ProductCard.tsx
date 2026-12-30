import { Plus } from 'lucide-react'
import { useRef } from 'react'
import { Link, useViewTransitionState } from 'react-router'
import { Photo } from '../../components/Photo'
import { Button } from '../../components/ui/Button'
import { useToast } from '../../components/ui/toast-context'
import { formatRupiah } from '../../lib/format'
import { terbangKeKeranjang } from '../cart/fly'
import { useRental } from '../cart/rental-context'
import { StockTag } from './StockTag'
import type { Product, Stok } from './queries'

export function ProductCard({ product: p, stok, i }: { product: Product; stok: Stok; i: number }) {
  const { start, end, items, add, openDates } = useRental()
  const toast = useToast()
  const foto = useRef<HTMLDivElement>(null)
  const ke = `/alat/${p.slug}`
  const pindah = useViewTransitionState(ke)
  const sisa = (stok.data?.get(p.id) ?? 0) - (items.find((x) => x.productId === p.id)?.qty ?? 0)
  const adaTanggal = Boolean(start && end)
  const habis = adaTanggal && stok.data !== undefined && (stok.data.get(p.id) ?? 0) < 1

  return (
    <article className="group relative flex h-full flex-col rounded-panel border border-line bg-surface transition-colors duration-150 hover:border-ink">
      <div ref={foto} className="relative overflow-hidden rounded-t-[9px]">
        <Photo image={p.product_images[0]} priority={i < 3} sizes="(min-width: 1024px) 370px, 46vw"
          className={`aspect-4/3 w-full transition-opacity duration-200 ${habis ? 'opacity-45' : ''}`} style={pindah ? { viewTransitionName: 'foto-alat' } : undefined} />
      </div>
      {/* Label menggantung di tepi bawah foto, jadi alatnya tidak tertutup */}
      <StockTag productId={p.id} stok={stok} adaTanggal={adaTanggal} tanggal={`${start}${end}`} i={i} className="relative -mt-4 ml-3 self-start sm:ml-4" />
      <div className="flex grow flex-col p-3 pt-2 sm:p-4 sm:pt-2.5">
        <h3 className="text-base sm:text-lg">
          <Link to={ke} viewTransition className="after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ink">{p.name}</Link>
        </h3>
        <p className="text-sm text-muted">{p.categories?.name ?? p.brand}</p>
        <div className="mt-auto flex flex-col gap-2.5 pt-3 sm:flex-row sm:items-end sm:justify-between sm:gap-3 sm:pt-4">
          <p className="num leading-tight"><strong className="block text-lg leading-tight">{formatRupiah(p.daily_price)}</strong> <span className="text-sm text-muted">per hari</span></p>
          <Button size="sm" className="relative z-10 min-h-11" disabled={adaTanggal && (!stok.data || sisa < 1)} aria-label={`Tambah ${p.name} ke keranjang`}
            onClick={() => {
              if (!adaTanggal) return openDates()
              add(p.id, 1)
              terbangKeKeranjang(foto.current?.querySelector('img'))
              toast(`${p.name} masuk ke keranjang`)
            }}>
            <Plus className="size-4" aria-hidden />Tambah
          </Button>
        </div>
      </div>
    </article>
  )
}
