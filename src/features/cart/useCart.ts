import { useMemo } from 'react'
import { hitungHariSewa } from '../../lib/dates'
import { useAvailability, useProducts, type Product } from '../catalog/queries'
import { useRental } from './rental-context'

export type CartLine = { productId: number; qty: number; product?: Product; kosong?: number; masalah?: string }

/** Menggabungkan keranjang dengan harga dan stok terbaru dari database. */
export function useCart() {
  const r = useRental()
  const produk = useProducts()
  const stok = useAvailability(r.start, r.end)
  const hari = r.start && r.end ? hitungHariSewa(r.start, r.end) : 0
  const lines = useMemo<CartLine[]>(() => r.items.map((i) => {
    const product = produk.data?.find((p) => p.id === i.productId)
    const kosong = stok.data ? (stok.data.get(i.productId) ?? 0) : undefined
    const masalah = produk.data && !product ? 'Alat ini sudah tidak disewakan. Hapus dari keranjang untuk melanjutkan.'
      : kosong === 0 ? 'Habis untuk tanggal ini. Ganti tanggal atau hapus alat.'
      : kosong !== undefined && kosong < i.qty ? `Hanya ${kosong} unit kosong untuk tanggal ini. Kurangi jumlahnya.` : undefined
    return { ...i, product, kosong, masalah }
  }), [r.items, produk.data, stok.data])
  const jumlah = (f: (p: Product) => number) => lines.reduce((n, l) => n + (l.product ? f(l.product) * l.qty : 0), 0)
  const subtotal = jumlah((p) => p.daily_price) * Math.max(hari, 1)
  const deposit = jumlah((p) => p.deposit)
  return { ...r, produk, stok, hari, lines, subtotal, deposit, siap: Boolean(hari && lines.length && produk.data && stok.data && !lines.some((l) => l.masalah)) }
}
