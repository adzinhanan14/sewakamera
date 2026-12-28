import { createContext, use } from 'react'
import { rentangValid } from '../../lib/dates'

export type CartItem = { productId: number; qty: number }
export type RentalState = { start: string | null; end: string | null; items: CartItem[] }
export type Rental = RentalState & {
  setDates: (start: string, end: string) => void
  add: (productId: number, qty: number) => void
  setQty: (productId: number, qty: number) => void
  remove: (productId: number) => void
  clear: () => void
  openDates: () => void
  total: number
}
export const RentalContext = createContext<Rental | null>(null)
export function useRental(): Rental {
  const v = use(RentalContext)
  if (!v) throw new Error('useRental dipakai di luar RentalProvider')
  return v
}

export const KUNCI = 'sewa-kamera:v1'
export const KOSONG: RentalState = { start: null, end: null, items: [] }

/** Isi localStorage bisa rusak atau tanggalnya sudah lewat, jadi selalu diperiksa. */
export function bacaRental(raw: string | null, today?: string): RentalState {
  try {
    const d = JSON.parse(raw ?? 'null') as Partial<RentalState> | null
    if (!d || typeof d !== 'object') return KOSONG
    const valid = rentangValid(d.start, d.end, today)
    const items = (Array.isArray(d.items) ? d.items : []).filter(
      (i) => Number.isInteger(i?.productId) && Number.isInteger(i?.qty) && i.qty > 0 && i.qty <= 99,
    ).map((i) => ({ productId: i.productId, qty: i.qty }))
    return { start: valid ? d.start! : null, end: valid ? d.end! : null, items }
  } catch {
    return KOSONG
  }
}
