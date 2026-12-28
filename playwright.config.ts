import { defineConfig } from '@playwright/test'

// E2E_SLOT=0..9 memberi port dan database sendiri, supaya beberapa proses tes bisa jalan bersamaan.
const slot = Number(process.env.E2E_SLOT ?? 0)
const url = `http://localhost:${5183 + slot}`

export default defineConfig({
  testDir: 'tests/e2e',
  globalTeardown: './tests/e2e/matikan-db.mjs',
  workers: 1, // semua tes memakai satu database
  timeout: 40_000,
  expect: { timeout: 8_000 },
  reporter: 'list',
  outputDir: `.lokal/hasil-e2e${slot}`,
  use: {
    actionTimeout: 10_000,
    baseURL: url,
    // Kosong = Chromium bawaan Playwright. PW_CHANNEL=msedge memakai Edge yang sudah terpasang.
    channel: process.env.PW_CHANNEL || undefined,
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
    viewport: { width: 1280, height: 800 },
    screenshot: 'only-on-failure',
  },
  webServer: { command: 'node tests/e2e/server.mjs', url, timeout: 120_000, reuseExistingServer: false },
})
