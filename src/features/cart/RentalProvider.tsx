import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { bacaRental, KUNCI, RentalContext, type Rental, type RentalState } from './rental-context'

// Kalender cukup besar, jadi dimuat terpisah segera setelah halaman tampil
const ambilKalender = () => import('./DateDialog')
const DateDialog = lazy(() => ambilKalender().then((m) => ({ default: m.DateDialog })))

const simpanan = () => { try { return localStorage.getItem(KUNCI) } catch { return null } }

export function RentalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RentalState>(() => bacaRental(simpanan()))
  const [dialog, setDialog] = useState(false)
  const [siap, setSiap] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => void ambilKalender().then(() => setSiap(true), () => {}), 1200)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    try { localStorage.setItem(KUNCI, JSON.stringify(state)) } catch { /* penyimpanan penuh atau diblokir: keranjang tetap jalan di tab ini */ }
  }, [state])

  useEffect(() => {
    // Tab lain mengubah keranjang: ikuti isinya
    const samakan = (e: StorageEvent) => { if (e.key === KUNCI) setState(bacaRental(e.newValue)) }
    window.addEventListener('storage', samakan)
    return () => window.removeEventListener('storage', samakan)
  }, [])

  const value = useMemo<Rental>(() => ({
    ...state,
    total: state.items.reduce((n, i) => n + i.qty, 0),
    setDates: (start, end) => setState((s) => (s.start === start && s.end === end ? s : { ...s, start, end })),
    add: (productId, qty) => setState((s) => ({
      ...s,
      items: s.items.some((i) => i.productId === productId)
        ? s.items.map((i) => (i.productId === productId ? { ...i, qty: i.qty + qty } : i))
        : [...s.items, { productId, qty }],
    })),
    setQty: (productId, qty) => setState((s) => ({ ...s, items: s.items.map((i) => (i.productId === productId ? { ...i, qty: Math.max(1, qty) } : i)) })),
    remove: (productId) => setState((s) => ({ ...s, items: s.items.filter((i) => i.productId !== productId) })),
    clear: () => setState((s) => ({ ...s, items: [] })),
    openDates: () => { setSiap(true); setDialog(true) }, // tetap terpasang setelah ditutup, supaya fokus bisa dikembalikan
  }), [state])

  return (
    <RentalContext value={value}>
      {children}
      {siap && <Suspense fallback={null}><DateDialog open={dialog} onClose={() => setDialog(false)} start={state.start} end={state.end} onPick={value.setDates} /></Suspense>}
    </RentalContext>
  )
}
