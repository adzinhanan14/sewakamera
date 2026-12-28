import { CalendarSearch, SearchX, SlidersHorizontal, Search } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Select } from '../../components/ui/Field'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { rentangValid } from '../../lib/dates'
import { useRental } from '../cart/rental-context'
import { DateBar } from './DateBar'
import { ProductCard } from './ProductCard'
import { saring, type Urutan } from './filter'
import { useAvailability, useCategories, useProducts } from './queries'

const URUTAN: Record<Urutan, string> = { pilihan: 'Urutan toko', termurah: 'Harga termurah', termahal: 'Harga termahal' }

export default function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const { start, end, setDates, openDates } = useRental()
  const [panel, setPanel] = useState(false)
  const pertama = useRef(true)

  const q = params.get('q') ?? ''
  const kategori = params.get('kategori') ?? ''
  const urutRaw = params.get('urut') ?? ''
  const urut: Urutan = urutRaw in URUTAN ? (urutRaw as Urutan) : 'pilihan'
  const [ketik, setKetik] = useState(q)
  const input = useRef<HTMLInputElement>(null)

  const ubah = (isi: Record<string, string>) => setParams((lama) => {
    const p = new URLSearchParams(lama)
    for (const [k, v] of Object.entries(isi)) if (v) p.set(k, v); else p.delete(k)
    return p
  }, { replace: true, preventScrollReset: true })

  // Tanggal di URL menang saat halaman dibuka atau tombol kembali ditekan...
  useEffect(() => {
    const a = params.get('ambil'), b = params.get('kembali')
    if (rentangValid(a, b)) setDates(a!, b!)
    else if (start && end) ubah({ ambil: start, kembali: end })
    if (document.activeElement !== input.current) setKetik(params.get('q') ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])
  // ...sedangkan tanggal yang dipilih pengguna ditulis ke URL.
  useEffect(() => {
    if (pertama.current) { pertama.current = false; return }
    if (start && end) ubah({ ambil: start, kembali: end })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, end])

  const produk = useProducts()
  const daftarKategori = useCategories()
  const stok = useAvailability(start, end)
  const hasil = useMemo(() => saring(produk.data ?? [], { q, kategori, urut }), [produk.data, q, kategori, urut])
  const adaFilter = Boolean(q || kategori)
  const reset = () => { setKetik(''); ubah({ q: '', kategori: '', urut: '' }) }

  const pilihKategori = (
    <fieldset>
      <legend className="sr-only">Kategori</legend>
      <div className="flex flex-wrap gap-2">
        {[{ slug: '', name: 'Semua' }, ...(daftarKategori.data ?? [])].map((k) => (
          <button key={k.slug} type="button" aria-pressed={kategori === k.slug} onClick={() => ubah({ kategori: k.slug })}
            className="min-h-11 rounded-control border border-control bg-surface px-4 font-semibold transition-colors duration-150 hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">{k.name}</button>
        ))}
      </div>
    </fieldset>
  )
  const pilihUrutan = (label: string) => (
    <Select label={label} value={urut} onChange={(e) => ubah({ urut: e.target.value === 'pilihan' ? '' : e.target.value })}>
      {Object.entries(URUTAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </Select>
  )

  return (
    <main>
      <title>Katalog alat | Sewa Kamera</title>
      <meta name="description" content="Cari kamera, lensa, lighting, dan aksesori. Ketersediaan mengikuti tanggal sewamu." />
      <div className="container-page pt-8"><h1 className="text-3xl lg:text-4xl">Katalog alat</h1></div>

      <div className="sticky top-16 z-30 mt-4 border-b border-line bg-bg py-3">
        <div className="container-page flex flex-wrap gap-3">
          <div className="w-full md:w-[400px]"><DateBar /></div>
          <div className="relative min-w-0 grow">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input ref={input} type="search" value={ketik} aria-label="Cari nama atau merek" placeholder="Cari nama atau merek"
              onChange={(e) => { setKetik(e.target.value); ubah({ q: e.target.value.trim() }) }}
              className="h-full min-h-12 w-full rounded-panel border border-control bg-surface pr-3 pl-10 placeholder:text-muted hover:border-ink" />
          </div>
          <Button className="min-h-12 md:hidden" onClick={() => setPanel(true)}><SlidersHorizontal className="size-5" aria-hidden />Filter{kategori && ' (1)'}</Button>
        </div>
      </div>

      <div className="container-page py-6">
        <div className="mb-6 hidden items-end justify-between gap-6 md:flex">{pilihKategori}<div className="w-52">{pilihUrutan('Urutkan')}</div></div>

        {!start && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-panel border border-ink bg-surface p-4">
            <p className="flex items-center gap-3 font-medium"><CalendarSearch className="size-6 shrink-0" aria-hidden />Pilih tanggal sewa untuk melihat unit yang kosong.</p>
            <Button variant="primary" onClick={openDates}>Pilih tanggal sewa</Button>
          </div>
        )}
        {stok.isError && <div className="mb-6"><ErrorState title="Stok gagal dimuat" error={stok.error} onRetry={() => void stok.refetch()} /></div>}

        {produk.isPending ? (
          <Loading label="Memuat katalog"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[380px]" />)}</div></Loading>
        ) : produk.isError ? <ErrorState error={produk.error} onRetry={() => void produk.refetch()} /> : (
          <>
            <p className="num mb-4 text-muted" role="status">{hasil.length} alat</p>
            {hasil.length === 0 ? (
              <EmptyState icon={<SearchX />} title={adaFilter ? 'Tidak ada alat yang cocok' : 'Belum ada alat'} action={adaFilter && <Button onClick={reset}>Hapus pencarian dan filter</Button>}>
                {adaFilter ? 'Coba kata yang lebih pendek, misalnya hanya mereknya.' : 'Alat akan muncul di sini setelah ditambahkan admin.'}
              </EmptyState>
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout" initial={false}>
                  {hasil.map((p, i) => (
                    <m.li key={p.id} layout="position" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.2, layout: { duration: 0.32, ease: [0.2, 0.8, 0.2, 1] } }}>
                      <ProductCard product={p} stok={stok} i={i} />
                    </m.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </>
        )}
      </div>

      <Dialog open={panel} onClose={() => setPanel(false)} title="Filter dan urutan"
        footer={<><Button onClick={reset}>Hapus filter</Button><Button variant="primary" onClick={() => setPanel(false)}>Lihat {hasil.length} alat</Button></>}>
        <div className="space-y-5">{pilihKategori}{pilihUrutan('Urutkan')}</div>
      </Dialog>
    </main>
  )
}
