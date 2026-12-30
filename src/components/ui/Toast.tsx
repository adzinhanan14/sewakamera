import { CircleCheck, TriangleAlert } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type Toast } from './toast-context'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [daftar, setDaftar] = useState<{ id: number; pesan: string; jenis: 'ok' | 'gagal' }[]>([])
  const no = useRef(0)
  const tampil = useCallback<Toast>((pesan, jenis = 'ok') => {
    const id = ++no.current
    setDaftar((d) => [...d.slice(-2), { id, pesan, jenis }])
    setTimeout(() => setDaftar((d) => d.filter((t) => t.id !== id)), jenis === 'gagal' ? 7000 : 4000)
  }, [])
  return (
    <ToastContext value={tampil}>
      {children}
      <div aria-live="polite" className="area-toast pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2">
        <AnimatePresence>
          {daftar.map((t) => (
            <m.div key={t.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex max-w-md items-start gap-3 rounded-panel px-4 py-3 font-medium text-white ${t.jenis === 'gagal' ? 'bg-bad' : 'bg-ink'}`}>
              {t.jenis === 'gagal' ? <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden /> : <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden />}
              {t.pesan}
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext>
  )
}
