import { expect, it } from 'vitest'
import { saring } from './filter'
import type { Product } from './queries'

const p = (name: string, brand: string, harga: number, slug: string) =>
  ({ name, brand, daily_price: harga, categories: { name: slug, slug } }) as Product
const data = [p('Canon EOS R5', 'Canon', 650, 'kamera'), p('Sony A7 IV', 'Sony', 425, 'kamera'), p('FE 20mm', 'Sony', 175, 'lensa')]
const nama = (r: Product[]) => r.map((x) => x.name)

it('mencari nama atau merek tanpa peduli huruf besar', () => {
  expect(nama(saring(data, { q: 'sony', kategori: '', urut: 'pilihan' }))).toEqual(['Sony A7 IV', 'FE 20mm'])
  expect(nama(saring(data, { q: 'sony 20', kategori: '', urut: 'pilihan' }))).toEqual(['FE 20mm'])
})
it('menyaring kategori dan mengurutkan harga tanpa mengubah data asal', () => {
  expect(nama(saring(data, { q: '', kategori: 'kamera', urut: 'termurah' }))).toEqual(['Sony A7 IV', 'Canon EOS R5'])
  expect(nama(saring(data, { q: '', kategori: '', urut: 'termahal' }))).toEqual(['Canon EOS R5', 'Sony A7 IV', 'FE 20mm'])
  expect(data[0]!.name).toBe('Canon EOS R5')
})
