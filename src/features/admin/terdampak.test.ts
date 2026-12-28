import { expect, it } from 'vitest'
import { cariTerdampak, type AdminBooking } from './queries'

const b = (id: string, status: AdminBooking['status'], start_date: string, end_date: string, unit_id: number) =>
  ({ id, status, start_date, end_date, booking_items: [{ unit_id, units: { serial_number: `S${unit_id}` } }] }) as unknown as AdminBooking

it('menandai pesanan berikutnya pada unit yang telat', () => {
  const data = [
    b('telat', 'ongoing', '2027-01-01', '2027-01-03', 1),
    b('besok', 'paid', '2027-01-06', '2027-01-07', 1),
    b('masih-lama', 'paid', '2027-01-20', '2027-01-21', 1),
    b('unit-lain', 'paid', '2027-01-06', '2027-01-07', 2),
  ]
  expect(cariTerdampak(data, '2027-01-05').map((t) => t.berikutnya.id)).toEqual(['besok'])
  expect(cariTerdampak(data, '2027-01-03')).toEqual([])
})
