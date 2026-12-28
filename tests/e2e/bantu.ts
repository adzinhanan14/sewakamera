import { expect, type Page } from '@playwright/test'

/** Tanggal N hari dari hari ini di Jakarta, sebagai YYYY-MM-DD. */
export function hari(n: number) {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date()).split('-').map(Number)
  return new Date(Date.UTC(y!, m! - 1, d! + n)).toISOString().slice(0, 10)
}

export async function pilihTanggal(page: Page, mulai: string, selesai: string) {
  const dialog = page.getByRole('dialog', { name: /Pilih tanggal/ })
  await expect(dialog).toBeVisible()
  for (const t of [mulai, selesai]) {
    const tombol = dialog.locator(`[data-day="${t}"]:not([data-outside]) button`)
    for (let i = 0; i < 12 && !(await tombol.count()); i++) await dialog.locator('.rdp-button_next').click()
    await tombol.click()
  }
  await dialog.getByRole('button', { name: 'Pakai tanggal ini' }).click()
  await expect(dialog).toBeHidden()
}

export const PENYEWA = ['penyewa@example.com', 'demo-penyewa'] as const
export const ADMIN = ['admin@example.com', 'demo-admin'] as const
export async function masuk(page: Page, [email, password]: readonly [string, string], lanjut = '/') {
  await page.goto(`/masuk?lanjut=${encodeURIComponent(lanjut)}`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.waitForURL((u) => u.pathname === lanjut)
}
export async function daftar(page: Page, nama: string, email: string, lanjut = '/') {
  await page.goto(`/daftar?lanjut=${encodeURIComponent(lanjut)}`)
  await page.getByLabel('Nama lengkap').fill(nama)
  await page.getByLabel('Nomor HP').fill('081234567890')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('sandi-uji-123')
  await page.getByRole('button', { name: 'Buat akun' }).click()
  await page.waitForURL((u) => u.pathname === lanjut)
}
/** Masukkan satu alat ke keranjang lewat halaman detailnya. */
export async function tambah(page: Page, slug: string, mulai: string, selesai: string) {
  await page.goto(`/katalog?ambil=${mulai}&kembali=${selesai}`)
  await page.locator(`a[href="/alat/${slug}"]`).click()
  await page.getByRole('button', { name: 'Tambah ke keranjang' }).click()
  await expect(page.getByText(/masuk ke keranjang/).first()).toBeVisible()
}
