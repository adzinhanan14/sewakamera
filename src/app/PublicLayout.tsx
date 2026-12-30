import { Menu, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { Button } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { useAuth } from '../features/auth/auth-context'
import { useKeluar } from '../features/auth/useKeluar'
import { useRental } from '../features/cart/rental-context'
import kredit from '../lib/photo-credits.json'
import { AkunMenu } from './AkunMenu'
import { Logo } from './Logo'

const navUtama = 'flex min-h-11 items-center rounded-control px-3.5 font-semibold transition-colors duration-150 hover:bg-sunk aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8'

const KATEGORI = [['kamera', 'Kamera'], ['lensa', 'Lensa'], ['lighting', 'Lighting'], ['aksesori', 'Aksesori']] as const
const tautanKaki = 'flex min-h-9 w-fit items-center text-muted underline-offset-4 hover:text-ink hover:underline'
const barisMenu = 'flex min-h-13 items-center border-b border-line text-left text-lg font-semibold last:border-0'

export function PublicLayout() {
  const { user, profile, isAdmin, loading } = useAuth()
  const keluar = useKeluar()
  const { total } = useRental()
  const [menu, setMenu] = useState(false)
  const [foto, setFoto] = useState(false)
  const utama = [{ to: '/katalog', label: 'Katalog' }, { to: '/#cara-sewa', label: 'Cara sewa' }]
  const akun = [
    ...(user ? [{ to: '/pesanan', label: 'Pesanan saya' }, { to: '/profil', label: 'Profil' }] : []),
    ...(isAdmin ? [{ to: '/admin', label: 'Dashboard admin' }] : []),
    ...(!user && !loading ? [{ to: '/masuk', label: 'Masuk' }] : []),
  ]
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#isi" className="sr-only z-50 rounded-control bg-ink px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Langsung ke isi</a>
      <header className="sticky top-0 z-40 border-b border-line bg-bg">
        <div className="container-page flex h-16 items-center gap-2">
          <Logo />
          <nav aria-label="Utama" className="ml-auto hidden items-center gap-1 md:flex">
            <NavLink to="/katalog" className={navUtama}>Katalog</NavLink>
            <Link to="/#cara-sewa" className={navUtama}>Cara sewa</Link>
            {!user && !loading && <NavLink to="/masuk" className={navUtama}>Masuk</NavLink>}
          </nav>
          {user && <div className="hidden md:block"><AkunMenu /></div>}
          <Link to="/keranjang" data-keranjang className="relative grid size-11 place-items-center rounded-control transition-colors duration-150 hover:bg-sunk max-md:ml-auto" aria-label={`Keranjang, ${total} unit`}>
            <ShoppingBag className="size-6" aria-hidden />
            {total > 0 && <span key={total} className="bump num absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-xs font-bold text-white">{total}</span>}
          </Link>
          <button type="button" className="grid size-11 place-items-center rounded-control hover:bg-sunk md:hidden" aria-label="Buka menu" onClick={() => setMenu(true)}><Menu className="size-6" aria-hidden /></button>
        </div>
      </header>
      <div id="isi" tabIndex={-1} className="grow outline-none"><Outlet /></div>
      <footer className="border-t border-line">
        <div className="container-page grid grid-cols-2 gap-8 pt-10 pb-8 sm:grid-cols-[1.6fr_1fr_1fr]">
          <div className="max-sm:col-span-2"><Logo /><p className="mt-2 max-w-[38ch] text-muted">Sewa kamera, lensa, lighting, dan aksesori per hari. Stok mengikuti tanggal yang kamu pilih.</p></div>
          <nav aria-label="Kategori alat"><h2 className="mb-1 text-base">Alat</h2>{KATEGORI.map(([slug, nama]) => <Link key={slug} to={`/katalog?kategori=${slug}`} className={tautanKaki}>{nama}</Link>)}</nav>
          <nav aria-label="Bantuan"><h2 className="mb-1 text-base">Bantuan</h2><Link to="/#cara-sewa" className={tautanKaki}>Cara sewa</Link><Link to="/#aturan" className={tautanKaki}>Aturan dan denda</Link><Link to="/pesanan" className={tautanKaki}>Cek pesanan</Link></nav>
        </div>
        <div className="container-page"><div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-line py-3 text-sm text-muted">
          <p>Project portofolio. Pembayaran di website ini hanya simulasi.</p>
          <button type="button" className="min-h-11 font-semibold text-ink underline underline-offset-4" onClick={() => setFoto(true)}>Kredit foto</button>
        </div></div>
      </footer>
      <Dialog open={menu} onClose={() => setMenu(false)} title="Menu">
        {user && <p className="mb-2 text-muted">Masuk sebagai <strong className="text-ink">{profile?.full_name || user.email}</strong></p>}
        <nav aria-label="Menu HP" className="flex flex-col">
          {[...utama, ...akun].map((t) => <Link key={t.to} to={t.to} onClick={() => setMenu(false)} className={barisMenu}>{t.label}</Link>)}
          {user && <button type="button" className={barisMenu} onClick={() => { setMenu(false); void keluar() }}>Keluar</button>}
        </nav>
      </Dialog>
      <Dialog open={foto} onClose={() => setFoto(false)} title="Kredit foto" footer={<Button onClick={() => setFoto(false)}>Tutup</Button>}>
        <p className="mb-4 max-w-[60ch]">Foto berasal dari Wikimedia Commons. Semua foto dipotong dan dikompres dari aslinya.</p>
        <ul className="max-w-[70ch] divide-y divide-line text-sm">
          {kredit.map((k) => <li key={k.file} className="py-2.5"><a className="font-semibold underline underline-offset-4" href={k.source} target="_blank" rel="noreferrer">{k.title}</a><br />{k.author}, <a className="underline underline-offset-4" href={k.licenseUrl} target="_blank" rel="noreferrer">{k.license}</a></li>)}
        </ul>
      </Dialog>
      <ScrollRestoration getKey={(l) => (l.pathname === '/katalog' ? l.pathname : l.key)} />
    </div>
  )
}
