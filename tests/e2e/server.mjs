// Server khusus tes browser: menguji hasil build, dengan port dan folder data
// yang terpisah dari `npm run lokal`.
import path from 'node:path'
import { build, preview } from 'vite'
import { startLocal } from '../../scripts/lokal-server.mjs'
import matikanDb, { dir, root, slot } from './matikan-db.mjs'

matikanDb() // sisa tes yang terputus
process.env.VITE_SUPABASE_URL = `http://127.0.0.1:${54341 + slot}`
await startLocal({ dbPort: 54361 + slot, port: 54341 + slot, dir, reset: true, quiet: true })
const outDir = path.join(dir, 'web')
await build({ root, mode: 'lokal', logLevel: 'error', build: { outDir, emptyOutDir: true } })
await preview({ root, mode: 'lokal', build: { outDir }, preview: { port: 5183 + slot, strictPort: true } })
