import { CalendarDays } from 'lucide-react'
import { hitungHariSewa } from '../../lib/dates'
import { formatTanggal } from '../../lib/format'
import { useRental } from '../cart/rental-context'

/** Bar tanggal: dipilih sekali, berlaku di katalog, detail, dan keranjang. */
export function DateBar({ besar }: { besar?: boolean }) {
  const { start, end, openDates } = useRental()
  const kolom = `flex-1 text-left ${besar ? 'px-3 py-3 sm:px-5' : 'px-3 py-1.5 sm:px-4'}`
  const isi = (d: string | null) => (
    <span key={d ?? 'kosong'} className={`num tick block font-bold ${besar ? 'text-base whitespace-nowrap sm:text-2xl' : 'text-base'}`}>{d ? formatTanggal(d, besar ? 'EEE, d MMM' : 'd MMM') : 'Pilih tanggal'}</span>
  )
  return (
    <button type="button" onClick={openDates} aria-haspopup="dialog"
      className={`flex w-full items-stretch divide-x divide-line rounded-panel border bg-surface transition-colors duration-150 hover:bg-sunk ${besar ? 'border-2 border-ink' : 'border-control'}`}>
      <span className={kolom}><span className="block text-sm text-muted">Ambil</span>{isi(start)}</span>
      <span className={kolom}><span className="block text-sm text-muted">Kembali</span>{isi(end)}</span>
      <span className={`flex items-center gap-2 font-semibold ${besar ? 'px-3 sm:px-6' : 'px-3 sm:px-4'}`}>
        <CalendarDays className={`size-5 ${besar && start ? 'max-sm:hidden' : ''}`} aria-hidden />
        <span className={start && end ? 'num whitespace-nowrap' : 'sr-only'}>{start && end ? `${hitungHariSewa(start, end)} hari` : 'Buka kalender'}</span>
      </span>
    </button>
  )
}
