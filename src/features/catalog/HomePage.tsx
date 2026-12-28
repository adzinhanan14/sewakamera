import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { ButtonLink, Button } from '../../components/ui/Button'
import { ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { formatRupiah } from '../../lib/format'
import { useRental } from '../cart/rental-context'
import { DateBar } from './DateBar'
import { ProductCard } from './ProductCard'
import { StockTag } from './StockTag'
import { useAvailability, useCategories, useProducts } from './queries'

// Potongan foto untuk rak. Lebar/tinggi asli dipakai supaya tata letak tidak bergeser.
const RAK = [
  { slug: 'softbox-kit-60x90', file: 'softbox-kit', w: 628, h: 1000, tinggi: 'h-[212px] lg:h-[300px]', multiply: true },
  { slug: 'canon-eos-r5', file: 'canon-eos-r5', w: 761, h: 560, tinggi: 'h-[150px] lg:h-[180px]', multiply: true },
  { slug: 'sony-fe-24-70mm-gm', file: 'sony-24-70-gm', w: 308, h: 620, tinggi: 'h-[164px] lg:h-[216px]' },
  { slug: 'canon-ef-70-200mm-l', file: 'canon-ef-70-200', w: 852, h: 420, tinggi: 'h-[112px] lg:h-[124px]', multiply: true },
  { slug: 'sony-fe-20mm-g', file: 'sony-20-g', w: 335, h: 520, tinggi: 'h-[112px] lg:h-[146px]' },
]
const GAMBAR_KATEGORI: Record<string, string> = { kamera: 'fujifilm-x-t5', lensa: 'sony-20-g', lighting: 'falcon-eyes-flash', aksesori: 'zoom-h6' }
const CARA = [
  ['Pilih tanggal', 'Stok semua alat langsung menyesuaikan tanggal ambil dan kembali.'],
  ['Pesan dan bayar', 'Unit dikunci untukmu selama 2 jam sampai pembayaran selesai.'],
  ['Ambil di toko', 'Tunjukkan identitas asli. Kami mengecek alat bersamamu sebelum dibawa.'],
  ['Kembalikan', 'Deposit dikembalikan setelah alat dicek. Telat dihitung per hari.'],
] as const

export default function HomePage() {
  const { start, end, openDates } = useRental()
  const produk = useProducts()
  const kategori = useCategories()
  const stok = useAvailability(start, end)
  const adaTanggal = Boolean(start && end)
  const tanggal = `${start}${end}`
  const pilihan = (produk.data ?? []).filter((p) => p.categories?.slug === 'kamera').slice(0, 3)

  return (
    <main>
      <title>Sewa Kamera: kamera, lensa, dan lighting harian</title>
      <meta name="description" content="Pilih tanggal, lihat unit yang benar-benar kosong, lalu pesan kamera, lensa, lighting, dan aksesori per hari." />

      <section className="overflow-hidden">
        <div className="container-page grid items-end gap-6 pt-8 pb-6 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:pt-14 lg:pb-10">
          <h1 className="text-[clamp(2rem,5.4vw,3.9rem)] leading-[1.02]">Pilih tanggalnya, lihat alat yang masih kosong</h1>
          <div>
            <DateBar besar />
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
              {adaTanggal
                ? <ButtonLink to="/katalog" variant="primary" size="lg">Lihat alat kosong</ButtonLink>
                : <Button variant="primary" size="lg" onClick={openDates}>Pilih tanggal sewa</Button>}
              <Link to="/katalog" className="font-semibold underline underline-offset-4">Lihat semua alat</Link>
            </div>
          </div>
        </div>

        {/* Rak: label di bawahnya ikut berubah saat tanggal dipilih */}
        <div className="overflow-x-auto [scrollbar-width:none]">
          <div className="relative w-max min-w-full">
          {/* papan rak */}
          <span aria-hidden className="absolute inset-x-0 bottom-[132px] h-2.5 bg-ink" />
          <ul className="container-page relative flex max-lg:max-w-none items-end gap-2 lg:justify-between" aria-label="Alat di rak">
            {RAK.map((r, i) => {
              const p = produk.data?.find((x) => x.slug === r.slug)
              if (produk.data && !p) return null
              return (
                <li key={r.slug} style={{ '--i': i } as React.CSSProperties} className="flex shrink-0 flex-col items-center">
                  <Link to={`/alat/${r.slug}`} className="flex flex-col items-center" aria-label={p ? undefined : 'Memuat alat'}>
                    <img src={`/images/rak-${r.file}.webp`} width={r.w} height={r.h} alt="" fetchPriority={i === 1 ? 'high' : 'auto'}
                      className={`shelf-item w-auto px-4 lg:px-1 ${r.tinggi} ${r.multiply ? 'mix-blend-multiply' : ''}`} />
                    <span className="h-2.5" aria-hidden />
                    <span className="hang hang-drop flex h-[132px] flex-col items-center">
                      <span className="h-5 w-0.5 bg-ink" aria-hidden />
                      <span className="flex w-[180px] flex-col items-center overflow-hidden rounded-control border border-ink bg-white pt-1.5 text-center">
                        <span className="mb-1 size-2.5 rounded-full border border-ink bg-bg" aria-hidden />
                        {p ? <>
                          <span className="line-clamp-1 px-2 text-sm font-semibold">{p.name}</span>
                          <span className="num mb-1.5 text-sm">{formatRupiah(p.daily_price)} per hari</span>
                          <StockTag productId={p.id} stok={stok} adaTanggal={adaTanggal} tanggal={tanggal} i={i * 2} polos />
                        </> : <Skeleton className="h-[70px] w-full" />}
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
          </div>
        </div>
      </section>

      <section className="container-page pt-12 lg:pt-16">
        <h2 className="text-2xl lg:text-3xl">Cari menurut kategori</h2>
        {kategori.isError ? <div className="mt-6"><ErrorState error={kategori.error} onRetry={() => void kategori.refetch()} /></div> : (
          <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            {kategori.isPending && Array.from({ length: 4 }, (_, i) => <li key={i}><Skeleton className="h-24" /></li>)}
            {kategori.data?.map((k) => {
              const n = produk.data?.filter((p) => p.categories?.slug === k.slug).length
              return (
                <li key={k.id}>
                  <Link to={`/katalog?kategori=${k.slug}`} className="group flex h-full flex-col overflow-hidden rounded-panel border border-line bg-surface transition-colors duration-150 hover:border-ink sm:flex-row sm:items-center">
                    <img src={`/images/alat/${GAMBAR_KATEGORI[k.slug] ?? 'canon-eos-r5'}-600.webp`} alt="" loading="lazy" width={600} height={450} className="aspect-4/3 w-full object-cover sm:w-28" />
                    <span className="p-3 sm:px-4"><strong className="block text-lg leading-tight">{k.name}</strong>{n !== undefined && <span className="num text-sm text-muted">{n} alat</span>}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="container-page pt-12 lg:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl lg:text-3xl">Kamera pilihan</h2>
          <Link to="/katalog?kategori=kamera" className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4">Semua kamera<ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        <div className="mt-6">
          {produk.isPending ? <Loading label="Memuat alat"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-80" /><Skeleton className="h-80" /><Skeleton className="h-80" /></div></Loading>
            : produk.isError ? <ErrorState error={produk.error} onRetry={() => void produk.refetch()} />
            : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{pilihan.map((p, i) => <ProductCard key={p.id} product={p} stok={stok} i={i + 3} />)}</div>}
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <h2 className="text-2xl lg:text-3xl">Cara sewa</h2>
        <ol className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {CARA.map(([judul, isi], i) => (
            <li key={judul} className="border-t-2 border-ink pt-4">
              <h3 className="text-lg"><span className="num">{i + 1}.</span> {judul}</h3>
              <p className="mt-1.5 text-muted">{isi}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
