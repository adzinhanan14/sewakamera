import { addDays, parseISO } from 'date-fns'
import { useState, useSyncExternalStore } from 'react'
import { DayPicker, type DateRange } from 'react-day-picker'
import { id as localeId } from 'react-day-picker/locale'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { hariIni, hitungHariSewa, keTeks, MAKS_HARI } from '../../lib/dates'
import { formatRentang, formatTanggal } from '../../lib/format'

const lebar = typeof window === 'undefined' ? null : window.matchMedia('(min-width: 760px)')
const useLayarLebar = () => useSyncExternalStore(
  (cb) => { lebar?.addEventListener('change', cb); return () => lebar?.removeEventListener('change', cb) },
  () => lebar?.matches ?? false,
)

export function DateDialog({ open, onClose, start, end, onPick }: {
  open: boolean; onClose: () => void; start: string | null; end: string | null; onPick: (start: string, end: string) => void
}) {
  const dua = useLayarLebar()
  const today = parseISO(hariIni())
  const [from, setFrom] = useState<Date>()
  const [to, setTo] = useState<Date>()

  // Setiap kali dibuka, mulai dari tanggal yang sedang dipakai
  const [tadinya, setTadinya] = useState(false)
  if (open !== tadinya) {
    setTadinya(open)
    if (open) {
      setFrom(start ? parseISO(start) : undefined)
      setTo(end ? parseISO(end) : undefined)
    }
  }

  // Klik pertama = tanggal ambil, klik kedua = tanggal kembali. Klik berikutnya mulai lagi.
  const klik = (day: Date) => {
    if (!from || to || day < from) { setFrom(day); setTo(undefined) } else setTo(day)
  }
  const selected: DateRange | undefined = from ? { from, to: to ?? from } : undefined
  const batas = from && !to ? addDays(from, MAKS_HARI) : undefined
  const a = from && keTeks(from)
  const b = to && keTeks(to)

  return (
    <Dialog
      open={open} onClose={onClose} title={from && !to ? 'Pilih tanggal kembali' : 'Pilih tanggal sewa'}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="num">
            {a && b ? <><strong>{formatRentang(a, b)}</strong>, {hitungHariSewa(a, b)} hari</> : a ? <>Ambil <strong>{formatTanggal(a)}</strong></> : 'Mulai dari tanggal ambil'}
          </p>
          <Button variant="primary" disabled={!a || !b} onClick={() => { onPick(a!, b!); onClose() }}>Pakai tanggal ini</Button>
        </div>
      }
    >
      <DayPicker
        mode="range" selected={selected} onSelect={(_r, day) => klik(day)} locale={localeId} today={today}
        numberOfMonths={dua ? 2 : 1} defaultMonth={start ? parseISO(start) : today} startMonth={today} endMonth={addDays(today, 365)}
        disabled={batas ? [{ before: today }, { after: batas }] : { before: today }}
      />
      <p className="mt-4 max-w-[60ch] text-sm text-muted">
        Ambil dan kembali di hari yang sama dihitung 1 hari: tekan tanggal yang sama dua kali. Maksimal {MAKS_HARI} hari.
      </p>
    </Dialog>
  )
}
