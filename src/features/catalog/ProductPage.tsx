import { ArrowLeft, PackageX, ShoppingBag } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Photo } from '../../components/Photo'
import { QtyStepper } from '../../components/QtyStepper'
import { Button, ButtonLink } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { useToast } from '../../components/ui/toast-context'
import { hitungHariSewa } from '../../lib/dates'
import { formatRupiah } from '../../lib/format'
import { terbangKeKeranjang } from '../cart/fly'
import { useRental } from '../cart/rental-context'
import { DateBar } from './DateBar'
import { ProductCard } from './ProductCard'
import { StockTag } from './StockTag'
import { daftarSpesifikasi, useAvailability, useProducts, type Product } from './queries'

export default function ProductPage() {
  const { slug } = useParams()
  const produk = useProducts()
  const p = produk.data?.find((x) => x.slug === slug)
  return (
    <main className="container-page py-6 lg:py-8">
      <Link to="/katalog" className="mb-4 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"><ArrowLeft className="size-4" aria-hidden />Kembali ke katalog</Link>
      {produk.isPending ? <Loading label="Memuat alat"><div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]"><Skeleton className="aspect-4/3" /><Skeleton className="h-96" /></div></Loading>
        : produk.isError ? <ErrorState error={produk.error} onRetry={() => void produk.refetch()} />
        : p ? <><Detail key={p.id} p={p} /><Lainnya p={p} semua={produk.data} /></>
        : <EmptyState utama icon={<PackageX />} title="Alat tidak ditemukan" action={<ButtonLink to="/katalog" variant="primary">Lihat katalog</ButtonLink>}>Alat ini sudah tidak disewakan atau alamatnya salah.</EmptyState>}
    </main>
  )
}

function Lainnya({ p, semua }: { p: Product; semua: Product[] }) {
  const { start, end } = useRental()
  const stok = useAvailability(start, end)
  const daftar = semua.filter((x) => x.id !== p.id && x.category_id === p.category_id).slice(0, 3)
  if (!daftar.length) return null
  return (
    <section className="mt-12 border-t border-line pt-8 lg:mt-16">
      <h2 className="text-2xl">{p.categories?.name ?? 'Alat'} lainnya</h2>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 max-lg:[&>*:nth-child(3)]:hidden lg:grid-cols-3">{daftar.map((x, i) => <ProductCard key={x.id} product={x} stok={stok} i={i + 3} />)}</div>
    </section>
  )
}

function Detail({ p }: { p: Product }) {
  const { start, end, items, add, openDates } = useRental()
  const toast = useToast()
  const stok = useAvailability(start, end)
  const [aktif, setAktif] = useState(0)
  const [qty, setQty] = useState(1)
  const foto = useRef<HTMLDivElement>(null)

  const adaTanggal = Boolean(start && end)
  const kosong = stok.data?.get(p.id) ?? 0
  const diKeranjang = items.find((i) => i.productId === p.id)?.qty ?? 0
  const sisa = Math.max(kosong - diKeranjang, 0)
  const jumlah = Math.min(qty, Math.max(sisa, 1))
  const hari = adaTanggal ? hitungHariSewa(start!, end!) : 0
  const gambar = p.product_images[aktif]
  const baris = 'flex justify-between gap-4 py-2'

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.3fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-12">
      <title>{`Sewa ${p.name} | Sewa Kamera`}</title>
      <meta name="description" content={p.description} />
      <div>
        <div ref={foto} className="overflow-hidden rounded-panel border border-line bg-white">
          <Photo key={gambar?.id} image={gambar} priority sizes="(min-width: 1024px) 640px, 94vw" className="aspect-4/3 w-full" style={{ viewTransitionName: 'foto-alat' }} />
        </div>
        {p.product_images.length > 1 && (
          <ul className="mt-3 flex gap-3" aria-label="Pilih foto">
            {p.product_images.map((g, i) => (
              <li key={g.id}>
                <button type="button" aria-pressed={i === aktif} aria-label={`Foto ${i + 1}: ${g.alt}`} onClick={() => setAktif(i)}
                  className="block overflow-hidden rounded-control border-2 border-line transition-colors duration-150 hover:border-control aria-pressed:border-ink">
                  <Photo image={{ ...g, alt: '' }} sizes="96px" className="h-[68px] w-24" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="lg:sticky lg:top-24 lg:row-span-2">
        <div>
          <h1 className="text-3xl lg:text-4xl">{p.name}</h1>
          <p className="mt-1 text-muted">{p.brand}</p>
          <p className="mt-4 max-w-prose">{p.description}</p>
          <p className="num mt-5"><strong className="text-3xl">{formatRupiah(p.daily_price)}</strong> <span className="text-muted">per hari</span></p>

          <div className="mt-6 rounded-panel border border-line bg-surface p-4 sm:p-5">
            <DateBar />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <StockTag productId={p.id} stok={stok} adaTanggal={adaTanggal} tanggal={`${start}${end}`} />
              {adaTanggal && sisa > 0 && <QtyStepper label="Jumlah unit" value={jumlah} max={sisa} onChange={setQty} />}
            </div>
            {adaTanggal && (
              <dl className="num mt-4 divide-y divide-line border-t border-line">
                <div className={baris}><dt>Sewa {jumlah} unit, {hari} hari</dt><dd>{formatRupiah(p.daily_price * jumlah * hari)}</dd></div>
                <div className={baris}><dt>Deposit, dikembalikan</dt><dd>{formatRupiah(p.deposit * jumlah)}</dd></div>
                <div className={`${baris} text-lg font-bold`}><dt>Estimasi total</dt><dd><span key={jumlah * hari} className="tick">{formatRupiah((p.daily_price * hari + p.deposit) * jumlah)}</span></dd></div>
              </dl>
            )}
            {/* Di HP tombol ini menempel di bawah layar supaya tidak perlu dicari. */}
            <div data-bar-bawah className="flex items-center gap-4 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-30 max-lg:border-t max-lg:border-line max-lg:bg-surface max-lg:px-4 max-lg:pt-3 max-lg:pb-[max(12px,env(safe-area-inset-bottom))] lg:mt-4">
              <p className="num shrink-0 leading-tight lg:hidden"><strong className="block text-lg">{formatRupiah(p.daily_price * (adaTanggal ? jumlah * hari : 1))}</strong><span className="text-sm text-muted">{adaTanggal ? `sewa ${hari} hari` : 'per hari'}</span></p>
              {!adaTanggal ? <Button variant="primary" size="lg" className="w-full min-w-0 px-3 max-sm:text-base" onClick={openDates}>Pilih tanggal sewa</Button> : (
                <Button variant="primary" size="lg" className="w-full min-w-0 px-3 max-sm:text-base" disabled={!stok.data || sisa < 1} onClick={() => {
                  add(p.id, jumlah); setQty(1)
                  terbangKeKeranjang(foto.current?.querySelector('img'))
                  toast(`${jumlah} ${p.name} masuk ke keranjang`)
                }}><ShoppingBag className="size-5 shrink-0 max-sm:hidden" aria-hidden />Tambah ke keranjang</Button>
              )}
            </div>
            <div className="mt-3 space-y-3 empty:hidden">
              {stok.data && kosong === 0 && <p className="text-bad">Semua unit sudah dipesan untuk tanggal ini. Coba tanggal lain.</p>}
              {diKeranjang > 0 && <p className="text-muted">{diKeranjang} unit sudah ada di <Link className="font-semibold text-ink underline underline-offset-4" to="/keranjang">keranjang</Link>.</p>}
              {stok.isError && <Button onClick={() => void stok.refetch()}>Cek stok lagi</Button>}
            </div>
          </div>
        </div>
      </div>
      <section>
        <h2 className="text-xl">Spesifikasi</h2>
        <dl className="mt-3 divide-y divide-line border-y border-line">
          {daftarSpesifikasi(p.specs).map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(110px,1fr)_2fr] gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}
        </dl>
      </section>
    </div>
  )
}
