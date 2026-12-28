// Server lokal untuk mencoba dan menguji website tanpa akun Supabase.
// Databasenya PostgreSQL asli dan menjalankan migrasi yang sama, jadi RLS, fungsi,
// dan constraint benar-benar bekerja. Bagian Auth, REST, dan Storage hanya tiruan
// secukupnya untuk supabase-js. JANGAN dipakai di produksi.
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import EmbeddedPostgres from 'embedded-postgres'
import pg from 'pg'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// Kompatibel dengan auth.uid() milik Supabase
const BOOTSTRAP = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema extensions; create schema auth; create schema storage;
grant usage on schema public, extensions, auth, storage to anon, authenticated, service_role;
create table auth.users (
  id uuid primary key default gen_random_uuid(), email text not null unique, encrypted_password text not null,
  raw_user_meta_data jsonb not null default '{}', created_at timestamptz not null default now());
create table auth.refresh_tokens (token text primary key, user_id uuid not null references auth.users on delete cascade);
create function auth.uid() returns uuid language sql stable as
  $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
grant execute on function auth.uid() to public;
create table storage.buckets (id text primary key, name text not null, public boolean default false);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets,
  name text not null, mime text, unique (bucket_id, name));
alter table storage.objects enable row level security;
grant select, insert, update, delete on storage.objects to authenticated;
`

const PRODUCT_TABLES = new Set([
  'profiles', 'categories', 'products', 'product_images', 'units', 'bookings', 'booking_items',
])

class HttpError extends Error {
  constructor(status, body) { super(body.message ?? body.msg); this.status = status; this.body = body }
}
const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url')
const ident = (name) => {
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) throw new HttpError(400, { message: `Nama tidak valid: ${name}` })
  return `"${name}"`
}

export async function startLocal({ dbPort = 54329, port = 54321, dir = path.join(ROOT, '.lokal'), reset = false, quiet = false } = {}) {
  const log = (...a) => { if (!quiet) console.log(...a) }
  if (reset) fs.rmSync(dir, { recursive: true, force: true })
  const dataDir = path.join(dir, 'pg')
  const filesDir = path.join(dir, 'files')
  const fresh = !fs.existsSync(path.join(dataDir, 'PG_VERSION'))
  fs.mkdirSync(filesDir, { recursive: true })

  const server = new EmbeddedPostgres({
    databaseDir: dataDir, port: dbPort, user: 'postgres', password: 'postgres', persistent: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'], onLog: () => {}, onError: () => {},
  })
  if (fresh) await server.initialise()
  await server.start()
  const connection = { host: '127.0.0.1', port: dbPort, user: 'postgres', password: 'postgres', database: 'postgres' }

  if (fresh) {
    const setup = new pg.Client(connection)
    await setup.connect()
    await setup.query(BOOTSTRAP)
    await setup.query(`alter database postgres set search_path to public, extensions`)
    await setup.query(`set search_path to public, extensions`)
    for (const f of ['0001_tables', '0002_functions', '0003_security']) {
      await setup.query(fs.readFileSync(path.join(ROOT, `supabase/migrations/${f}.sql`), 'utf8'))
    }
    await setup.query(fs.readFileSync(path.join(ROOT, 'supabase/seed.sql'), 'utf8'))
    await setup.end()
  }

  const pool = new pg.Pool({ ...connection, max: 20 })
  pool.on('error', () => {})
  const secretFile = path.join(dir, 'jwt-secret')
  if (!fs.existsSync(secretFile)) fs.writeFileSync(secretFile, crypto.randomBytes(32).toString('hex'))
  const secret = fs.readFileSync(secretFile, 'utf8')

  // Pengganti pg_cron (0004_cron.sql)
  const cron = setInterval(() => pool.query('select public.expire_stale_bookings()').catch(() => {}), 60_000)

  const columnTypes = {}
  for (const r of (await pool.query(
    `select c.relname t, a.attname c, format_type(a.atttypid, null) ty from pg_attribute a
     join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind = 'r' and a.attnum > 0 and not a.attisdropped`)).rows) {
    (columnTypes[r.t] ??= {})[r.c] = r.ty
  }
  const fks = (await pool.query(
    `select c.conrelid::regclass::text child, a.attname col, c.confrelid::regclass::text parent
     from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
     where c.contype = 'f' and c.connamespace = 'public'::regnamespace`)).rows

  // ---- Auth ----
  const sign = (user) => {
    const now = Math.floor(Date.now() / 1000)
    const body = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: user.id, role: 'authenticated', aud: 'authenticated', email: user.email, iat: now, exp: now + 3600 })}`
    return `${body}.${crypto.createHmac('sha256', secret).update(body).digest('base64url')}`
  }
  const verify = (req) => {
    const token = (req.headers.authorization ?? '').replace(/^Bearer /, '')
    const [h, p, s] = token.split('.')
    if (!s) return null
    const good = crypto.createHmac('sha256', secret).update(`${h}.${p}`).digest()
    const given = Buffer.from(s, 'base64url')
    if (given.length !== good.length || !crypto.timingSafeEqual(given, good)) return null
    const claims = JSON.parse(Buffer.from(p, 'base64url').toString())
    if (claims.exp < Date.now() / 1000) throw new HttpError(401, { code: 'PGRST301', message: 'JWT expired' })
    return claims
  }
  const hash = (pw) => { const salt = crypto.randomBytes(16).toString('hex'); return `${salt}:${crypto.scryptSync(pw, salt, 32).toString('hex')}` }
  const check = (pw, stored) => { const [salt, h] = stored.split(':'); return crypto.scryptSync(pw, salt, 32).toString('hex') === h }
  const publicUser = (u) => ({
    id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, email_confirmed_at: u.created_at,
    app_metadata: { provider: 'email' }, user_metadata: u.raw_user_meta_data, identities: [], created_at: u.created_at,
  })
  const session = async (u) => {
    const refresh = crypto.randomBytes(18).toString('base64url')
    await pool.query('insert into auth.refresh_tokens values ($1, $2)', [refresh, u.id])
    return { access_token: sign(u), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: refresh, user: publicUser(u) }
  }
  const createUser = async (email, password, meta = {}) => (await pool.query(
    'insert into auth.users (email, encrypted_password, raw_user_meta_data) values (lower($1), $2, $3) returning *',
    [email, hash(password), meta])).rows[0]
  const authErr = (status, code, msg) => new HttpError(status, { code: status, error_code: code, msg })

  async function auth(req, route, url, body) {
    if (route === 'signup') {
      if ((body.password ?? '').length < 6) throw authErr(422, 'weak_password', 'Password should be at least 6 characters')
      const { rowCount } = await pool.query('select 1 from auth.users where email = lower($1)', [body.email])
      if (rowCount) throw authErr(422, 'user_already_exists', 'User already registered')
      return session(await createUser(body.email, body.password, body.data ?? {}))
    }
    if (route === 'token' && url.searchParams.get('grant_type') === 'password') {
      const u = (await pool.query('select * from auth.users where email = lower($1)', [body.email])).rows[0]
      if (!u || !check(body.password ?? '', u.encrypted_password)) throw authErr(400, 'invalid_credentials', 'Invalid login credentials')
      return session(u)
    }
    if (route === 'token') {
      const u = (await pool.query('delete from auth.refresh_tokens t using auth.users u where t.token = $1 and u.id = t.user_id returning u.*', [body.refresh_token])).rows[0]
      if (!u) throw authErr(400, 'refresh_token_not_found', 'Invalid Refresh Token')
      return session(u)
    }
    if (route === 'recover') {
      const u = (await pool.query('select * from auth.users where email = lower($1)', [body.email])).rows[0]
      if (u) {
        const s = await session(u)
        const hashPart = new URLSearchParams({ access_token: s.access_token, refresh_token: s.refresh_token, expires_in: '3600', expires_at: String(s.expires_at), token_type: 'bearer', type: 'recovery' })
        const link = `${url.searchParams.get('redirect_to')}#${hashPart}`
        fs.writeFileSync(path.join(dir, 'email-terakhir.txt'), link)
        log(`\n[email lokal] Tautan reset password untuk ${body.email}:\n${link}\n`)
      }
      return {}
    }
    const claims = verify(req)
    if (!claims) throw authErr(401, 'no_authorization', 'Not logged in')
    if (route === 'logout') { await pool.query('delete from auth.refresh_tokens where user_id = $1', [claims.sub]); return null }
    if (route === 'user') {
      if (req.method === 'PUT' && body.password) await pool.query('update auth.users set encrypted_password = $2 where id = $1', [claims.sub, hash(body.password)])
      const u = (await pool.query('select * from auth.users where id = $1', [claims.sub])).rows[0]
      if (!u) throw authErr(404, 'user_not_found', 'User not found')
      return publicUser(u)
    }
    throw authErr(404, 'not_found', `Belum didukung di server lokal: ${route}`)
  }

  // ---- Database dengan peran pengguna ----
  async function asUser(claims, fn) {
    const c = await pool.connect()
    try {
      await c.query('begin')
      await c.query(`select set_config('request.jwt.claims', $1, true)`, [claims ? JSON.stringify(claims) : ''])
      await c.query(`set local role ${claims ? 'authenticated' : 'anon'}`)
      const out = await fn(c)
      await c.query('commit')
      return out
    } catch (e) {
      await c.query('rollback')
      if (e instanceof HttpError) throw e
      const status = { 42501: claims ? 403 : 401, 23505: 409, 23503: 409 }[e.code] ?? 400
      throw new HttpError(status, { code: e.code ?? 'XX000', message: e.message, details: e.detail ?? null, hint: e.hint ?? null })
    } finally { c.release() }
  }

  const splitTop = (s) => {
    const out = []; let depth = 0; let cur = ''
    for (const ch of s) {
      if (ch === '(') depth++
      if (ch === ')') depth--
      if (ch === ',' && depth === 0) { out.push(cur); cur = '' } else cur += ch
    }
    if (cur) out.push(cur)
    return out.map((x) => x.trim())
  }
  let aliasNo = 0
  function columns(table, select, alias) {
    return splitTop(select || '*').map((part) => {
      const m = part.match(/^(?:(\w+):)?(\w+)(?:!\w+)?\((.*)\)$/s)
      if (!m) return part === '*' ? `${alias}.*` : `${alias}.${ident(part)}`
      const [, as, target, inner] = m
      if (!PRODUCT_TABLES.has(target)) throw new HttpError(400, { message: `Relasi tidak dikenal: ${target}` })
      const t = `t${++aliasNo}`
      const cols = columns(target, inner, t)
      const up = fks.find((f) => f.child === table && f.parent === target)
      const name = ident(as ?? target)
      if (up) return `(select row_to_json(x) from (select ${cols} from public.${target} ${t} where ${t}.id = ${alias}.${up.col}) x) as ${name}`
      const down = fks.find((f) => f.child === target && f.parent === table)
      if (!down) throw new HttpError(400, { message: `Tidak ada relasi ${table} ke ${target}` })
      return `(select coalesce(json_agg(x), '[]') from (select ${cols} from public.${target} ${t} where ${t}.${down.col} = ${alias}.id order by ${t}.id) x) as ${name}`
    }).join(', ')
  }
  function where(table, params, values) {
    const ops = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=' }
    const out = []
    for (const [key, raw] of params) {
      if (['select', 'order', 'limit', 'offset', 'columns', 'on_conflict'].includes(key)) continue
      const type = columnTypes[table][key]
      if (!type) throw new HttpError(400, { message: `Kolom tidak dikenal: ${key}` })
      const [, op, val] = raw.match(/^(\w+)\.(.*)$/s)
      if (op === 'in') {
        values.push(val.slice(1, -1).split(',').map((v) => v.replace(/^"|"$/g, '')))
        out.push(`r.${ident(key)} = any($${values.length}::text[]::${type}[])`)
      } else if (op === 'is') out.push(`r.${ident(key)} is ${val === 'null' ? 'null' : val === 'true'}`)
      else if (ops[op]) { values.push(val); out.push(`r.${ident(key)} ${ops[op]} $${values.length}::text::${type}`) }
      else throw new HttpError(400, { message: `Operator belum didukung: ${op}` })
    }
    return out.length ? ` where ${out.join(' and ')}` : ''
  }

  async function rest(req, table, url, body) {
    const claims = verify(req)
    if (table.startsWith('rpc/')) {
      const fn = table.slice(4)
      const args = Object.entries(body ?? {})
      return asUser(claims, async (c) => {
        const info = (await c.query(`select p.proretset, p.prorettype::regtype::text ret from pg_proc p where proname = $1 and pronamespace = 'public'::regnamespace`, [fn])).rows[0]
        if (!info) throw new HttpError(404, { code: 'PGRST202', message: `Fungsi tidak ada: ${fn}` })
        const list = args.map(([k], i) => `${ident(k)} => $${i + 1}`).join(', ')
        const vals = args.map(([, v]) => (v !== null && typeof v === 'object' ? JSON.stringify(v) : v))
        if (info.proretset) return (await c.query(`select row_to_json(q) j from public.${ident(fn)}(${list}) q`, vals)).rows.map((r) => r.j)
        const { rows } = await c.query(`select public.${ident(fn)}(${list}) as v`, vals)
        return info.ret === 'void' ? null : rows[0].v
      })
    }
    if (!PRODUCT_TABLES.has(table)) throw new HttpError(404, { message: `Tabel tidak ada: ${table}` })
    const params = [...url.searchParams]
    const select = url.searchParams.get('select')
    const wantRows = req.method === 'GET' || (req.headers.prefer ?? '').includes('return=representation')
    return asUser(claims, async (c) => {
      const values = []
      const jsonRows = async (sql) => (await c.query(sql, values)).rows
      const cols = wantRows ? columns(table, select, 'r') : ''
      let rows
      if (req.method === 'GET') {
        let sql = `select ${cols} from public.${table} r${where(table, params, values)}`
        const order = url.searchParams.get('order')
        if (order) sql += ` order by ${order.split(',').map((o) => { const [k, d] = o.split('.'); return `r.${ident(k)} ${d === 'desc' ? 'desc' : 'asc'}` }).join(', ')}`
        if (url.searchParams.get('limit')) sql += ` limit ${Number(url.searchParams.get('limit'))}`
        rows = await jsonRows(`select row_to_json(q) j from (${sql}) q`)
      } else {
        let sql
        if (req.method === 'POST') {
          const list = Array.isArray(body) ? body : [body]
          const keys = Object.keys(list[0]).map(ident).join(', ')
          values.push(JSON.stringify(list))
          sql = `insert into public.${table} as r (${keys}) select ${keys} from json_populate_recordset(null::public.${table}, $1)`
        } else if (req.method === 'PATCH') {
          const keys = Object.keys(body).map(ident)
          values.push(JSON.stringify(body))
          sql = `update public.${table} r set ${keys.map((k) => `${k} = v.${k}`).join(', ')} from json_populate_record(null::public.${table}, $1) v${where(table, params, values)}`
        } else sql = `delete from public.${table} r${where(table, params, values)}`
        if (!wantRows) { await c.query(sql, values); return null }
        rows = await jsonRows(`with q as (${sql} returning ${cols}) select row_to_json(q) j from q`)
      }
      rows = rows.map((r) => r.j)
      if ((req.headers.accept ?? '').includes('vnd.pgrst.object')) {
        if (rows.length !== 1) throw new HttpError(406, { code: 'PGRST116', message: 'Cannot coerce the result to a single JSON object', details: `The result contains ${rows.length} rows` })
        return rows[0]
      }
      return rows
    })
  }

  // ---- Storage ----
  const safeFile = (name) => path.join(filesDir, crypto.createHash('sha256').update(name).digest('hex'))
  async function storage(req, route, raw) {
    const claims = verify(req)
    const [, bucket, name] = route.match(/^object\/([^/]+)(?:\/(.+))?$/) ?? []
    if (!bucket) throw new HttpError(404, { message: 'Belum didukung' })
    if (req.method === 'DELETE') {
      const names = JSON.parse(raw.toString()).prefixes
      return asUser(claims, async (c) => {
        const { rows } = await c.query('delete from storage.objects where bucket_id = $1 and name = any($2) returning name', [bucket, names])
        for (const r of rows) fs.rmSync(safeFile(r.name), { force: true })
        return rows
      })
    }
    let data = raw; let mime = req.headers['content-type'] ?? 'application/octet-stream'
    if (mime.startsWith('multipart/form-data')) {
      const form = await new Response(raw, { headers: { 'content-type': mime } }).formData()
      const file = [...form.values()].find((v) => typeof v !== 'string')
      data = Buffer.from(await file.arrayBuffer()); mime = file.type
    }
    const key = decodeURIComponent(name)
    await asUser(claims, (c) => c.query('insert into storage.objects (bucket_id, name, mime) values ($1, $2, $3)', [bucket, key, mime]))
    fs.writeFileSync(safeFile(key), data)
    return { Id: key, Key: `${bucket}/${key}` }
  }

  const web = http.createServer(async (req, res) => {
    const headers = {
      'access-control-allow-origin': req.headers.origin ?? '*',
      'access-control-allow-headers': req.headers['access-control-request-headers'] ?? '*',
      'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE', 'access-control-max-age': '600',
    }
    const send = (status, body) => {
      const empty = body === null || body === undefined
      res.writeHead(empty && status === 200 ? 204 : status, { ...headers, 'content-type': 'application/json' })
      res.end(empty ? undefined : JSON.stringify(body))
    }
    if (req.method === 'OPTIONS') { res.writeHead(204, headers); return res.end() }
    try {
      const url = new URL(req.url, 'http://lokal')
      const chunks = []; for await (const ch of req) chunks.push(ch)
      const raw = Buffer.concat(chunks)
      const p = url.pathname
      if (p.startsWith('/storage/v1/object/public/')) {
        const [, bucket, name] = p.match(/public\/([^/]+)\/(.+)$/)
        const key = decodeURIComponent(name)
        const row = (await pool.query('select mime from storage.objects where bucket_id = $1 and name = $2', [bucket, key])).rows[0]
        if (!row) return send(404, { message: 'Not found' })
        res.writeHead(200, { ...headers, 'content-type': row.mime }); return res.end(fs.readFileSync(safeFile(key)))
      }
      if (p.startsWith('/storage/v1/')) return send(200, await storage(req, p.slice(12), raw))
      const body = raw.length ? JSON.parse(raw.toString()) : undefined
      if (p.startsWith('/auth/v1/')) return send(200, await auth(req, p.slice(9), url, body ?? {}))
      if (p.startsWith('/rest/v1/')) return send(req.method === 'POST' && !p.includes('/rpc/') ? 201 : 200, await rest(req, p.slice(9), url, body))
      send(404, { message: 'Not found' })
    } catch (e) {
      if (!(e instanceof HttpError)) log(e)
      send(e.status ?? 500, e.body ?? { message: String(e.message) })
    }
  })
  await new Promise((ok, fail) => { web.once('error', fail); web.listen(port, '127.0.0.1', ok) })

  if (fresh) {
    await createUser('penyewa@example.com', 'demo-penyewa', { full_name: 'Raka Pratama', phone: '081200000001' })
    await createUser('admin@example.com', 'demo-admin', { full_name: 'Admin Toko', phone: '081200000002' })
    await pool.query(fs.readFileSync(path.join(ROOT, 'supabase/demo.sql'), 'utf8'))
  }

  return {
    pool, createUser, url: `http://127.0.0.1:${port}`, dir,
    async stop() {
      clearInterval(cron)
      web.closeAllConnections(); await new Promise((ok) => web.close(ok))
      await pool.end(); await server.stop()
    },
  }
}
