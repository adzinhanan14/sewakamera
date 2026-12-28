import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import type { BookingStatus } from '../../types/database'
import { useAuth } from '../auth/auth-context'

export type BookingItem = { id: number; product_id: number; unit_id: number; product_name: string; daily_price: number; deposit: number }
export type Booking = {
  id: string; code: string; user_id: string; start_date: string; end_date: string; days: number; status: BookingStatus
  subtotal: number; deposit_total: number; late_fee: number; damage_fee: number; customer_note: string; admin_note: string
  expires_at: string; paid_at: string | null; picked_up_at: string | null; returned_at: string | null; created_at: string
  booking_items: BookingItem[]
}
const KOLOM = '*,booking_items(id,product_id,unit_id,product_name,daily_price,deposit)' as const

export function useMyBookings() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['pesanan', 'saya', user?.id], enabled: Boolean(user),
    queryFn: async (): Promise<Booking[]> => {
      // Admin bisa membaca semua pesanan, jadi tetap disaring ke miliknya sendiri
      const { data, error } = await supabase.from('bookings').select(KOLOM).eq('user_id', user!.id).order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

export function useBooking(id: string) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['pesanan', 'detail', id, user?.id], enabled: Boolean(user),
    refetchInterval: (q) => (['pending', 'paid', 'confirmed'].includes(q.state.data?.status ?? '') ? 30_000 : false),
    queryFn: async (): Promise<Booking | null> => {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return null
      const { data, error } = await supabase.from('bookings').select(KOLOM).eq('id', id).eq('user_id', user!.id)
      if (error) throw error
      return data[0] ?? null
    },
  })
}

type Aksi = 'simulate_payment' | 'cancel_booking' | 'advance_booking'
/** Status pesanan hanya berubah lewat fungsi database. */
export function useBookingAction(aksi: Aksi) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc(aksi, { p_booking: id })
      if (error) throw error
    },
    // Juga saat gagal, karena statusnya mungkin sudah berubah
    onSettled: () => Promise.all([
      qc.invalidateQueries({ queryKey: ['pesanan'] }), qc.invalidateQueries({ queryKey: ['admin'] }), qc.invalidateQueries({ queryKey: ['stok'] }),
    ]),
  })
}

export function kelompokkan(items: BookingItem[]) {
  const m = new Map<number, { nama: string; qty: number; harga: number; deposit: number; productId: number }>()
  for (const i of items) {
    const g = m.get(i.product_id)
    if (g) g.qty++
    else m.set(i.product_id, { nama: i.product_name, qty: 1, harga: i.daily_price, deposit: i.deposit, productId: i.product_id })
  }
  return [...m.values()]
}
export const tarifHarian = (b: Pick<Booking, 'booking_items'>) => b.booking_items.reduce((n, i) => n + i.daily_price, 0)

/** Pesanan pending yang lewat batas tetapi belum disapu cron tetap ditampilkan kedaluwarsa. */
export const statusTampil = (b: Pick<Booking, 'status' | 'expires_at'>, now = Date.now()): BookingStatus =>
  b.status === 'pending' && new Date(b.expires_at).getTime() <= now ? 'expired' : b.status
