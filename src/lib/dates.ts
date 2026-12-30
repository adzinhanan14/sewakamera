import { addDays, differenceInCalendarDays, format, isValid, parseISO } from 'date-fns'

// Tanggal sewa selalu berupa teks YYYY-MM-DD. Jangan memakai toISOString():
// hasilnya UTC sehingga harinya bisa bergeser.
export const MAKS_HARI = 30

const jakarta = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' })

/** Tanggal sekarang di Jakarta, apa pun zona waktu perangkat. */
export const hariIni = (now: Date = new Date()) => jakarta.format(now)

export const keTeks = (d: Date) => format(d, 'yyyy-MM-dd')
export const geser = (date: string, days: number) => keTeks(addDays(parseISO(date), days))
export const selisih = (start: string, end: string) => differenceInCalendarDays(parseISO(end), parseISO(start))

/** Selisih tanggal kembali dan ambil, minimal 1 hari. */
export const hitungHariSewa = (start: string, end: string) => Math.max(selisih(start, end), 1)

export const hariTelat = (end: string, today = hariIni()) => Math.max(selisih(end, today), 0)

/** Tanggal siap pakai untuk beranda. Akhir pekan = Sabtu sampai Minggu terdekat yang belum lewat. */
export function pilihanCepat(today = hariIni()) {
  const besok = geser(today, 1)
  const sabtu = geser(today, 6 - parseISO(today).getDay())
  return [
    { label: 'Besok', a: besok, b: geser(besok, 1) },
    { label: 'Akhir pekan', a: sabtu, b: geser(sabtu, 1) },
    { label: '3 hari', a: besok, b: geser(besok, 3) },
  ]
}

export function rentangValid(start: string | null | undefined, end: string | null | undefined, today = hariIni()): boolean {
  const pola = /^\d{4}-\d{2}-\d{2}$/
  if (!start || !end || !pola.test(start) || !pola.test(end)) return false
  if (!isValid(parseISO(start)) || !isValid(parseISO(end))) return false
  return start >= today && end >= start && selisih(start, end) <= MAKS_HARI
}
