import { ArrowRight, ChevronDown } from 'lucide-react'
import { Link } from 'react-router'
import { ButtonLink, Button } from '../../components/ui/Button'
import { ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { pilihanCepat } from '../../lib/dates'
import { formatRupiah, formatTanggal } from '../../lib/format'
import { useRental } from '../cart/rental-context'
import { DateBar } from './DateBar'
import { ProductCard } from './ProductCard'
import { StockTag } from './StockTag'
import { useAvailability, useCategories, useProducts } from './queries'

// Potongan foto untuk rak. Lebar/tinggi asli dipakai supaya tata letak tidak bergeser.
// `skala` = tinggi alat dibanding tinggi rak (--rak), yang mengikuti tinggi layar.
const RAK = [
  { slug: 'canon-eos-r5', file: 'canon-eos-r5', w: 761, h: 560, skala: 0.66, multiply: true },
  { slug: 'sony-fe-24-70mm-gm', file: 'sony-24-70-gm', w: 308, h: 620, skala: 0.76 },
  { slug: 'softbox-kit-60x90', file: 'softbox-kit', w: 628, h: 1000, skala: 1, multiply: true },
  { slug: 'canon-ef-70-200mm-l', file: 'canon-ef-70-200', w: 852, h: 420, skala: 0.46, multiply: true },
  { slug: 'sony-fe-20mm-g', file: 'sony-20-g', w: 335, h: 520, skala: 0.52 },
]
const GAMBAR_KATEGORI: Record<string, string> = { kamera: 'fujifilm-x-t5', lensa: 'sony-20-g', lighting: 'falcon-eyes-flash', aksesori: 'zoom-h6' }
const CARA = [
  ['Pilih tanggal', 'Stok semua alat langsung menyesuaikan tanggal ambil dan kembali.'],
  ['Pesan dan bayar', 'Unit dikunci untukmu selama 2 jam sampai pembayaran selesai.'],
  ['Ambil di toko', 'Tunjukkan identitas asli. Kami mengecek alat bersamamu sebelum dibawa.'],
  ['Kembalikan', 'Deposit dikembalikan setelah alat dicek. Telat dihitung per hari.'],
] as const

const ATURAN = [
  ['Bagaimana lama sewa dihitung?', 'Selisih tanggal kembali dan tanggal ambil, minimal 1 hari. Ambil tanggal 10 dan kembali tanggal 12 dihitung 2 hari. Paling lama 30 hari.'],
  ['Kapan deposit dikembalikan?', 'Setelah alat kembali dan dicek di toko. Denda telat atau biaya kerusakan, bila ada, dicatat di rincian pesananmu.'],
  ['Kalau telat mengembalikan?', 'Dendanya sebesar tarif harian semua alat di pesanan, dikali jumlah hari telat.'],
  ['Bisa membatalkan pesanan?', 'Bisa, selama pesanan belum disetujui admin. Setelah disetujui, pembatalan hanya bisa dilakukan oleh admin.'],
  ['Kenapa alat yang kembali hari ini belum bisa disewa?', 'Unit dicek dulu setelah kembali, jadi baru bisa diambil penyewa lain mulai besoknya.'],
] as const

export default function HomePage() {
  const { start, end, openDates, setDates } = useRental()
  const produk = useProducts()
  const kategori = useCategories()
  const stok = useAvailability(start, end)
  const adaTanggal = Boolean(start && end)
  const cepat = pilihanCepat()
  const jumlahKosong = stok.data && produk.data?.filter((p) => (stok.data.get(p.id) ?? 0) > 0).length
  const tanggal = `${start}${end}`
  // Satu alat dari tiap kategori yang belum tampil di rak, lalu diisi sampai empat
  const sisaRak = (produk.data ?? []).filter((p) => !RAK.some((r) => r.slug === p.slug))
  const wakil = sisaRak.filter((p, i) => sisaRak.findIndex((x) => x.category_id === p.category_id) === i)
  const pilihan = [...wakil, ...sisaRak.filter((p) => !wakil.includes(p))].slice(0, 4)

  return (
    <main>
      <title>Sewa Kamera: kamera, lensa, dan lighting harian</title>
      <meta name="description" content="Pilih tanggal, lihat unit yang benar-benar kosong, lalu pesan kamera, lensa, lighting, dan aksesori per hari." />

      <section className="overflow-hidden">
        <div className="container-page grid items-center gap-5 pt-6 pb-5 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:pt-10 lg:pb-6">
          <div>
            <h1 className="text-[clamp(2rem,5vw,3.6rem)] leading-[1.02]">Sewa kamera, lensa, dan lighting per hari</h1>
            <p className="mt-3 max-w-[46ch] text-muted lg:mt-4 lg:text-lg">Pilih tanggalnya. Label di rak langsung menunjukkan unit yang masih kosong.</p>
          </div>
          {/* Kotak sewa: tingginya tetap sebelum dan sesudah tanggal dipilih, jadi rak di bawahnya tidak melompat */}
          <div className="rounded-panel border-2 border-ink bg-surface p-4 max-[400px]:p-2 lg:p-5">
            <div className="mb-3 grid grid-cols-3 gap-2" role="group" aria-label="Pilihan tanggal cepat">
              {cepat.map((c) => (
                <button key={c.label} type="button" aria-pressed={start === c.a && end === c.b} onClick={() => setDates(c.a, c.b)}
                  className="group min-h-13 rounded-control border border-control px-1 text-sm leading-tight font-semibold transition-colors duration-150 hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
                  {c.label}<span className="num block text-xs font-normal text-muted group-aria-pressed:text-line">{formatTanggal(c.a, c.a.slice(0, 7) === c.b.slice(0, 7) ? 'd' : 'd MMM')}–{formatTanggal(c.b, 'd MMM')}</span>
                </button>
              ))}
            </div>
            <DateBar />
            {adaTanggal
              ? <ButtonLink to="/katalog" variant="primary" size="lg" className="mt-3 w-full">Lihat alat kosong{jumlahKosong !== undefined && <span className="num font-normal">({jumlahKosong})</span>}</ButtonLink>
              : <Button variant="primary" size="lg" className="mt-3 w-full" onClick={openDates}>Pilih tanggal sewa</Button>}
          </div>
        </div>

        {/* Rak: label di bawahnya ikut berubah saat tanggal dipilih */}
        <div className="overflow-x-auto [scrollbar-width:none]">
          <div className="relative w-max min-w-full">
          {/* papan rak */}
          <span aria-hidden className="absolute inset-x-0 bottom-[132px] h-2.5 bg-ink" />
          <ul className="container-page relative flex [--rak:clamp(160px,100svh-650px,220px)] lg:[--rak:clamp(200px,100svh-525px,300px)] max-lg:max-w-none items-end gap-2 lg:justify-between" aria-label="Alat di rak">
            {RAK.map((r, i) => {
              const p = produk.data?.find((x) => x.slug === r.slug)
              if (produk.data && !p) return null
              return (
                <li key={r.slug} style={{ '--i': i, '--tinggi': r.skala } as React.CSSProperties} className="flex shrink-0 flex-col items-center lg:w-[212px]">
                  <Link to={`/alat/${r.slug}`} className="flex flex-col items-center" aria-label={p ? undefined : 'Memuat alat'}>
                    <img src={`/images/rak-${r.file}.webp`} width={r.w} height={r.h} alt="" fetchPriority={i === 1 ? 'high' : 'auto'}
                      className={`shelf-item h-[min(var(--rak),calc(var(--rak)*var(--tinggi)*1.3))] w-auto max-w-none lg:h-[calc(var(--rak)*var(--tinggi))] ${r.multiply ? 'mix-blend-multiply' : ''}`} />
                    <span className="h-2.5" aria-hidden />
                    <span className="hang hang-drop flex h-[132px] flex-col items-center">
                      <span className="h-5 w-0.5 bg-ink" aria-hidden />
                      <span className="flex w-[212px] flex-col items-center overflow-hidden rounded-control border border-ink bg-white pt-1.5 text-center">
                        <span className="mb-1 size-2.5 rounded-full border border-ink bg-bg" aria-hidden />
                        {p ? <>
                          <span className="line-clamp-1 px-1 text-[13px] leading-5 font-semibold">{p.name}</span>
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
              const isi = produk.data?.filter((p) => p.categories?.slug === k.slug)
              return (
                <li key={k.id}>
                  <Link to={`/katalog?kategori=${k.slug}`} className="group flex h-full flex-col overflow-hidden rounded-panel border border-line bg-surface transition-colors duration-150 hover:border-ink sm:flex-row sm:items-center">
                    <img src={`/images/alat/${GAMBAR_KATEGORI[k.slug] ?? 'canon-eos-r5'}-600.webp`} alt="" loading="lazy" width={600} height={450} className="aspect-4/3 w-full object-cover sm:w-28" />
                    <span className="p-3 sm:px-4"><strong className="block text-lg leading-tight">{k.name}</strong>{isi && isi.length > 0 && <span className="num mt-0.5 block text-sm text-muted">{isi.length} alat, mulai <span className="whitespace-nowrap">{formatRupiah(Math.min(...isi.map((p) => p.daily_price)))}</span></span>}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="container-page pt-12 lg:pt-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl lg:text-3xl">Alat pilihan</h2>
          <Link to="/katalog" className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Semua alat<ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        <div className="mt-6">
          {produk.isPending ? <Loading label="Memuat alat"><div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{[0, 1, 2, 3].map((n) => <Skeleton key={n} className="h-72" />)}</div></Loading>
            : produk.isError ? <ErrorState error={produk.error} onRetry={() => void produk.refetch()} />
            : <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{pilihan.map((p, i) => <ProductCard key={p.id} product={p} stok={stok} i={i + 3} />)}</div>}
        </div>
      </section>

      <section id="cara-sewa" className="mt-12 bg-ink py-12 text-white lg:mt-16 lg:py-16">
        <div className="container-page">
          <h2 className="text-2xl lg:text-3xl">Cara sewa</h2>
          <ol className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4">
            {CARA.map(([judul, isi], i) => (
              <li key={judul} className="flex gap-4 border-t border-control pt-4 lg:block">
                <span className="num block w-8 shrink-0 text-4xl leading-none font-bold lg:w-auto lg:text-5xl" aria-hidden>{i + 1}</span>
                <div>
                  <h3 className="text-lg lg:mt-4">{judul}</h3>
                  <p className="mt-1.5 text-line">{isi}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="aturan" className="container-page grid gap-x-14 gap-y-5 py-12 lg:grid-cols-[1fr_1.6fr] lg:py-16">
        <div>
          <h2 className="text-2xl lg:text-3xl">Yang sering ditanyakan sebelum sewa</h2>
          <p className="mt-3 max-w-[40ch] text-muted">Harga, deposit, dan spesifikasi tiap alat ada di halamannya.</p>
          <ButtonLink to="/katalog" className="mt-5">Buka katalog</ButtonLink>
        </div>
        <div className="border-t border-ink">
          {ATURAN.map(([tanya, jawab]) => (
            <details key={tanya} className="buka-halus group border-b border-line">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">{tanya}<ChevronDown className="size-5 shrink-0 transition-transform duration-150 group-open:rotate-180" aria-hidden /></summary>
              <p className="max-w-[65ch] pb-5 text-muted">{jawab}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}
