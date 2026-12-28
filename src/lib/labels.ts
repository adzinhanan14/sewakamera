import type { BookingStatus, UnitStatus } from '../types/database'

export const LABEL_STATUS: Record<BookingStatus, string> = {
  pending: 'Menunggu bayar', paid: 'Sudah dibayar', confirmed: 'Disetujui', ongoing: 'Alat dibawa',
  completed: 'Selesai', cancelled: 'Dibatalkan', expired: 'Kedaluwarsa',
}
export const LABEL_UNIT: Record<UnitStatus, string> = { available: 'Siap sewa', maintenance: 'Servis', retired: 'Tidak dipakai' }
export const STATUS_AKTIF: BookingStatus[] = ['pending', 'paid', 'confirmed', 'ongoing']
