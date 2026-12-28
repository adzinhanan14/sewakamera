import { ShoppingBag, Trash2, TriangleAlert } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { Link, useNavigate } from 'react-router'
import { Photo } from '../../components/Photo'
import { QtyStepper } from '../../components/QtyStepper'
import { Button, ButtonLink } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { formatRupiah } from '../../lib/format'
import { DateBar } from '../catalog/DateBar'
import { useCart } from './useCart'

export default function CartPage() {
  const c = useCart()
  const navigate = useNavigate()
  const baris = 'flex justify-between gap-4 py-2.5'
  return (
    <main className="container-page py-8 lg:py-10">
      <title>Keranjang | Sewa Kamera</title>
      <h1 className="text-3xl lg:text-4xl">Keranjang</h1>
      {c.items.length === 0 ? (
        <div className="mt-6"><EmptyState icon={<ShoppingBag />} title="Keranjang masih kosong" action={<ButtonLink to="/katalog" variant="primary">Lihat katalog</ButtonLink>}>Tambahkan alat dari katalog. Isinya tetap tersimpan walau halaman ditutup.</EmptyState></div>
      ) : (
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <DateBar />
            {c.stok.isError && <div className="mt-4"><ErrorState title="Stok gagal dimuat" error={c.stok.error} onRetry={() => void c.stok.refetch()} /></div>}
            {c.produk.isError ? <div className="mt-4"><ErrorState error={c.produk.error} onRetry={() => void c.produk.refetch()} /></div>
              : c.produk.isPending ? <Loading label="Memuat keranjang"><div className="mt-6 space-y-4">{c.items.map((i) => <Skeleton key={i.productId} className="h-28" />)}</div></Loading>
              : (
                <ul className="mt-2">
                  <AnimatePresence initial={false}>
                    {c.lines.map((l) => (
                      <m.li key={l.productId} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden border-b border-line">
                        <div className="grid grid-cols-[88px_1fr] gap-x-4 gap-y-3 py-5 sm:grid-cols-[128px_1fr_auto]">
                          <Photo image={l.product?.product_images[0]} sizes="128px" className={`aspect-4/3 w-full rounded-control border border-line ${l.masalah ? 'opacity-50' : ''}`} />
                          <div className="min-w-0">
                            <h2 className="text-lg">{l.product ? <Link className="underline-offset-4 hover:underline" to={`/alat/${l.product.slug}`}>{l.product.name}</Link> : 'Alat tidak tersedia'}</h2>
                            {l.product && <p className="num text-muted">{formatRupiah(l.product.daily_price)} per hari</p>}
                            {l.masalah && <p role="alert" className="mt-1.5 flex items-start gap-1.5 font-medium text-bad"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />{l.masalah}</p>}
                          </div>
                          <div className="col-span-2 flex items-center justify-between gap-2 sm:col-span-1 sm:flex-col sm:items-end">
                            {l.product && <QtyStepper label={`Jumlah ${l.product.name}`} value={l.qty} max={l.kosong ?? 99} onChange={(n) => c.setQty(l.productId, n)} />}
                            <button type="button" onClick={() => c.remove(l.productId)} className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold underline-offset-4 hover:underline" aria-label={`Hapus ${l.product?.name ?? 'alat'}`}><Trash2 className="size-4" aria-hidden />Hapus</button>
                          </div>
                        </div>
                      </m.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
          </div>
          <aside className="num rounded-panel border border-ink bg-surface p-5 lg:sticky lg:top-24">
            <h2 className="text-xl">Estimasi</h2>
            <dl className="mt-2">
              <div className={baris}><dt>Sewa {c.total} unit{c.hari ? `, ${c.hari} hari` : ' per hari'}</dt><dd>{formatRupiah(c.subtotal)}</dd></div>
              <div className={baris}><dt>Deposit, dikembalikan</dt><dd>{formatRupiah(c.deposit)}</dd></div>
              <div className={`${baris} border-t border-ink text-lg font-bold`}><dt>Estimasi total</dt><dd><span key={c.subtotal + c.deposit} className="tick">{formatRupiah(c.subtotal + c.deposit)}</span></dd></div>
            </dl>
            <div className="mt-3">
              {c.hari
                ? <Button variant="primary" size="lg" className="w-full" disabled={!c.siap} onClick={() => void navigate('/checkout')}>Lanjut ke checkout</Button>
                : <Button variant="primary" size="lg" className="w-full" onClick={c.openDates}>Pilih tanggal sewa</Button>}
            </div>
            {c.lines.some((l) => l.masalah) && <p className="mt-3 text-sm font-medium text-bad">Perbaiki alat yang ditandai sebelum melanjutkan.</p>}
            <p className="mt-3 text-sm text-muted">Total akhir dihitung ulang saat pesanan dibuat.</p>
          </aside>
        </div>
      )}
    </main>
  )
}
