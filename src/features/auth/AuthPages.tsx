import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { useToast } from '../../components/ui/toast-context'
import { pesanError } from '../../lib/errors'
import { tujuanAman } from '../../lib/redirect'
import { dariTautanReset, supabase, tautanError } from '../../lib/supabase'
import { useAuth } from './auth-context'

const email = z.string().trim().pipe(z.email('Tulis email yang benar, misalnya nama@email.com'))
const passwordBaru = z.string().min(8, 'Password minimal 8 karakter').max(72, 'Password maksimal 72 karakter')
const telepon = z.string().trim().regex(/^(\+62|0)[0-9\s-]{8,15}$/, 'Tulis nomor HP yang benar, misalnya 081234567890')

function Kerangka({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <main className="container-page grid gap-10 py-10 md:grid-cols-[minmax(0,420px)_1fr] md:py-16">
      <title>{`${judul} | Sewa Kamera`}</title>
      <div>
        <h1 className="mb-6 text-3xl">{judul}</h1>
        {children}
      </div>
      <div className="hidden overflow-hidden rounded-panel bg-ink md:block">
        <img src="/images/alat/sony-a7-iv.webp" alt="" className="size-full max-h-[560px] object-cover" />
      </div>
    </main>
  )
}
const Galat = ({ children }: { children: ReactNode }) => <p role="alert" className="shake rounded-control border border-bad px-3 py-2 font-medium text-bad">{children}</p>

/** Akun demo bersifat publik dan opsional: format "email:password". */
const demo = [
  ['Penyewa', import.meta.env.VITE_DEMO_PENYEWA as string | undefined],
  ['Admin', import.meta.env.VITE_DEMO_ADMIN as string | undefined],
].flatMap(([peran, v]) => (v?.includes(':') ? [{ peran: peran!, email: v.slice(0, v.indexOf(':')), password: v.slice(v.indexOf(':') + 1) }] : []))

/** Semua akun kembali ke halaman yang tadi dituju, atau beranda. Admin diberi tahu letak dashboardnya. */
function SudahMasuk({ ke, admin }: { ke: string; admin: boolean }) {
  const toast = useToast()
  const sudah = useRef(false)
  useEffect(() => {
    if (admin && !ke.startsWith('/admin') && !sudah.current) { sudah.current = true; toast('Kamu masuk sebagai admin. Dashboard bisa dibuka dari menu.') }
  }, [admin, ke, toast])
  return <Navigate to={ke} replace />
}

const skemaMasuk = z.object({ email, password: z.string().min(1, 'Isi password') })
export function MasukPage() {
  const { user, loading, isAdmin } = useAuth()
  const [params] = useSearchParams()
  const lanjut = params.get('lanjut')
  const [galat, setGalat] = useState('')
  const f = useForm({ resolver: zodResolver(skemaMasuk), defaultValues: { email: '', password: '' } })
  if (user && !loading) return <SudahMasuk ke={tujuanAman(lanjut)} admin={isAdmin} />

  const kirim = f.handleSubmit(async (v) => {
    setGalat('')
    const { error } = await supabase.auth.signInWithPassword(v)
    if (error) setGalat(pesanError(error))
  })
  return (
    <Kerangka judul="Masuk">
      {lanjut?.startsWith('/checkout') && <p className="mb-5 text-muted">Masuk dulu untuk membuat pesanan. Isi keranjangmu tetap tersimpan.</p>}
      <form onSubmit={kirim} noValidate className="space-y-5">
        <Input label="Email" type="email" autoComplete="email" error={f.formState.errors.email?.message} {...f.register('email')} />
        <Input label="Password" type="password" autoComplete="current-password" error={f.formState.errors.password?.message} {...f.register('password')} />
        {galat && <Galat key={f.formState.submitCount}>{galat}</Galat>}
        <Button type="submit" variant="primary" className="w-full" loading={f.formState.isSubmitting}>Masuk</Button>
      </form>
      <p className="mt-5 flex flex-wrap justify-between gap-3">
        <Link className="font-semibold underline underline-offset-4" to={`/daftar${lanjut ? `?lanjut=${encodeURIComponent(lanjut)}` : ''}`}>Buat akun baru</Link>
        <Link className="underline underline-offset-4" to="/reset-password">Lupa password</Link>
      </p>
      {demo.length > 0 && (
        <section className="mt-8 border-t border-line pt-5">
          <h2 className="text-base">Coba dengan akun demo</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {demo.map((d) => <Button key={d.peran} size="sm" onClick={() => { f.reset({ email: d.email, password: d.password }); void kirim() }}>Masuk sebagai {d.peran.toLowerCase()}</Button>)}
          </div>
        </section>
      )}
    </Kerangka>
  )
}

const skemaDaftar = z.object({ full_name: z.string().trim().min(2, 'Tulis nama lengkapmu').max(100, 'Nama terlalu panjang'), phone: telepon, email, password: passwordBaru })
export function DaftarPage() {
  const { user, loading } = useAuth()
  const [params] = useSearchParams()
  const lanjut = params.get('lanjut')
  const [galat, setGalat] = useState('')
  const [cekEmail, setCekEmail] = useState('')
  const f = useForm({ resolver: zodResolver(skemaDaftar), defaultValues: { full_name: '', phone: '', email: '', password: '' } })
  if (user && !loading) return <Navigate to={tujuanAman(lanjut)} replace />

  const kirim = f.handleSubmit(async ({ email, password, ...data }) => {
    setGalat('')
    const { data: hasil, error } = await supabase.auth.signUp({ email, password, options: { data, emailRedirectTo: location.origin + tujuanAman(lanjut) } })
    if (error) return setGalat(pesanError(error))
    if (!hasil.session) setCekEmail(email)
  })
  const e = f.formState.errors
  if (cekEmail) {
    return (
      <Kerangka judul="Cek emailmu">
        <MailCheck className="mb-4 size-10" aria-hidden />
        <p>Buka tautan konfirmasi yang dikirim ke <strong>{cekEmail}</strong>. Setelah itu kamu bisa masuk. Bila email ini sudah pernah terdaftar, langsung <Link to="/masuk" className="font-semibold underline underline-offset-4">masuk</Link>.</p>
      </Kerangka>
    )
  }
  return (
    <Kerangka judul="Buat akun">
      <form onSubmit={kirim} noValidate className="space-y-5">
        <Input label="Nama lengkap" autoComplete="name" hint="Samakan dengan identitas yang kamu bawa saat ambil alat." error={e.full_name?.message} {...f.register('full_name')} />
        <Input label="Nomor HP" type="tel" autoComplete="tel" error={e.phone?.message} {...f.register('phone')} />
        <Input label="Email" type="email" autoComplete="email" error={e.email?.message} {...f.register('email')} />
        <Input label="Password" type="password" autoComplete="new-password" hint="Minimal 8 karakter." error={e.password?.message} {...f.register('password')} />
        {galat && <Galat key={f.formState.submitCount}>{galat}</Galat>}
        <Button type="submit" variant="primary" className="w-full" loading={f.formState.isSubmitting}>Buat akun</Button>
      </form>
      <p className="mt-5">Sudah punya akun? <Link className="font-semibold underline underline-offset-4" to={`/masuk${lanjut ? `?lanjut=${encodeURIComponent(lanjut)}` : ''}`}>Masuk</Link></p>
    </Kerangka>
  )
}

const skemaEmail = z.object({ email })
const skemaPassword = z.object({ password: passwordBaru })
export function ResetPasswordPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [galat, setGalat] = useState(tautanError ? 'Tautan reset sudah tidak berlaku. Minta tautan baru.' : '')
  const [terkirim, setTerkirim] = useState(false)
  const fe = useForm({ resolver: zodResolver(skemaEmail), defaultValues: { email: '' } })
  const fp = useForm({ resolver: zodResolver(skemaPassword), defaultValues: { password: '' } })

  if (dariTautanReset && (user || loading)) {
    return (
      <Kerangka judul="Buat password baru">
        <form noValidate className="space-y-5" onSubmit={fp.handleSubmit(async ({ password }) => {
          setGalat('')
          const { error } = await supabase.auth.updateUser({ password })
          if (error) return setGalat(pesanError(error))
          toast('Password baru tersimpan')
          void navigate('/', { replace: true })
        })}>
          <Input label="Password baru" type="password" autoComplete="new-password" hint="Minimal 8 karakter." error={fp.formState.errors.password?.message} {...fp.register('password')} />
          {galat && <Galat>{galat}</Galat>}
          <Button type="submit" variant="primary" className="w-full" loading={fp.formState.isSubmitting} disabled={!user}>Simpan password</Button>
        </form>
      </Kerangka>
    )
  }
  return (
    <Kerangka judul="Reset password">
      {terkirim ? (
        <p role="status">Bila emailmu terdaftar, tautan untuk membuat password baru sudah dikirim. Periksa juga folder spam.</p>
      ) : (
        <form noValidate className="space-y-5" onSubmit={fe.handleSubmit(async ({ email }) => {
          setGalat('')
          const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/reset-password` })
          if (error) return setGalat(pesanError(error))
          setTerkirim(true)
        })}>
          <Input label="Email" type="email" autoComplete="email" error={fe.formState.errors.email?.message} {...fe.register('email')} />
          {galat && <Galat>{galat}</Galat>}
          <Button type="submit" variant="primary" className="w-full" loading={fe.formState.isSubmitting}>Kirim tautan reset</Button>
        </form>
      )}
      <p className="mt-5"><Link className="font-semibold underline underline-offset-4" to="/masuk">Kembali ke halaman masuk</Link></p>
    </Kerangka>
  )
}
