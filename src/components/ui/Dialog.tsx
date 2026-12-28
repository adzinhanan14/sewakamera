import { X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

/** Dialog bawaan browser: fokus terkunci dan Esc berfungsi. Di HP muncul sebagai panel bawah. */
export function Dialog({ open, onClose, title, children, footer }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const asal = useRef<Element>(null)
  const id = useId()
  const [terpasang, setTerpasang] = useState(open)
  if (open && !terpasang) setTerpasang(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open) {
      if (!el.open) { asal.current = document.activeElement; el.showModal() }
      return
    }
    if (el.open) el.close()
    // Kembalikan fokus ke tombol pembuka
    if (asal.current instanceof HTMLElement && asal.current.isConnected) asal.current.focus({ preventScroll: true })
    asal.current = null
    const t = setTimeout(() => setTerpasang(false), 220)
    return () => clearTimeout(t)
  }, [open])

  return (
    <dialog
      ref={ref} className="sheet" aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      // Browser kadang menutup langsung tanpa peristiwa cancel; samakan status React
      onClose={() => { if (open && !ref.current?.open) onClose() }}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
    >
      {terpasang && (
        <div className="flex flex-col">
          <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-surface py-3 pr-3 pl-5">
            <h2 id={id} className="text-lg">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Tutup" className="grid size-11 place-items-center rounded-control hover:bg-sunk"><X className="size-5" aria-hidden /></button>
          </header>
          <div className="p-5">{children}</div>
          {footer && <footer className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t border-line bg-surface px-5 py-4">{footer}</footer>}
        </div>
      )}
    </dialog>
  )
}
