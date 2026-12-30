import fs from 'node:fs'
import { expect, test } from '@playwright/test'
import { ADMIN, daftar, hari, masuk, PENYEWA, pilihTanggal, tambah } from './bantu.ts'

test('alur lengkap: pilih tanggal, pesan, bayar, setujui, serah terima, kembali', async ({ page, browser }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Pilih tanggal sewa' }).click()
  await pilihTanggal(page, hari(40), hari(42))
  await page.getByRole('link', { name: 'Lihat alat kosong' }).click()
  await expect(page).toHaveURL(new RegExp(`ambil=${hari(40)}`))
  await page.getByLabel('Cari nama atau merek').fill('eos r5')
  await expect(page.getByRole('status').filter({ hasText: '1 alat' })).toBeVisible()
  await page.getByRole('link', { name: 'Canon EOS R5' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Canon EOS R5' })).toBeVisible()
  await page.getByRole('button', { name: 'Tambah ke keranjang' }).click()
  await page.getByRole('main').getByRole('link', { name: 'keranjang', exact: true }).click()
  await page.getByRole('button', { name: 'Lanjut ke checkout' }).click()

  // Tamu diminta masuk, lalu kembali ke checkout dengan keranjang utuh
  await expect(page).toHaveURL(/\/masuk\?lanjut=%2Fcheckout/)
  await page.getByLabel('Email').fill(PENYEWA[0])
  await page.getByLabel('Password').fill(PENYEWA[1])
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(/\/checkout$/)
  await expect(page.getByText('Canon EOS R5', { exact: true })).toBeVisible()
  await page.getByLabel(/Catatan untuk toko/).fill('Ambil pagi')
  await page.getByRole('button', { name: 'Buat pesanan' }).click()
  await expect(page).toHaveURL(/\/pesanan\/[0-9a-f-]{36}$/)
  await expect(page.getByRole('timer')).toHaveText(/1.*59|2.*00/)
  await page.getByRole('button', { name: 'Simulasi pembayaran' }).click()
  await expect(page.getByText('Pembayaran diterima.')).toBeVisible()
  const id = page.url().split('/').pop()!

  const admin = await (await browser.newContext()).newPage()
  await masuk(admin, ADMIN, `/admin/pesanan/${id}`)
  await expect(admin.getByText('Ambil pagi')).toBeVisible()
  await admin.getByRole('button', { name: 'Setujui pesanan' }).click()
  await admin.getByRole('button', { name: 'Catat serah terima' }).click()
  await admin.getByRole('button', { name: 'Alat sudah diserahkan' }).click()
  await admin.getByRole('button', { name: 'Catat pengembalian' }).click()
  await admin.getByLabel('Biaya kerusakan (rupiah)').fill('50000')
  await admin.getByRole('dialog').getByLabel('Catatan').fill('Tutup lensa hilang')
  await admin.getByRole('button', { name: 'Selesaikan pesanan' }).click()
  await expect(admin.getByText('Pesanan selesai, unit tersedia lagi')).toBeVisible()

  await page.reload()
  await expect(page.getByText('Alat sudah kembali dan pesanan selesai.')).toBeVisible()
  await expect(page.getByText('Tutup lensa hilang')).toBeVisible()
  await expect(page.getByText('Rp50.000').first()).toBeVisible()
})

test('dua penyewa berebut unit terakhir: hanya satu yang berhasil', async ({ browser }) => {
  const [a, b] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()))
  await daftar(a!, 'Penyewa Satu', 'satu@example.com')
  await daftar(b!, 'Penyewa Dua', 'dua@example.com')
  for (const p of [a!, b!]) {
    await tambah(p, 'canon-ef-70-200mm-l', hari(50), hari(52))
    await p.goto('/keranjang')
    await p.getByRole('button', { name: 'Lanjut ke checkout' }).click()
    await expect(p.getByRole('button', { name: 'Buat pesanan' })).toBeEnabled()
  }
  await Promise.all([a!, b!].map((p) => p.getByRole('button', { name: 'Buat pesanan' }).click()))
  const hasil = await Promise.all([a!, b!].map((p) => Promise.race([
    p.waitForURL(/\/pesanan\/[0-9a-f-]{36}$/).then(() => 'berhasil'),
    p.getByRole('main').getByRole('alert').first().waitFor().then(() => 'ditolak'),
  ])))
  expect(hasil.toSorted()).toEqual(['berhasil', 'ditolak'])
  const menang = hasil[0] === 'berhasil' ? a! : b!, kalah = menang === a ? b! : a!
  await expect(kalah.getByRole('main').getByRole('alert').first()).toContainText(/unit|stok|habis/i)

  // Pesanan orang lain tidak bisa dibuka
  await kalah.goto(new URL(menang.url()).pathname)
  await expect(kalah.getByText('Pesanan tidak ditemukan')).toBeVisible()

  // Setelah dibatalkan, unitnya kosong lagi
  await menang.getByRole('button', { name: 'Batalkan pesanan' }).click()
  await menang.getByRole('dialog').getByRole('button', { name: 'Batalkan pesanan' }).click()
  await expect(menang.getByText('Pesanan ini dibatalkan')).toBeVisible()
  await kalah.goto('/alat/canon-ef-70-200mm-l')
  await expect(kalah.locator('.tag-flip').first()).toHaveText('1 unit kosong') // label alat utama, bukan "Lensa lainnya"
})

test('halaman terjaga: tamu, penyewa, dan alamat salah', async ({ page }) => {
  await page.goto('/pesanan')
  await expect(page).toHaveURL(/\/masuk\?lanjut=%2Fpesanan/)
  await page.goto('/admin/pesanan')
  await expect(page).toHaveURL(/\/masuk\?lanjut=%2Fadmin%2Fpesanan/)
  await page.getByLabel('Email').fill(PENYEWA[0])
  await page.getByLabel('Password').fill('salah-sekali')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Password').fill(PENYEWA[1])
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page.getByText('Halaman ini khusus admin')).toBeVisible()
  await page.goto('/tidak-ada')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.goto('/masuk?lanjut=https://example.org')
  await expect(page).toHaveURL('/')
})

test('reset password lewat tautan email', async ({ page, browser }) => {
  const lain = await (await browser.newContext()).newPage()
  await daftar(lain, 'Penyewa Lupa', 'lupa@example.com')
  await page.goto('/reset-password')
  await page.getByLabel('Email').fill('lupa@example.com')
  await page.getByRole('button', { name: 'Kirim tautan reset' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'tautan' })).toBeVisible()
  const tautan = fs.readFileSync(`.lokal/e2e${process.env.E2E_SLOT ?? 0}/email-terakhir.txt`, 'utf8').match(/https?:\/\/\S+/)![0]
  const tab = await page.context().newPage() // tautan email dibuka di tab baru
  await tab.goto(tautan)
  await tab.getByLabel('Password baru').fill('sandi-baru-456')
  await tab.getByRole('button', { name: 'Simpan password' }).click()
  await expect(tab.getByText('Password baru tersimpan')).toBeVisible()
  await masuk(await (await browser.newContext()).newPage(), ['lupa@example.com', 'sandi-baru-456'])
})

test('admin menambah alat, unit, dan foto; servis mengurangi stok', async ({ page, browser }) => {
  await masuk(page, ADMIN, '/admin/alat/baru')
  await page.getByLabel('Nama alat').fill('Lampu Uji 100')
  await page.getByLabel('Merek').fill('Uji')
  await page.getByLabel('Kategori').selectOption({ label: 'Lighting' })
  await page.getByLabel('Harga per hari (rupiah)').fill('75000')
  await page.getByLabel('Spesifikasi').fill('Daya: 100 W')
  await page.getByRole('button', { name: 'Tambah alat' }).click()
  await expect(page).toHaveURL(/\/admin\/alat\/\d+$/)

  await page.getByRole('button', { name: 'Tambah unit' }).click()
  const dialog = page.getByRole('dialog', { name: 'Tambah unit' })
  await dialog.getByLabel('Nomor seri').fill('UJI-01')
  await dialog.getByRole('button', { name: 'Tambah unit' }).click()
  await expect(page.getByText('UJI-01')).toBeVisible()

  await page.getByLabel('Foto baru').setInputFiles('public/images/alat/aputure-hr672c-600.webp')
  await page.getByLabel('Teks alternatif').fill('Lampu studio hitam')
  await page.getByRole('button', { name: 'Unggah foto' }).click()
  await expect(page.getByText('Foto utama.')).toBeVisible()

  const tamu = await (await browser.newContext()).newPage()
  await tamu.goto(`/katalog?ambil=${hari(60)}&kembali=${hari(61)}&kategori=lighting`)
  const kartu = tamu.getByRole('article').filter({ hasText: 'Lampu Uji 100' })
  await expect(kartu.getByText('1 unit kosong')).toBeVisible()
  const foto = kartu.getByRole('img', { name: 'Lampu studio hitam' })
  await foto.scrollIntoViewIfNeeded()
  await expect.poll(() => foto.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0)

  await page.getByRole('button', { name: 'Ubah unit UJI-01' }).click()
  await page.getByLabel('Status').selectOption('maintenance')
  await page.getByRole('button', { name: 'Simpan unit' }).click()
  await expect(page.getByText('Unit tersimpan')).toBeVisible()
  await tamu.reload()
  await expect(kartu.getByText('Habis')).toBeVisible()
})

test('login admin tetap di beranda, dashboard lewat menu akun, keluar tidak kembali ke admin', async ({ page }) => {
  await page.goto('/masuk')
  await page.getByLabel('Email').fill(ADMIN[0])
  await page.getByLabel('Password').fill(ADMIN[1])
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sewa kamera')
  await page.getByRole('button', { name: /^Akun / }).click()
  await page.getByRole('link', { name: 'Dashboard admin' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Ringkasan' })).toBeVisible()
  await page.getByRole('button', { name: 'Keluar' }).click()
  await expect(page.getByRole('link', { name: 'Masuk' })).toBeVisible()
  await expect(page).toHaveURL('/')

  // Penyewa tidak melihat pintu ke dashboard
  await masuk(page, PENYEWA)
  await page.getByRole('button', { name: /^Akun / }).click()
  await expect(page.getByRole('link', { name: 'Pesanan saya' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Dashboard admin' })).toHaveCount(0)
})
