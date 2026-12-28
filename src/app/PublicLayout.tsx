import { Menu, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { Button } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { useAuth } from '../features/auth/auth-context'
import { useRental } from '../features/cart/rental-context'
import kredit from '../lib/photo-credits.json'
import { Logo } from './Logo'

export function PublicLayout() {
  const { user, isAdmin, loading } = useAuth()
  const { total } = useRental()
  const [menu, setMenu] = useState(false)
  const [foto, setFoto] = useState(false)
  const tautan = [
    { to: '/katalog', label: 'Katalog' },
    ...(user ? [{ to: '/pesanan', label: 'Pesanan saya' }, { to: '/profil', label: 'Profil' }] : []),
    ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
    ...(!user && !loading ? [{ to: '/masuk', label: 'Masuk' }] : []),
  ]
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#isi" className="sr-only z-50 rounded-control bg-ink px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Langsung ke isi</a>
      <header className="sticky top-0 z-40 border-b border-line bg-bg">
        <div className="container-page flex h-16 items-center gap-2">
          <Logo />
          <nav aria-label="Utama" className="ml-auto hidden items-center gap-1 md:flex">
            {tautan.map((t) => <NavLink key={t.to} to={t.to} className="flex min-h-11 items-center rounded-control px-3.5 font-semibold transition-colors duration-150 hover:bg-sunk aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8">{t.label}</NavLink>)}
          </nav>
          <Link to="/keranjang" data-keranjang className="relative grid size-11 place-items-center rounded-control transition-colors duration-150 hover:bg-sunk max-md:ml-auto" aria-label={`Keranjang, ${total} unit`}>
            <ShoppingBag className="size-6" aria-hidden />
            {total > 0 && <span key={total} className="bump num absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-xs font-bold text-white">{total}</span>}
          </Link>
          <button type="button" className="grid size-11 place-items-center rounded-control hover:bg-sunk md:hidden" aria-label="Buka menu" onClick={() => setMenu(true)}><Menu className="size-6" aria-hidden /></button>
        </div>
      </header>
      <div id="isi" tabIndex={-1} className="grow outline-none"><Outlet /></div>
      <footer className="border-t border-line">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-6 text-sm text-muted">
          <p>Project portofolio. Pembayaran di website ini hanya simulasi.</p>
          <button type="button" className="min-h-11 font-semibold text-ink underline underline-offset-4" onClick={() => setFoto(true)}>Kredit foto</button>
        </div>
      </footer>
      <Dialog open={menu} onClose={() => setMenu(false)} title="Menu">
        <nav aria-label="Menu HP" className="flex flex-col">{tautan.map((t) => <NavLink key={t.to} to={t.to} onClick={() => setMenu(false)} className="flex min-h-13 items-center border-b border-line text-lg font-semibold last:border-0">{t.label}</NavLink>)}</nav>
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
