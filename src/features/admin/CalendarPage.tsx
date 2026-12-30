import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { geser, hariIni, selisih } from '../../lib/dates'
import { formatRentang, formatTanggal } from '../../lib/format'
import { LABEL_STATUS, LABEL_UNIT } from '../../lib/labels'
import { statusTampil } from '../bookings/queries'
import { cariTerdampak, useActiveBookings, useAdminProducts } from './queries'

const HARI = 14
const WARNA: Record<string, string> = {
  pending: 'border border-dashed border-ink bg-surface text-ink', paid: 'border border-ink bg-surface text-ink',
  confirmed: 'bg-ok text-white', ongoing: 'bg-ink text-white', telat: 'bg-bad text-white', terancam: 'border-2 border-bad bg-surface text-bad',
}

export default function CalendarPage() {
  const today = hariIni()
  const [awal, setAwal] = useState(() => geser(today, -3))
  const alat = useAdminProducts()
  const aktif = useActiveBookings()
  const akhir = geser(awal, HARI - 1)
  const tanggal = Array.from({ length: HARI }, (_, i) => geser(awal, i))
  const terancam = new Set(cariTerdampak(aktif.data ?? [], today).map((t) => `${t.berikutnya.id}|${t.serial}`))
  const error = alat.error ?? aktif.error

  const blok = (unitId: number) => (aktif.data ?? []).filter((b) => statusTampil(b) !== 'expired').flatMap((b) => {
    const item = b.booking_items.find((i) => i.unit_id === unitId)
    if (!item) return []
    const telat = b.status === 'ongoing' && b.end_date < today
    const sampai = telat ? today : b.end_date
    if (sampai < awal || b.start_date > akhir) return []
    const dari = Math.max(selisih(awal, b.start_date), 0), ke = Math.min(selisih(awal, sampai), HARI - 1)
    const jenis = telat ? 'telat' : terancam.has(`${b.id}|${item.units?.serial_number}`) ? 'terancam' : b.status
    const label = telat ? 'Telat' : jenis === 'terancam' ? 'Terancam' : LABEL_STATUS[b.status]
    return [{ b, dari, ke, jenis, label }]
  })

  return (
    <>
      <title>Kalender | Admin Sewa Kamera</title>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-3xl">Kalender sewa</h1><p className="num mt-1 text-muted">{formatRentang(awal, akhir)}</p></div>
        <div className="flex gap-2">
          <Button aria-label="14 hari sebelumnya" className="px-3" onClick={() => setAwal(geser(awal, -HARI))}><ChevronLeft className="size-5" aria-hidden /></Button>
          <Button onClick={() => setAwal(geser(today, -3))}>Hari ini</Button>
          <Button aria-label="14 hari berikutnya" className="px-3" onClick={() => setAwal(geser(awal, HARI))}><ChevronRight className="size-5" aria-hidden /></Button>
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Arti warna">
        {[['pending', 'Menunggu bayar'], ['paid', 'Sudah dibayar'], ['confirmed', 'Disetujui'], ['ongoing', 'Alat dibawa'], ['telat', 'Telat'], ['terancam', 'Terancam, unit belum kembali']].map(([k, v]) => <li key={k} className="flex items-center gap-2"><span aria-hidden className={`h-4 w-7 rounded-[4px] ${WARNA[k!]}`} />{v}</li>)}
      </ul>
      <div className="mt-5">
        {error ? <ErrorState error={error} onRetry={() => { void alat.refetch(); void aktif.refetch() }} />
          : !alat.data || !aktif.data ? <Loading label="Memuat kalender"><Skeleton className="h-[480px]" /></Loading>
          : !alat.data.some((p) => p.units.length) ? <EmptyState title="Belum ada unit">Tambahkan unit di halaman alat agar jadwalnya muncul.</EmptyState>
          : (
            <div className="num overflow-x-auto rounded-panel border border-line bg-surface" tabIndex={0} role="region" aria-label="Jadwal per unit">
              <div className="grid min-w-[880px] grid-cols-[148px_repeat(14,minmax(52px,1fr))] sm:grid-cols-[176px_repeat(14,minmax(52px,1fr))]">
                <div className="sticky left-0 z-20 border-r border-b border-line bg-surface px-3 py-2 text-sm font-semibold">Unit</div>
                {tanggal.map((t) => <div key={t} aria-current={t === today ? 'date' : undefined} className={`border-b border-line py-1.5 text-center text-sm leading-tight ${t === today ? 'bg-ink text-white' : ''}`}><span className="block">{formatTanggal(t, 'EEE')}</span><strong>{formatTanggal(t, 'd')}</strong></div>)}
                {alat.data.filter((p) => p.units.length).map((p) => (
                  <Fragment key={p.id}>
                    <div className="sticky left-0 col-span-full border-b border-line bg-sunk"><span className="sticky left-0 inline-block px-3 py-1 text-sm font-bold">{p.name}</span></div>
                    {p.units.map((u) => (
                      <Fragment key={u.id}>
                        <div className="sticky left-0 z-10 flex min-h-12 flex-col justify-center border-r border-b border-line bg-surface px-3 text-xs leading-tight sm:text-sm">{u.serial_number}{u.status !== 'available' && <span className="text-bad">{LABEL_UNIT[u.status]}</span>}</div>
                        <div className="relative col-span-14 grid grid-cols-subgrid border-b border-line">
                          {tanggal.map((t, i) => <span key={t} aria-hidden style={{ gridColumn: i + 1, gridRow: 1 }} className={`border-r border-line last:border-r-0 ${t === today ? 'bg-sunk' : ''}`} />)}
                          {blok(u.id).map(({ b, dari, ke, jenis, label }) => (
                            <Link key={b.id + awal} to={`/admin/pesanan/${b.id}`} title={`${b.code}, ${b.profiles?.full_name ?? ''}`}
                              aria-label={`${b.code}, ${b.profiles?.full_name ?? ''}, ${label}, ${formatRentang(b.start_date, b.end_date)}`}
                              style={{ gridColumn: `${dari + 1} / ${ke + 2}`, gridRow: 1, '--i': dari * 2 } as React.CSSProperties}
                              className={`block-in z-[1] m-1 flex min-h-10 min-w-0 flex-col justify-center overflow-hidden rounded-control px-2 text-xs leading-tight font-semibold hover:brightness-95 ${WARNA[jenis]}`}>
                              <span className="truncate">{label}</span><span className="truncate font-normal">{b.profiles?.full_name}</span>
                            </Link>
                          ))}
                        </div>
                      </Fragment>
                    ))}
                  </Fragment>
                ))}
              </div>
            </div>
          )}
      </div>
    </>
  )
}
