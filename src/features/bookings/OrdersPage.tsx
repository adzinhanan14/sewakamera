import { ClipboardList } from 'lucide-react'
import { Link } from 'react-router'
import { ButtonLink } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { LateBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { hariTelat } from '../../lib/dates'
import { formatRentang, formatRupiah } from '../../lib/format'
import { FotoAlat } from './FotoAlat'
import { kelompokkan, statusTampil, useMyBookings, type Booking } from './queries'
import { formatSisa, useCountdown } from './useCountdown'

function Baris({ b }: { b: Booking }) {
  const sisa = useCountdown(b.expires_at, b.status === 'pending')
  const status = statusTampil(b)
  const telat = status === 'ongoing' ? hariTelat(b.end_date) : 0
  const alat = kelompokkan(b.booking_items)
  return (
    <li>
      <Link to={`/pesanan/${b.id}`} className="flex gap-4 rounded-panel border border-line bg-surface p-3 transition-colors duration-150 hover:border-ink sm:gap-5 sm:p-4">
        <FotoAlat productId={alat[0]?.productId} lain={alat.length - 1} className="w-20 self-start sm:w-28" />
        <span className="grid min-w-0 grow content-center gap-x-6 gap-y-1 sm:grid-cols-[1fr_auto]">
        <span className="flex flex-wrap items-center gap-2"><strong className="num">{b.code}</strong><StatusBadge status={status} />{telat > 0 && <LateBadge hari={telat} />}</span>
        <strong className="num max-sm:order-last sm:text-right">{formatRupiah(b.subtotal + b.deposit_total)}</strong>
        <span>{alat.map((g) => (g.qty > 1 ? `${g.qty} ${g.nama}` : g.nama)).join(', ')}</span>
        <span className="num text-muted sm:text-right">{formatRentang(b.start_date, b.end_date)}</span>
        {status === 'pending' && <span className="num font-semibold sm:col-span-2">Sisa waktu bayar {formatSisa(sisa)}</span>}
        </span>
      </Link>
    </li>
  )
}

export default function OrdersPage() {
  const q = useMyBookings()
  return (
    <main className="container-page py-8 lg:py-10">
      <title>Pesanan saya | Sewa Kamera</title>
      <h1 className="text-3xl lg:text-4xl">Pesanan saya</h1>
      <div className="mt-6">
        {q.isPending ? <Loading label="Memuat pesanan"><div className="space-y-3"><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div></Loading>
          : q.isError ? <ErrorState error={q.error} onRetry={() => void q.refetch()} />
          : q.data.length === 0 ? <EmptyState icon={<ClipboardList />} title="Belum ada pesanan" action={<ButtonLink to="/katalog" variant="primary">Lihat katalog</ButtonLink>}>Pesananmu akan muncul di sini setelah checkout.</EmptyState>
          : <ul className="space-y-3">{q.data.map((b) => <Baris key={b.id} b={b} />)}</ul>}
      </div>
    </main>
  )
}
