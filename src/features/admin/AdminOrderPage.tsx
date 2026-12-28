import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, FileX, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useParams } from 'react-router'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Input, Textarea } from '../../components/ui/Field'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { LateBadge, StatusBadge } from '../../components/ui/StatusBadge'
import { useToast } from '../../components/ui/toast-context'
import { hariIni, hariTelat } from '../../lib/dates'
import { pesanError } from '../../lib/errors'
import { formatRentang, formatRupiah, formatTanggal, formatWaktu } from '../../lib/format'
import { supabase } from '../../lib/supabase'
import { OrderSummary } from '../bookings/OrderSummary'
import { OrderTrack } from '../bookings/OrderTrack'
import { statusTampil, tarifHarian, useBookingAction } from '../bookings/queries'
import { cariTerdampak, useActiveBookings, useAdminBooking, type AdminBooking } from './queries'

export default function AdminOrderPage() {
  const { id = '' } = useParams()
  const q = useAdminBooking(id)
  return (
    <>
      <Link to="/admin/pesanan" className="mb-3 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"><ArrowLeft className="size-4" aria-hidden />Semua pesanan</Link>
      {q.isPending ? <Loading label="Memuat pesanan"><Skeleton className="h-10 w-64" /><Skeleton className="mt-6 h-96" /></Loading>
        : q.isError ? <ErrorState error={q.error} onRetry={() => void q.refetch()} />
        : q.data ? <Detail b={q.data} /> : <EmptyState utama icon={<FileX />} title="Pesanan tidak ditemukan" />}
    </>
  )
}

const skema = z.object({
  damage: z.string().trim().regex(/^\d*$/, 'Tulis angka saja, tanpa titik').refine((v) => Number(v || 0) <= 1_000_000_000, 'Biaya terlalu besar'),
  note: z.string().max(1000, 'Catatan maksimal 1000 karakter'),
})

function Detail({ b }: { b: AdminBooking }) {
  const toast = useToast()
  const qc = useQueryClient()
  const maju = useBookingAction('advance_booking')
  const batal = useBookingAction('cancel_booking')
  const aktif = useActiveBookings()
  const [dialog, setDialog] = useState<'batal' | 'serah' | 'kembali' | null>(null)
  const status = statusTampil(b)
  const telat = status === 'ongoing' ? hariTelat(b.end_date) : 0
  const denda = telat * tarifHarian(b)
  const dampak = cariTerdampak(aktif.data ?? []).filter((t) => t.telat.id === b.id || t.berikutnya.id === b.id)
  const belumWaktunya = status === 'confirmed' && b.start_date > hariIni()
  const f = useForm({ resolver: zodResolver(skema), defaultValues: { damage: '', note: '' } })
  const rusak = Number(useWatch({ control: f.control, name: 'damage' }) || 0)

  const selesai = useMutation({
    mutationFn: async (v: z.infer<typeof skema>) => {
      const { error } = await supabase.rpc('complete_booking', { p_booking: b.id, p_damage_fee: Number(v.damage || 0), p_note: v.note.trim() })
      if (error) throw error
    },
    onSettled: () => Promise.all([qc.invalidateQueries({ queryKey: ['admin'] }), qc.invalidateQueries({ queryKey: ['stok'] }), qc.invalidateQueries({ queryKey: ['pesanan'] })]),
  })
  const majukan = (pesan: string) => maju.mutate(b.id, { onSuccess: () => toast(pesan), onError: (e) => toast(pesanError(e), 'gagal'), onSettled: () => setDialog(null) })

  return (
    <>
      <title>{`${b.code} | Admin Sewa Kamera`}</title>
      <div className="flex flex-wrap items-center gap-3"><h1 className="num text-3xl">{b.code}</h1><StatusBadge status={status} />{telat > 0 && <LateBadge hari={telat} />}</div>
      <p className="num mt-1 text-lg">{formatRentang(b.start_date, b.end_date)}, {b.days} hari</p>

      {dampak.map((t) => (
        <p key={t.telat.id + t.berikutnya.id + t.serial} role="alert" className="mt-4 flex gap-2 rounded-panel border border-bad bg-surface p-4 font-medium"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-bad" aria-hidden />
          <span>{t.telat.id === b.id ? <>Unit {t.serial} sudah dipesan <Link className="underline underline-offset-4" to={`/admin/pesanan/${t.berikutnya.id}`}>{t.berikutnya.code}</Link> mulai {formatTanggal(t.berikutnya.start_date)}.</> : <>Unit {t.serial} belum kembali dari <Link className="underline underline-offset-4" to={`/admin/pesanan/${t.telat.id}`}>{t.telat.code}</Link>. Hubungi penyewa sebelum serah terima.</>}</span></p>
      ))}

      <div className="mt-6 grid items-start gap-8 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-8">
          {status !== 'cancelled' && status !== 'expired' && <section className="rounded-panel border border-line bg-surface p-5"><h2 className="sr-only">Status</h2><OrderTrack status={status} /></section>}
          <section>
            <h2 className="mb-3 text-xl">Unit yang dibawa</h2>
            <ul className="divide-y divide-line border-y border-line">{b.booking_items.map((i) => <li key={i.id} className="flex flex-wrap justify-between gap-x-4 py-2.5"><span className="font-medium">{i.product_name}</span><span className="num text-muted">{i.units?.serial_number}</span></li>)}</ul>
          </section>
          <section><h2 className="mb-3 text-xl">Biaya</h2><OrderSummary b={b} /></section>
        </div>
        <aside className="space-y-5 rounded-panel border border-ink bg-surface p-5 xl:sticky xl:top-8">
          <div><h2 className="text-sm font-medium text-muted">Penyewa</h2><p className="text-lg font-bold">{b.profiles?.full_name || 'Tanpa nama'}</p>{b.profiles?.phone && <a className="num underline underline-offset-4" href={`tel:${b.profiles.phone.replace(/[^\d+]/g, '')}`}>{b.profiles.phone}</a>}</div>
          {b.customer_note && <div><h2 className="text-sm font-medium text-muted">Catatan penyewa</h2><p className="whitespace-pre-line">{b.customer_note}</p></div>}
          {b.admin_note && <div><h2 className="text-sm font-medium text-muted">Catatan pengembalian</h2><p className="whitespace-pre-line">{b.admin_note}</p></div>}
          <div className="space-y-3 border-t border-line pt-4">
            {status === 'pending' && <p className="num">Menunggu pembayaran sampai {formatWaktu(b.expires_at)}.</p>}
            {status === 'paid' && <Button variant="primary" className="w-full" loading={maju.isPending} onClick={() => majukan('Pesanan disetujui')}>Setujui pesanan</Button>}
            {status === 'confirmed' && <Button variant="primary" className="w-full" onClick={() => setDialog('serah')}>Catat serah terima</Button>}
            {status === 'ongoing' && <Button variant="primary" className="w-full" onClick={() => setDialog('kembali')}>Catat pengembalian</Button>}
            {['pending', 'paid', 'confirmed'].includes(status) && <Button variant="danger" className="w-full" onClick={() => setDialog('batal')}>Batalkan pesanan</Button>}
            <ul className="num space-y-1 text-sm text-muted">
              <li>Dibuat {formatWaktu(b.created_at)}</li>
              {b.paid_at && <li>Dibayar {formatWaktu(b.paid_at)}</li>}
              {b.picked_up_at && <li>Diambil {formatWaktu(b.picked_up_at)}</li>}
              {b.returned_at && <li>Kembali {formatWaktu(b.returned_at)}</li>}
            </ul>
          </div>
        </aside>
      </div>

      <Dialog open={dialog === 'serah'} onClose={() => setDialog(null)} title="Catat serah terima" footer={<><Button onClick={() => setDialog(null)}>Kembali</Button><Button variant="primary" loading={maju.isPending} onClick={() => majukan('Serah terima dicatat')}>Alat sudah diserahkan</Button></>}>
        <div className="max-w-prose space-y-3">
          {belumWaktunya && <p className="font-semibold text-bad">Tanggal ambil baru {formatTanggal(b.start_date)}.</p>}
          <p>Cocokkan identitas asli dengan nama <strong>{b.profiles?.full_name}</strong>, lalu periksa nomor seri:</p>
          <ul className="num list-disc pl-5">{b.booking_items.map((i) => <li key={i.id}>{i.product_name}, {i.units?.serial_number}</li>)}</ul>
          <p>Setelah ini pesanan tidak bisa dibatalkan.</p>
        </div>
      </Dialog>

      <Dialog open={dialog === 'batal'} onClose={() => setDialog(null)} title="Batalkan pesanan?" footer={<><Button onClick={() => setDialog(null)}>Tetap simpan</Button><Button variant="danger" loading={batal.isPending} onClick={() => batal.mutate(b.id, { onSuccess: () => toast('Pesanan dibatalkan'), onError: (e) => toast(pesanError(e), 'gagal'), onSettled: () => setDialog(null) })}>Batalkan pesanan</Button></>}>
        <p className="max-w-prose">Unit di pesanan {b.code} akan dilepas. Pembatalan tidak bisa diurungkan.</p>
      </Dialog>

      <Dialog open={dialog === 'kembali'} onClose={() => setDialog(null)} title="Catat pengembalian" footer={<><Button onClick={() => setDialog(null)}>Kembali</Button><Button variant="primary" type="submit" form="form-kembali" loading={selesai.isPending}>Selesaikan pesanan</Button></>}>
        <form id="form-kembali" noValidate className="space-y-5" onSubmit={f.handleSubmit((v) => selesai.mutate(v, { onSuccess: () => { toast('Pesanan selesai, unit tersedia lagi'); setDialog(null) }, onError: (e) => toast(pesanError(e), 'gagal') }))}>
          <dl className="num divide-y divide-line border-y border-line">
            <div className="flex justify-between gap-6 py-2.5"><dt>Perkiraan denda telat<span className="block text-sm text-muted">{telat} hari × {formatRupiah(tarifHarian(b))}</span></dt><dd className={telat ? 'font-bold text-bad' : ''}>{formatRupiah(denda)}</dd></div>
            <div className="flex justify-between gap-6 py-2.5 font-bold"><dt>Total biaya tambahan</dt><dd>{formatRupiah(denda + rusak)}</dd></div>
          </dl>
          <Input label="Biaya kerusakan (rupiah)" inputMode="numeric" placeholder="0" error={f.formState.errors.damage?.message} {...f.register('damage')} />
          <Textarea label="Catatan" hint="Dibaca juga oleh penyewa." error={f.formState.errors.note?.message} {...f.register('note')} />
        </form>
      </Dialog>
    </>
  )
}
