import { describe, expect, it } from 'vitest'
import { hariIni, hariTelat, hitungHariSewa, pilihanCepat, rentangValid } from './dates'
import { pesanError } from './errors'
import { formatRentang, formatRupiah, formatTanggal } from './format'
import { tujuanAman } from './redirect'

describe('format', () => {
  it('rupiah tanpa desimal', () => {
    expect(formatRupiah(150000)).toBe('Rp150.000')
    expect(formatRupiah(0)).toBe('Rp0')
  })
  it('tanggal berbahasa Indonesia', () => {
    expect(formatTanggal('2027-08-10')).toBe('10 Agt 2027')
    expect(formatRentang('2027-01-10', '2027-01-12')).toBe('10–12 Jan 2027')
    expect(formatRentang('2027-01-30', '2027-02-02')).toBe('30 Jan–2 Feb 2027')
    expect(formatRentang('2027-01-10', '2027-01-10')).toBe('10 Jan 2027')
  })
})

describe('lama sewa', () => {
  it('10 sampai 12 dihitung 2 hari', () => expect(hitungHariSewa('2027-01-10', '2027-01-12')).toBe(2))
  it('ambil dan kembali di hari yang sama dihitung 1 hari', () => expect(hitungHariSewa('2027-01-10', '2027-01-10')).toBe(1))
  it('melewati pergantian bulan', () => expect(hitungHariSewa('2027-01-30', '2027-02-02')).toBe(3))
  it('hari telat tidak pernah negatif', () => {
    expect(hariTelat('2027-01-10', '2027-01-12')).toBe(2)
    expect(hariTelat('2027-01-10', '2027-01-08')).toBe(0)
  })
})

describe('rentang tanggal', () => {
  const today = '2027-01-10'
  it('memakai tanggal Jakarta', () => expect(hariIni(new Date('2027-01-09T18:00:00Z'))).toBe('2027-01-10'))
  it.each([
    ['2027-01-10', '2027-01-10', true],
    ['2027-01-10', '2027-02-09', true],
    ['2027-01-10', '2027-02-10', false],
    ['2027-01-09', '2027-01-11', false],
    ['2027-01-12', '2027-01-11', false],
    ['2027-02-31', '2027-03-01', false],
    ['abc', '2027-01-11', false],
    [null, null, false],
  ])('%s sampai %s: %s', (a, b, hasil) => expect(rentangValid(a, b, today)).toBe(hasil))
})

describe('pesan error', () => {
  it('kode database menjadi pesan PRD', () => expect(pesanError({ message: 'EMPTY_CART' })).toBe('Keranjang masih kosong.'))
  it('error tak dikenal tidak membocorkan detail', () => expect(pesanError(new Error('relation "x" secret'))).not.toContain('secret'))
})

describe('tujuan setelah masuk', () => {
  it('hanya menerima alamat di website ini', () => {
    expect(tujuanAman('/checkout?x=1')).toBe('/checkout?x=1')
    for (const jahat of ['https://jahat.com', '//jahat.com', '/\\jahat.com', 'javascript:alert(1)', null]) expect(tujuanAman(jahat)).toBe('/')
  })
})

describe('pilihan tanggal cepat', () => {
  it('akhir pekan selalu Sabtu sampai Minggu yang belum lewat', () => {
    const pekan = (today: string) => { const p = pilihanCepat(today)[1]!; return [p.a, p.b] }
    expect(pekan('2026-12-30')).toEqual(['2027-01-02', '2027-01-03']) // Rabu
    expect(pekan('2027-01-02')).toEqual(['2027-01-02', '2027-01-03']) // Sabtu
    expect(pekan('2027-01-03')).toEqual(['2027-01-09', '2027-01-10']) // Minggu
  })
  it('semua pilihan lolos aturan sewa', () => {
    for (const p of pilihanCepat('2026-12-30')) expect(rentangValid(p.a, p.b, '2026-12-30')).toBe(true)
  })
})
