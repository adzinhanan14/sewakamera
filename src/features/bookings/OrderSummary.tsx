import { formatRupiah } from '../../lib/format'
import { FotoAlat } from './FotoAlat'
import { kelompokkan, type Booking } from './queries'

export function OrderSummary({ b }: { b: Booking }) {
  const baris = 'flex justify-between gap-4 py-2.5'
  return (
    <div className="num">
      <ul className="divide-y divide-line border-y border-line">
        {kelompokkan(b.booking_items).map((g) => (
          <li key={g.productId} className="flex items-center gap-4 py-3">
            <FotoAlat productId={g.productId} className="w-16 sm:w-20" />
            <span className="min-w-0 grow"><span className="font-semibold">{g.nama}</span><span className="block text-sm text-muted">{g.qty} unit, {b.days} hari, {formatRupiah(g.harga)} per hari</span></span>
            <span>{formatRupiah(g.harga * g.qty * b.days)}</span>
          </li>
        ))}
      </ul>
      <dl>
        <div className={baris}><dt>Subtotal sewa</dt><dd>{formatRupiah(b.subtotal)}</dd></div>
        <div className={baris}><dt>Deposit, dikembalikan</dt><dd>{formatRupiah(b.deposit_total)}</dd></div>
        <div className={`${baris} border-t border-ink text-lg font-bold`}><dt>Total dibayar</dt><dd>{formatRupiah(b.subtotal + b.deposit_total)}</dd></div>
        {b.status === 'completed' && <>
          <div className={baris}><dt>Denda telat</dt><dd className={b.late_fee ? 'font-bold text-bad' : ''}>{formatRupiah(b.late_fee)}</dd></div>
          <div className={baris}><dt>Biaya kerusakan</dt><dd className={b.damage_fee ? 'font-bold text-bad' : ''}>{formatRupiah(b.damage_fee)}</dd></div>
        </>}
      </dl>
    </div>
  )
}
