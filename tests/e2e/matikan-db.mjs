// Mematikan database tes dengan benar. Playwright menghentikan server secara paksa di Windows,
// sehingga tanpa ini proses anak PostgreSQL bisa tertinggal dan mengunci folder data.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const slot = Number(process.env.E2E_SLOT ?? 0)
export const dir = path.join(root, `.lokal/e2e${slot}`)

export default function matikanDb() {
  if (!fs.existsSync(path.join(dir, 'pg/postmaster.pid'))) return
  const paket = path.join(root, 'node_modules/@embedded-postgres')
  const bin = path.join(paket, fs.readdirSync(paket)[0], 'native/bin', process.platform === 'win32' ? 'pg_ctl.exe' : 'pg_ctl')
  spawnSync(bin, ['stop', '-D', path.join(dir, 'pg'), '-m', 'fast', '-w', '-t', '10'], { stdio: 'ignore', timeout: 15_000 })
}
