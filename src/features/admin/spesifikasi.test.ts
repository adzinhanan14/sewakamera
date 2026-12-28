import { expect, it } from 'vitest'
import { buatSlug, teksKeSpesifikasi } from './spesifikasi'

it('membaca spesifikasi per baris', () => {
  expect(teksKeSpesifikasi('Sensor: Full-frame, 33 MP\n\n Rasio : 16:9 ')).toEqual({ Sensor: 'Full-frame, 33 MP', Rasio: '16:9' })
})
it('membuat slug yang aman untuk URL', () => expect(buatSlug('  Canon EOS R5 (Édisi)! ')).toBe('canon-eos-r5-edisi'))
