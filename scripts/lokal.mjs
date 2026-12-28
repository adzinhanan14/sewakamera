// npm run lokal            -> database lokal + website di http://localhost:5173
// npm run lokal -- --reset -> hapus data lokal dan mulai dari data contoh
import { createServer } from 'vite'
import { startLocal } from './lokal-server.mjs'

const local = await startLocal({ reset: process.argv.includes('--reset') })
const vite = await createServer({ mode: 'lokal' })
await vite.listen()
vite.printUrls()
console.log('\n  Penyewa: penyewa@example.com / demo-penyewa\n  Admin:   admin@example.com / demo-admin\n')

let stopping = false
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    if (stopping) return
    stopping = true
    await vite.close()
    await local.stop()
    process.exit(0)
  })
}
