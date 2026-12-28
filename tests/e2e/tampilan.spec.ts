import { expect, test } from '@playwright/test'
import { ADMIN, hari, masuk, PENYEWA, tambah } from './bantu.ts'

const PUBLIK = ['/', '/katalog', '/alat/canon-eos-r5', '/keranjang', '/checkout', '/pesanan', '/profil']
const TAMU = ['/masuk', '/daftar', '/reset-password', '/tidak-ada']
const KELOLA = ['/admin', '/admin/pesanan', '/admin/alat', '/admin/alat/1', '/admin/kalender']

for (const lebar of [360, 768, 1440]) {
  test(`tidak ada yang meluber atau error di ${lebar} px`, async ({ browser }) => {
    test.setTimeout(90_000)
    for (const [peran, akun, halaman] of [['tamu', null, TAMU], ['penyewa', PENYEWA, PUBLIK], ['admin', ADMIN, KELOLA]] as const) {
      const ctx = await browser.newContext({ viewport: { width: lebar, height: 800 }, reducedMotion: 'reduce' })
      const page = await ctx.newPage()
      const galat: string[] = []
      page.on('console', (m) => { if (m.type() === 'error') galat.push(`${page.url()} ${m.text()}`) })
      page.on('pageerror', (e) => galat.push(`${page.url()} ${e.message}`))
      if (akun) await masuk(page, akun)
      if (peran === 'penyewa') await tambah(page, 'canon-eos-r5', hari(70), hari(72))
      const jalur: string[] = [...halaman]
      const kunjungi = async (url: string, nama: string) => {
        await page.goto(url)
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
        await page.waitForLoadState('networkidle')
        expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${url} meluber`).toBeLessThanOrEqual(0)
        for (const g of await page.locator('img:visible').all()) {
          await g.scrollIntoViewIfNeeded()
          await expect.poll(() => g.evaluate((e: HTMLImageElement) => e.naturalWidth), { message: `gambar di ${url}` }).toBeGreaterThan(0)
        }
        await page.evaluate(() => scrollTo(0, 0))
        await page.screenshot({ path: `.lokal/tangkapan/${lebar}-${nama}.png`, fullPage: true })
      }
      for (const url of jalur) await kunjungi(url, `${peran}${url.replaceAll('/', '_')}`)
      if (peran !== 'tamu') {
        await page.goto(peran === 'admin' ? '/admin/pesanan' : '/pesanan')
        const tautan = page.locator(`main a[href^="${peran === 'admin' ? '/admin' : ''}/pesanan/"]`).first()
        await kunjungi((await tautan.getAttribute('href'))!, `${peran}_rincian`)
      }
      expect.soft(galat).toEqual([])
      await ctx.close()
    }
  })
}

test('bisa dipakai dengan keyboard', async ({ page }) => {
  await page.goto('/')
  const buka = page.getByRole('button', { name: 'Pilih tanggal sewa' })
  await buka.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: /Pilih tanggal/ })
  await expect(dialog).toBeVisible()
  await page.locator('[data-day]:not([data-disabled]):not([data-outside]) button').first().focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(dialog.getByText('1 hari', { exact: false }).first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(buka).toBeFocused()
})
