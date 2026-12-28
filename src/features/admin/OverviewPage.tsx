import { TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { LateBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { hariIni, hariTelat } from '../../lib/dates'
import { formatRupiah, formatTanggal } from '../../lib/format'
import { kelompokkan } from '../bookings/queries'
import { cariTerdampak, useActiveBookings, useRevenue, type AdminBooking } from './queries'

function Daftar({ judul, data, kosong }: { judul: string; data: AdminBooking[]; kosong: string }) {
  return (
    <section>
      <h2 className="text-xl">{judul} <span className="num text-muted">({data.length})</span></h2>
      {data.length === 0 ? <p className="mt-3 border-t border-line pt-3 text-muted">{kosong}</p> : (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {data.map((b) => {
            const telat = b.status === 'ongoing' ? hariTelat(b.end_date) : 0
            return (
              <li key={b.id}>
                <Link to={`/admin/pesanan/${b.id}`} className="block px-1 py-3 transition-colors duration-150 hover:bg-sunk">
                  <span className="flex flex-wrap items-center gap-2"><strong className="num">{b.code}</strong>{telat ? <LateBadge hari={telat} /> : <StatusBadge status={b.status} />}</span>
                  <span className="mt-1 block">{b.profiles?.full_name}</span>
                  <span className="block text-sm text-muted">{kelompokkan(b.booking_items).map((g) => `${g.qty} ${g.nama}`).join(', ')}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default function OverviewPage() {
  const aktif = useActiveBookings()
  const uang = useRevenue()
  const today = hariIni()
  const d = aktif.data ?? []
  const ambil = d.filter((b) => b.start_date <= today && b.end_date >= today && b.status === 'confirmed')
  const kembali = d.filter((b) => b.end_date === today && b.status === 'ongoing')
  const telat = d.filter((b) => b.status === 'ongoing' && b.end_date < today)
  const setuju = d.filter((b) => b.status === 'paid')
  const dampak = cariTerdampak(d, today)
  const angka: [string, string | number | undefined, boolean?][] = [
    ['Pengambilan hari ini', aktif.data && ambil.length], ['Pengembalian hari ini', aktif.data && kembali.length],
    ['Pesanan telat', aktif.data && telat.length, telat.length > 0], ['Pendapatan bulan ini', uang.data && formatRupiah(uang.data.total)],
  ]
  return (
    <>
      <title>Ringkasan | Admin Sewa Kamera</title>
      <h1 className="text-3xl">Ringkasan</h1>
      <p className="num mt-1 text-muted">{formatTanggal(today, 'EEEE, d MMMM yyyy')}</p>
      {(aktif.isError || uang.isError) && <div className="mt-6"><ErrorState error={aktif.error ?? uang.error} onRetry={() => { void aktif.refetch(); void uang.refetch() }} /></div>}
      <dl className="mt-6 grid grid-cols-2 border-y border-ink xl:grid-cols-[1fr_1fr_1fr_1.5fr]">
        {angka.map(([label, nilai, merah]) => (
          <div key={label} className="flex flex-col-reverse justify-end gap-1 py-4 pr-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className={`num text-2xl font-bold sm:text-3xl ${merah ? 'text-bad' : ''}`}>{nilai ?? <Skeleton className="h-9 w-16" />}</dd>
          </div>
        ))}
      </dl>
      {dampak.length > 0 && (
        <div role="alert" className="mt-6 rounded-panel border border-bad bg-surface p-4">
          <h2 className="flex items-center gap-2 text-lg text-bad"><TriangleAlert className="size-5" aria-hidden />Pesanan berikutnya terancam</h2>
          <ul className="mt-2 space-y-1.5">
            {dampak.map((t) => <li key={t.telat.id + t.berikutnya.id + t.serial}>Unit <strong>{t.serial}</strong> belum kembali dari <Link className="font-semibold underline underline-offset-4" to={`/admin/pesanan/${t.telat.id}`}>{t.telat.code}</Link>, padahal dipesan <Link className="font-semibold underline underline-offset-4" to={`/admin/pesanan/${t.berikutnya.id}`}>{t.berikutnya.code}</Link> mulai {formatTanggal(t.berikutnya.start_date)}.</li>)}
          </ul>
        </div>
      )}
      {aktif.isPending ? <Loading label="Memuat pesanan"><div className="mt-8 grid gap-8 lg:grid-cols-2"><Skeleton className="h-48" /><Skeleton className="h-48" /></div></Loading> : aktif.data && (
        <div className="mt-8 grid items-start gap-x-10 gap-y-8 lg:grid-cols-2">
          <Daftar judul="Siap diambil" data={ambil} kosong="Tidak ada pengambilan hari ini." />
          <Daftar judul="Kembali hari ini" data={kembali} kosong="Tidak ada pengembalian hari ini." />
          <Daftar judul="Telat kembali" data={telat} kosong="Semua alat kembali tepat waktu." />
          <Daftar judul="Menunggu persetujuan" data={setuju} kosong="Tidak ada pesanan yang menunggu." />
        </div>
      )}
    </>
  )
}
