import type { BookingStatus } from '../../types/database'

const LANGKAH: [BookingStatus, string][] = [
  ['pending', 'Pesanan dibuat'], ['paid', 'Dibayar'], ['confirmed', 'Disetujui'], ['ongoing', 'Alat dibawa'], ['completed', 'Alat kembali'],
]
/** Jalur status. Garisnya mengisi saat pesanan maju satu langkah. */
export function OrderTrack({ status }: { status: BookingStatus }) {
  const kini = LANGKAH.findIndex(([s]) => s === status)
  return (
    <ol className="relative flex flex-col gap-5 sm:flex-row sm:gap-0" aria-label="Perjalanan pesanan">
      {LANGKAH.map(([s, label], i) => {
        const lewat = i <= kini
        return (
          <li key={s} aria-current={i === kini ? 'step' : undefined} className="relative flex flex-1 items-center gap-3 last:flex-none sm:flex-col sm:items-start">
            {i < LANGKAH.length - 1 && (
              <span aria-hidden className="absolute top-7 bottom-[-20px] left-[13px] w-0.5 overflow-hidden bg-line sm:top-[13px] sm:right-0 sm:bottom-auto sm:left-7 sm:h-0.5 sm:w-auto">
                <span className={`block size-full origin-top bg-ink transition-transform duration-500 sm:origin-left ${i < kini ? 'scale-100' : 'scale-y-0 sm:scale-x-0 sm:scale-y-100'}`} />
              </span>
            )}
            <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200 delay-150 ${lewat ? 'border-ink bg-ink text-white' : 'border-control bg-surface'}`}>
              {lewat && <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path className="draw" pathLength={1} d="M3 8.5 6.5 12 13 4.5" /></svg>}
            </span>
            <span className={i === kini ? 'font-bold' : lewat ? '' : 'text-muted'}>{label}{lewat && <span className="sr-only"> (sudah)</span>}</span>
          </li>
        )
      })}
    </ol>
  )
}
