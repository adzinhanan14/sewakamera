import { TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { LateBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { hariIni, hariTelat } from '../../lib/dates'
import { formatRentang, formatRupiah, formatTanggal } from '../../lib/format'
import { kelompokkan } from '../bookings/queries'
import { cariTerdampak, useActiveBookings, useRevenue, type AdminBooking } from './queries'

function Daftar({ id, judul, data, kosong }: { id: string; judul: string; data: AdminBooking[]; kosong: string }) {
  return (
    <section id={id}>
      <h2 className="text-xl">{judul} <span className="num text-muted">({data.length})</span></h2>
      {data.length === 0 ? <p className="mt-3 border-t border-line pt-3 text-muted">{kosong}</p> : (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {data.map((b) => {
            const telat = b.status === 'ongoing' ? hariTelat(b.end_date) : 0
            return (
              <li key={b.id}>
                <Link to={`/admin/pesanan/${b.id}`} className="block px-1 py-3 transition-colors duration-150 hover:bg-sunk">
                  <span className="flex flex-wrap items-center gap-2"><strong className="num">{b.code}</strong>{telat ? <LateBadge hari={telat} /> : <StatusBadge status={b.status} />}</span>
                  <span className="mt-1 flex justify-between gap-3"><span>{b.profiles?.full_name}</span><span className="num shrink-0 text-sm text-muted">{formatRentang(b.start_date, b.end_date)}</span></span>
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
  // Yang menunggu tindakan admin ditaruh paling depan; angkanya menuju daftarnya
  const angka: [string, string, number | undefined, boolean?][] = [
    ['setuju', 'Perlu disetujui', aktif.data && setuju.length], ['telat', 'Pesanan telat', aktif.data && telat.length, telat.length > 0],
    ['ambil', 'Pengambilan hari ini', aktif.data && ambil.length], ['kembali', 'Pengembalian hari ini', aktif.data && kembali.length],
  ]
  return (
    <>
      <title>Ringkasan | Admin Sewa Kamera</title>
      <h1 className="text-3xl">Ringkasan</h1>
      <div className="num mt-1 flex flex-wrap justify-between gap-x-6 gap-y-1 text-muted"><p>{formatTanggal(today, 'EEEE, d MMMM yyyy')}</p><p>Pendapatan bulan ini <strong className="text-ink">{uang.data ? formatRupiah(uang.data.total) : '...'}</strong></p></div>
      {(aktif.isError || uang.isError) && <div className="mt-6"><ErrorState error={aktif.error ?? uang.error} onRetry={() => { void aktif.refetch(); void uang.refetch() }} /></div>}
      <ul className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {angka.map(([id, label, nilai, merah]) => (
          <li key={id}>
            <Link to={`#${id}`} className={`block h-full rounded-panel border bg-surface p-4 transition-colors duration-150 hover:border-ink ${merah ? 'border-bad' : 'border-line'}`}>
              <strong className={`num block text-3xl ${merah ? 'text-bad' : ''}`}>{nilai ?? <Skeleton className="h-9 w-10" />}</strong>
              <span className="mt-1 block text-sm text-muted">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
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
          <Daftar id="setuju" judul="Menunggu persetujuan" data={setuju} kosong="Tidak ada pesanan yang menunggu." />
          <Daftar id="telat" judul="Telat kembali" data={telat} kosong="Semua alat kembali tepat waktu." />
          <Daftar id="ambil" judul="Siap diambil" data={ambil} kosong="Tidak ada pengambilan hari ini." />
          <Daftar id="kembali" judul="Kembali hari ini" data={kembali} kosong="Tidak ada pengembalian hari ini." />
        </div>
      )}
    </>
  )
}
