import { ArrowLeft, FileX } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { LateBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { useToast } from '../../components/ui/toast-context'
import { hariTelat } from '../../lib/dates'
import { pesanError } from '../../lib/errors'
import { formatRentang, formatRupiah, formatTanggal, formatWaktu } from '../../lib/format'
import { OrderSummary } from './OrderSummary'
import { OrderTrack } from './OrderTrack'
import { statusTampil, tarifHarian, useBooking, useBookingAction, type Booking } from './queries'
import { formatSisa, useCountdown } from './useCountdown'

export default function OrderPage() {
  const { id = '' } = useParams()
  const q = useBooking(id)
  return (
    <main className="container-page py-6 lg:py-8">
      <Link to="/pesanan" className="mb-4 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"><ArrowLeft className="size-4" aria-hidden />Semua pesanan</Link>
      {q.isPending ? <Loading label="Memuat pesanan"><Skeleton className="h-10 w-64" /><Skeleton className="mt-6 h-96" /></Loading>
        : q.isError ? <ErrorState error={q.error} onRetry={() => void q.refetch()} />
        : q.data ? <Detail b={q.data} />
        : <EmptyState utama icon={<FileX />} title="Pesanan tidak ditemukan" action={<ButtonLink to="/pesanan">Lihat pesanan saya</ButtonLink>}>Alamatnya salah atau pesanan ini milik akun lain.</EmptyState>}
    </main>
  )
}

const KETERANGAN = {
  paid: 'Pembayaran diterima. Tunggu admin menyetujui pesananmu.',
  confirmed: 'Pesanan disetujui. Ambil alat di toko sambil menunjukkan identitas asli.',
  completed: 'Alat sudah kembali dan pesanan selesai.',
  cancelled: 'Pesanan ini dibatalkan dan unitnya sudah dilepas.',
  expired: 'Batas bayar 2 jam sudah lewat, jadi unitnya dilepas. Buat pesanan baru bila masih perlu.',
}

function Detail({ b }: { b: Booking }) {
  const toast = useToast()
  const bayar = useBookingAction('simulate_payment')
  const batal = useBookingAction('cancel_booking')
  const [konfirmasi, setKonfirmasi] = useState(false)
  const sisa = useCountdown(b.expires_at, b.status === 'pending')
  const status = statusTampil(b)
  const telat = status === 'ongoing' ? hariTelat(b.end_date) : 0
  const berhenti = status === 'cancelled' || status === 'expired'
  const bisaBatal = status === 'pending' || status === 'paid'

  return (
    <>
      <title>{`Pesanan ${b.code} | Sewa Kamera`}</title>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="num text-3xl">{b.code}</h1>
        <StatusBadge status={status} />{telat > 0 && <LateBadge hari={telat} />}
      </div>
      <p className="num mt-2 text-lg">{formatRentang(b.start_date, b.end_date)}, {b.days} hari</p>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-8">
          {!berhenti && <section className="rounded-panel border border-line bg-surface p-5"><h2 className="sr-only">Status</h2><OrderTrack status={status} /></section>}
          <section>
            <h2 className="mb-3 text-xl">Rincian</h2>
            <OrderSummary b={b} />
          </section>
          {(b.customer_note || b.admin_note) && (
            <section className="space-y-3">
              {b.customer_note && <div><h2 className="text-base">Catatanmu</h2><p className="whitespace-pre-line text-muted">{b.customer_note}</p></div>}
              {b.admin_note && <div><h2 className="text-base">Catatan admin</h2><p className="whitespace-pre-line text-muted">{b.admin_note}</p></div>}
            </section>
          )}
        </div>

        <aside className="space-y-4 rounded-panel border border-ink bg-surface p-5 lg:sticky lg:top-24">
          {status === 'pending' && <>
            <div>
              <h2 className="text-base">Sisa waktu bayar</h2>
              <p className="num text-4xl font-bold" role="timer">{formatSisa(sisa)}</p>
              <p className="num text-sm text-muted">Sampai {formatWaktu(b.expires_at)}</p>
            </div>
            <Button variant="primary" size="lg" className="w-full" loading={bayar.isPending} onClick={() => bayar.mutate(b.id, {
              onSuccess: () => toast('Pembayaran simulasi berhasil'), onError: (e) => toast(pesanError(e), 'gagal'),
            })}>Simulasi pembayaran</Button>
            <p className="text-sm text-muted">Ini hanya simulasi. Tidak ada uang yang dipindahkan dan tidak ada data kartu yang diminta.</p>
          </>}
          {status === 'ongoing' && <>
            <h2 className="text-lg">{telat ? 'Segera kembalikan alat' : `Kembalikan paling lambat ${formatTanggal(b.end_date)}`}</h2>
            <p>{telat ? <>Perkiraan denda sampai hari ini <strong className="num text-bad">{formatRupiah(telat * tarifHarian(b))}</strong>.</> : <>Telat dikenai <strong className="num">{formatRupiah(tarifHarian(b))}</strong> per hari.</>}</p>
          </>}
          {status in KETERANGAN && <p className="font-medium">{KETERANGAN[status as keyof typeof KETERANGAN]}</p>}
          {berhenti && <ButtonLink to="/katalog" variant="primary">Pesan lagi</ButtonLink>}
          {bisaBatal && <Button variant="danger" className="w-full" onClick={() => setKonfirmasi(true)}>Batalkan pesanan</Button>}
          <p className="num border-t border-line pt-3 text-sm text-muted">Dibuat {formatWaktu(b.created_at)}</p>
        </aside>
      </div>

      <Dialog open={konfirmasi} onClose={() => setKonfirmasi(false)} title="Batalkan pesanan?" footer={<>
        <Button onClick={() => setKonfirmasi(false)}>Tetap simpan</Button>
        <Button variant="danger" loading={batal.isPending} onClick={() => batal.mutate(b.id, {
          onSuccess: () => toast('Pesanan dibatalkan'), onError: (e) => toast(pesanError(e), 'gagal'), onSettled: () => setKonfirmasi(false),
        })}>Batalkan pesanan</Button>
      </>}>
        <p className="max-w-prose">Unit di pesanan {b.code} akan dilepas dan bisa dipesan orang lain. Pembatalan tidak bisa diurungkan.</p>
      </Dialog>
    </>
  )
}
