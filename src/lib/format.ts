import { format, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'

const angka = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })

/** Rp150.000 */
export function formatRupiah(value: number): string {
  return `${value < 0 ? '-' : ''}Rp${angka.format(Math.abs(value))}`
}

/** Tanggal sewa (YYYY-MM-DD) menjadi "10 Jan 2027". */
export function formatTanggal(date: string, pola = 'd MMM yyyy'): string {
  return format(parseISO(date), pola, { locale: id })
}

/** 10–12 Jan 2027, atau satu tanggal bila sama. */
export function formatRentang(start: string, end: string): string {
  if (start === end) return formatTanggal(start)
  const samaBulan = start.slice(0, 7) === end.slice(0, 7)
  const samaTahun = start.slice(0, 4) === end.slice(0, 4)
  return `${formatTanggal(start, samaBulan ? 'd' : samaTahun ? 'd MMM' : 'd MMM yyyy')}–${formatTanggal(end)}`
}

const waktu = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
})
/** Waktu kejadian (timestamptz) dalam WIB. */
export const formatWaktu = (iso: string) => `${waktu.format(new Date(iso))} WIB`
