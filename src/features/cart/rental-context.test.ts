import { expect, it } from 'vitest'
import { bacaRental, KOSONG } from './rental-context'

it('isi keranjang tetap ada walau tanggalnya sudah lewat', () => {
  const raw = JSON.stringify({ start: '2027-01-01', end: '2027-01-02', items: [{ productId: 1, qty: 2 }] })
  expect(bacaRental(raw, '2027-01-05')).toEqual({ start: null, end: null, items: [{ productId: 1, qty: 2 }] })
  expect(bacaRental(raw, '2027-01-01').start).toBe('2027-01-01')
})
it('data rusak diabaikan', () => {
  expect(bacaRental('{rusak')).toEqual(KOSONG)
  expect(bacaRental(null)).toEqual(KOSONG)
  expect(bacaRental(JSON.stringify({ items: [{ productId: 'x', qty: 1 }, { productId: 1, qty: -3 }, null] })).items).toEqual([])
})
