import { ClipboardList, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Field'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { LateBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { hariTelat } from '../../lib/dates'
import { formatRentang, formatRupiah } from '../../lib/format'
import { LABEL_STATUS } from '../../lib/labels'
import { statusTampil } from '../bookings/queries'
import { useAdminBookings } from './queries'

export default function AdminOrdersPage() {
  const q = useAdminBookings()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const cari = params.get('q') ?? ''
  const ubah = (k: string, v: string) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n }, { replace: true })
  const data = (q.data ?? []).filter((b) => (!status || statusTampil(b) === status) && (!cari || b.code.toLowerCase().includes(cari.toLowerCase())))
  return (
    <>
      <title>Pesanan | Admin Sewa Kamera</title>
      <h1 className="text-3xl">Pesanan</h1>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-56">
          <Select label="Status" value={status} onChange={(e) => ubah('status', e.target.value)}>
            <option value="">Semua status</option>
            {Object.entries(LABEL_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </div>
        <label className="relative grow sm:max-w-xs"><span className="mb-1.5 block text-sm font-semibold">Kode pesanan</span>
          <Search className="pointer-events-none absolute bottom-3 left-3 size-5 text-muted" aria-hidden />
          <input type="search" defaultValue={cari} onChange={(e) => ubah('q', e.target.value.trim())} placeholder="SK-" className="min-h-11 w-full rounded-control border border-control bg-surface pr-3 pl-10 placeholder:text-muted hover:border-ink" />
        </label>
      </div>
      <div className="mt-6">
        {q.isPending ? <Loading label="Memuat pesanan"><div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div></Loading>
          : q.isError ? <ErrorState error={q.error} onRetry={() => void q.refetch()} />
          : data.length === 0 ? <EmptyState icon={<ClipboardList />} title={status || cari ? 'Tidak ada pesanan yang cocok' : 'Belum ada pesanan'} action={(status || cari) && <Button onClick={() => setParams({}, { replace: true })}>Hapus filter</Button>} />
          : (
            <div role="table" aria-label="Daftar pesanan" className="num">
              <div role="row" className="hidden grid-cols-[130px_1.2fr_1.3fr_1fr_1.1fr] gap-4 border-b border-ink pb-2 text-sm font-semibold md:grid">
                {['Kode', 'Penyewa', 'Tanggal', 'Total', 'Status'].map((h) => <span role="columnheader" key={h}>{h}</span>)}
              </div>
              {data.map((b) => {
                const s = statusTampil(b), telat = s === 'ongoing' ? hariTelat(b.end_date) : 0
                return (
                  <div role="row" key={b.id} className="relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-b border-line py-3.5 transition-colors duration-150 hover:bg-sunk md:grid-cols-[130px_1.2fr_1.3fr_1fr_1.1fr]">
                    <span role="cell"><Link className="font-bold after:absolute after:inset-0" to={`/admin/pesanan/${b.id}`}>{b.code}</Link></span>
                    <span role="cell" className="max-md:order-3">{b.profiles?.full_name || 'Tanpa nama'}</span>
                    <span role="cell" className="max-md:order-5 max-md:col-span-2 max-md:text-muted">{formatRentang(b.start_date, b.end_date)}</span>
                    <span role="cell" className="max-md:order-4 max-md:text-right">{formatRupiah(b.subtotal + b.deposit_total)}</span>
                    <span role="cell" className="flex flex-wrap gap-1.5 max-md:order-2 max-md:justify-end">{telat ? <LateBadge hari={telat} /> : <StatusBadge status={s} />}</span>
                  </div>
                )
              })}
            </div>
          )}
        {q.data?.length === 500 && <p className="mt-4 text-sm text-muted">Menampilkan 500 pesanan terbaru.</p>}
      </div>
    </>
  )
}
