import { CalendarRange, Camera, ClipboardList, LayoutDashboard, LogOut, Store } from 'lucide-react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { useAuth } from '../features/auth/auth-context'
import { Logo } from './Logo'

const MENU = [['/admin', 'Ringkasan', LayoutDashboard], ['/admin/pesanan', 'Pesanan', ClipboardList], ['/admin/kalender', 'Kalender', CalendarRange], ['/admin/alat', 'Alat', Camera]] as const
const item = 'flex min-h-11 shrink-0 items-center gap-2.5 rounded-control px-3 font-semibold transition-colors duration-150 hover:bg-sunk aria-[current=page]:bg-ink aria-[current=page]:text-white'

export default function AdminLayout() {
  const { signOut } = useAuth()
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_1fr]">
      <header className="border-line bg-surface max-lg:border-b lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r lg:p-4">
        <div className="px-4 py-2 lg:p-0 lg:pb-5"><Logo admin /></div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-2 lg:grow lg:flex-col lg:p-0">
          {MENU.map(([to, label, Ikon]) => <NavLink key={to} to={to} end={to === '/admin'} className={item}><Ikon className="size-5" aria-hidden />{label}</NavLink>)}
          <span className="lg:mt-auto" />
          <Link to="/" className={item}><Store className="size-5" aria-hidden />Lihat toko</Link>
          <button type="button" className={item} onClick={() => void signOut()}><LogOut className="size-5" aria-hidden />Keluar</button>
        </nav>
      </header>
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8"><div className="mx-auto max-w-[1240px]"><Outlet /></div></main>
      <ScrollRestoration />
    </div>
  )
}
