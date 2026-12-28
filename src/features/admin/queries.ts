import { useQuery } from '@tanstack/react-query'
import { geser, hariIni } from '../../lib/dates'
import { STATUS_AKTIF } from '../../lib/labels'
import { supabase } from '../../lib/supabase'
import type { BookingStatus, UnitStatus } from '../../types/database'
import type { Booking, BookingItem } from '../bookings/queries'
import { KOLOM_PRODUK, urutFoto, type Product } from '../catalog/queries'

export type AdminBooking = Omit<Booking, 'booking_items'> & {
  profiles: { full_name: string; phone: string | null } | null
  booking_items: (BookingItem & { units: { serial_number: string } | null })[]
}
const KOLOM = '*,profiles(full_name,phone),booking_items(id,product_id,unit_id,product_name,daily_price,deposit,units(serial_number))' as const

export const useAdminBookings = () => useQuery({
  queryKey: ['admin', 'pesanan'], refetchInterval: 60_000,
  queryFn: async (): Promise<AdminBooking[]> => {
    const { data, error } = await supabase.from('bookings').select(KOLOM).order('created_at', { ascending: false }).limit(500)
    if (error) throw error
    return data
  },
})
export const useAdminBooking = (id: string) => useQuery({
  queryKey: ['admin', 'pesanan', id],
  queryFn: async (): Promise<AdminBooking | null> => {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null
    const { data, error } = await supabase.from('bookings').select(KOLOM).eq('id', id)
    if (error) throw error
    return data[0] ?? null
  },
})

/** Pesanan aktif, termasuk yang telat, tanpa batas jumlah seperti daftar pesanan. */
export const useActiveBookings = () => useQuery({
  queryKey: ['admin', 'aktif'], refetchInterval: 60_000,
  queryFn: async (): Promise<AdminBooking[]> => {
    const { data, error } = await supabase.from('bookings').select(KOLOM).in('status', STATUS_AKTIF as BookingStatus[]).order('start_date')
    if (error) throw error
    return data
  },
})

/** Pendapatan = subtotal + denda + kerusakan pesanan selesai bulan ini (WIB). Deposit tidak dihitung. */
export const useRevenue = () => {
  const awal = `${hariIni().slice(0, 7)}-01`
  return useQuery({
    queryKey: ['admin', 'pendapatan', awal],
    queryFn: async () => {
      const { data, error } = await supabase.from('bookings').select('subtotal,late_fee,damage_fee').eq('status', 'completed').gte('returned_at', `${awal}T00:00:00+07:00`)
      if (error) throw error
      return { total: data.reduce((n, b) => n + b.subtotal + b.late_fee + b.damage_fee, 0), pesanan: data.length }
    },
  })
}

export type Unit = { id: number; product_id: number; serial_number: string; status: UnitStatus; condition_note: string }
export type AdminProduct = Product & { units: Unit[] }
const KOLOM_ADMIN = `${KOLOM_PRODUK},units(id,product_id,serial_number,status,condition_note)` as const
export const useAdminProducts = () => useQuery({
  queryKey: ['admin', 'alat'],
  queryFn: async (): Promise<AdminProduct[]> => {
    const { data, error } = await supabase.from('products').select(KOLOM_ADMIN).order('id')
    if (error) throw error
    return (data as AdminProduct[]).map(urutFoto).map((p) => ({ ...p, units: [...p.units].sort((a, b) => a.serial_number.localeCompare(b.serial_number)) }))
  },
})

export type Terdampak = { telat: AdminBooking; berikutnya: AdminBooking; serial: string }
/** Unit yang belum kembali padahal pesanan berikutnya mulai paling lambat besok. */
export function cariTerdampak(aktif: AdminBooking[], today = hariIni()): Terdampak[] {
  const batas = geser(today, 1)
  return aktif.filter((b) => b.status === 'ongoing' && b.end_date < today).flatMap((telat) =>
    telat.booking_items.flatMap((item) => aktif
      .filter((b) => b.id !== telat.id && b.status !== 'ongoing' && b.start_date > telat.end_date && b.start_date <= batas && b.booking_items.some((i) => i.unit_id === item.unit_id))
      .map((berikutnya) => ({ telat, berikutnya, serial: item.units?.serial_number ?? '' }))))
}
