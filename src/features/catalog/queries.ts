import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import type { Json } from '../../types/database'

export type Product = {
  id: number; name: string; slug: string; brand: string; description: string; specs: Json
  daily_price: number; deposit: number; is_active: boolean; category_id: number
  categories: { name: string; slug: string } | null
  product_images: { id: number; path: string; alt: string; sort_order: number }[]
}
export const KOLOM_PRODUK = 'id,name,slug,brand,description,specs,daily_price,deposit,is_active,category_id,categories(name,slug),product_images(id,path,alt,sort_order)' as const

export const urutFoto = <T extends { product_images: { sort_order: number; id: number }[] }>(p: T): T =>
  ({ ...p, product_images: [...p.product_images].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id) })

/** Semua alat aktif. Satu toko, jadi pencarian dan filter cukup di browser. */
export const useProducts = () => useQuery({
  queryKey: ['produk'], staleTime: 60_000,
  queryFn: async (): Promise<Product[]> => {
    const { data, error } = await supabase.from('products').select(KOLOM_PRODUK).eq('is_active', true).order('id')
    if (error) throw error
    return data.map(urutFoto)
  },
})

export const useCategories = () => useQuery({
  queryKey: ['kategori'], staleTime: 10 * 60_000,
  queryFn: async () => {
    const { data, error } = await supabase.from('categories').select('id,name,slug').order('id')
    if (error) throw error
    return data
  },
})

/** Satu panggilan untuk satu rentang tanggal, dipakai bersama oleh semua alat. */
export const useAvailability = (start: string | null, end: string | null) => useQuery({
  queryKey: ['stok', start, end], enabled: Boolean(start && end), staleTime: 15_000, refetchOnWindowFocus: true,
  queryFn: async () => {
    const { data, error } = await supabase.rpc('get_availability', { p_start: start!, p_end: end! })
    if (error) throw error
    return new Map(data.map((r) => [r.product_id, r.available]))
  },
})
export type Stok = ReturnType<typeof useAvailability>

export function daftarSpesifikasi(specs: Json): [string, string][] {
  return specs && typeof specs === 'object' && !Array.isArray(specs) ? Object.entries(specs).map(([k, v]) => [k, String(v ?? '')]) : []
}
