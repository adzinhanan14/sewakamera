// Uji aturan bisnis langsung di PostgreSQL dengan migrasi yang sama seperti produksi.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
// @ts-expect-error skrip lokal tanpa tipe
import { startLocal } from '../../scripts/lokal-server.mjs'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let local: any
let a: SupabaseClient, b: SupabaseClient, admin: SupabaseClient, anon: SupabaseClient
let userA: string
const pid: Record<string, number> = {}

const hari = (n: number) => {
  const d = new Date(Date.now() + 7 * 3600_000 + n * 86_400_000)
  return d.toISOString().slice(0, 10)
}
const client = () => createClient(local.url, 'kunci-lokal', { auth: { persistSession: false, autoRefreshToken: false } })
async function masuk(email: string) {
  const c = client()
  const { data, error } = await c.auth.signInWithPassword({ email, password: 'rahasia-uji' })
  if (error) throw error
  return { c, id: data.user.id }
}
const book = (c: SupabaseClient, s: number, e: number, slug: string, qty = 1) =>
  c.rpc('create_booking', { p_start: hari(s), p_end: hari(e), p_items: [{ product_id: pid[slug], qty }], p_note: '' })
const stok = async (slug: string, s: number, e: number) => {
  const { data } = await anon.rpc('get_availability', { p_start: hari(s), p_end: hari(e) })
  return (data as { product_id: number; available: number }[]).find((r) => r.product_id === pid[slug])!.available
}

beforeAll(async () => {
  local = await startLocal({ dbPort: 54339, port: 54331, dir: '.lokal/uji-db', reset: true, quiet: true })
  await local.pool.query('delete from public.bookings')
  for (const e of ['a@example.com', 'b@example.com', 'bos@example.com']) await local.createUser(e, 'rahasia-uji')
  await local.pool.query(`update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'bos@example.com')`)
  anon = client()
  const sa = await masuk('a@example.com')
  a = sa.c; userA = sa.id
  b = (await masuk('b@example.com')).c
  admin = (await masuk('bos@example.com')).c
  const { data } = await anon.from('products').select('id,slug')
  for (const p of data!) pid[p.slug] = p.id
}, 60_000)
afterAll(async () => { await local?.stop() }, 30_000)

describe('stok', () => {
  it('12 booking bersamaan untuk 2 unit: tepat 2 berhasil', async () => {
    const hasil = await Promise.all(Array.from({ length: 12 }, (_, i) => book(i % 2 ? a : b, 100, 102, 'canon-eos-r5')))
    expect(hasil.filter((r) => !r.error)).toHaveLength(2)
    expect(hasil.filter((r) => r.error).map((r) => r.error!.message)).toEqual(Array(10).fill('NOT_AVAILABLE'))
  })

  it('unit terakhir diperebutkan dua orang: satu berhasil, satu habis', async () => {
    const [x, y] = await Promise.all([book(a, 50, 51, 'zoom-h6'), book(b, 50, 51, 'zoom-h6')])
    expect([x, y].filter((r) => !r.error)).toHaveLength(1)
    expect([x, y].find((r) => r.error)!.error!.message).toBe('NOT_AVAILABLE')
  })

  it('sewa H10-H12 menolak mulai H12 dan menerima H13', async () => {
    expect((await book(a, 10, 12, 'zoom-h6')).error).toBeNull()
    expect((await book(b, 12, 14, 'zoom-h6')).error?.message).toBe('NOT_AVAILABLE')
    expect((await book(b, 13, 14, 'zoom-h6')).error).toBeNull()
  })

  it('constraint menolak kunci ganda walau fungsi dilewati', async () => {
    const { data: id } = await book(a, 20, 22, 'zoom-h6')
    await expect(local.pool.query(
      `insert into public.booking_items (booking_id, product_id, unit_id, product_name, daily_price, deposit, period)
       select booking_id, product_id, unit_id, product_name, daily_price, deposit, period from public.booking_items where booking_id = $1`, [id],
    )).rejects.toThrow(/no_double_booking/)
  })

  it('pembatalan dan kedaluwarsa melepas unit', async () => {
    const { data: id } = await book(a, 30, 31, 'zoom-h6')
    expect(await stok('zoom-h6', 30, 31)).toBe(0)
    expect((await a.rpc('cancel_booking', { p_booking: id })).error).toBeNull()
    expect(await stok('zoom-h6', 30, 31)).toBe(1)

    const { data: id2 } = await book(a, 30, 31, 'zoom-h6')
    await local.pool.query(`update public.bookings set expires_at = now() - interval '1 minute' where id = $1`, [id2])
    expect((await a.rpc('simulate_payment', { p_booking: id2 })).error?.message).toBe('PAYMENT_NOT_ALLOWED')
    await local.pool.query('select public.expire_stale_bookings()')
    expect(await stok('zoom-h6', 30, 31)).toBe(1)
  })

  it('unit servis tidak ditawarkan', async () => {
    await admin.from('units').update({ status: 'maintenance' }).eq('product_id', pid['sony-fe-20mm-g'])
    expect(await stok('sony-fe-20mm-g', 5, 6)).toBe(0)
    await admin.from('units').update({ status: 'available' }).eq('product_id', pid['sony-fe-20mm-g'])
  })
})

describe('validasi', () => {
  it.each([
    ['tanggal lewat', -1, 1, 1, 'INVALID_DATES'],
    ['lebih dari 30 hari', 1, 32, 1, 'INVALID_DATES'],
    ['jumlah nol', 1, 2, 0, 'INVALID_QTY'],
  ])('%s ditolak', async (_n, s, e, qty, kode) => {
    expect((await book(a, s, e, 'softbox-kit-60x90', qty)).error?.message).toBe(kode)
  })
  it('keranjang kosong ditolak', async () => {
    const { error } = await a.rpc('create_booking', { p_start: hari(1), p_end: hari(2), p_items: [], p_note: '' })
    expect(error?.message).toBe('EMPTY_CART')
  })
  it('tanpa login ditolak', async () => {
    expect((await book(anon, 1, 2, 'softbox-kit-60x90')).error).not.toBeNull()
  })
  it('harga dari browser diabaikan', async () => {
    const { data: id } = await a.rpc('create_booking', {
      p_start: hari(60), p_end: hari(62), p_note: '',
      p_items: [{ product_id: pid['softbox-kit-60x90'], qty: 2, daily_price: 1, price: 1 }],
    })
    const { data } = await a.from('bookings').select('subtotal,days,deposit_total').eq('id', id).single()
    expect(data).toEqual({ days: 2, subtotal: 75_000 * 2 * 2, deposit_total: 500_000 })
  })
})

describe('hak akses', () => {
  it('penyewa B tidak melihat pesanan A', async () => {
    const { data: id } = await book(a, 70, 71, 'softbox-kit-60x90')
    expect((await b.from('bookings').select('id').eq('id', id)).data).toEqual([])
    expect((await b.from('booking_items').select('id').eq('booking_id', id)).data).toEqual([])
    expect((await b.rpc('cancel_booking', { p_booking: id })).error?.message).toBe('CANCEL_NOT_ALLOWED')
  })
  it('penyewa tidak bisa mengubah peran, status, atau stok', async () => {
    expect((await a.from('profiles').update({ role: 'admin' }).eq('id', userA)).error?.code).toBe('42501')
    expect((await a.from('bookings').update({ status: 'paid' }).eq('user_id', userA)).error?.code).toBe('42501')
    expect((await a.from('units').select('id')).data).toEqual([])
    await a.from('products').update({ daily_price: 1 }).eq('id', pid['zoom-h6'])
    expect((await anon.from('products').select('daily_price').eq('id', pid['zoom-h6']).single()).data).toEqual({ daily_price: 125_000 })
    expect((await a.rpc('advance_booking', { p_booking: crypto.randomUUID() })).error?.message).toBe('ADMIN_ONLY')
  })
  it('pengunjung tidak bisa membaca profil, unit, atau pesanan', async () => {
    for (const t of ['profiles', 'units', 'bookings', 'booking_items']) expect((await anon.from(t).select('*')).error?.code).toBe('42501')
  })
})

describe('alur dan denda', () => {
  it('booking sampai kembali, denda telat 2 hari sesuai rumus', async () => {
    const { data: id } = await a.rpc('create_booking', {
      p_start: hari(0), p_end: hari(1), p_note: '',
      p_items: [{ product_id: pid['sony-a7-iv'], qty: 1 }, { product_id: pid['aputure-hr672c'], qty: 1 }],
    })
    expect((await admin.rpc('advance_booking', { p_booking: id })).error?.message).toBe('INVALID_STATUS')
    expect((await a.rpc('simulate_payment', { p_booking: id })).error).toBeNull()
    await admin.rpc('advance_booking', { p_booking: id })
    expect((await a.rpc('cancel_booking', { p_booking: id })).error?.message).toBe('CANCEL_NOT_ALLOWED')
    await admin.rpc('advance_booking', { p_booking: id })
    await local.pool.query('update public.bookings set start_date = start_date - 3, end_date = end_date - 3 where id = $1', [id])
    expect((await admin.rpc('complete_booking', { p_booking: id, p_damage_fee: 50_000, p_note: 'Baret' })).error).toBeNull()
    const { data } = await a.from('bookings').select('status,late_fee,damage_fee,admin_note').eq('id', id).single()
    expect(data).toEqual({ status: 'completed', late_fee: 2 * (425_000 + 125_000), damage_fee: 50_000, admin_note: 'Baret' })
    expect(await stok('sony-a7-iv', 0, 1)).toBe(3)
  })
})
