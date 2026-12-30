import { CalendarRange, Camera, ClipboardList, LayoutDashboard, LogOut, Store } from 'lucide-react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { useKeluar } from '../features/auth/useKeluar'
import { Logo } from './Logo'

const MENU = [['/admin', 'Ringkasan', LayoutDashboard], ['/admin/pesanan', 'Pesanan', ClipboardList], ['/admin/kalender', 'Kalender', CalendarRange], ['/admin/alat', 'Alat', Camera]] as const
const samping = 'flex min-h-11 items-center gap-2.5 rounded-control px-3 font-semibold transition-colors duration-150 hover:bg-sunk'

export default function AdminLayout() {
  const keluar = useKeluar()
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_1fr]">
      <header className="flex items-center border-line bg-surface max-lg:border-b max-lg:px-4 max-lg:py-1.5 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:border-r lg:p-4">
        <div className="mr-auto lg:mr-0 lg:pb-5"><Logo admin /></div>
        {/* Di HP: empat menu tetap terlihat di bawah layar. Di desktop: kolom samping. */}
        <nav aria-label="Admin" data-bar-bawah className="max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:grid max-lg:grid-cols-4 max-lg:border-t max-lg:border-line max-lg:bg-surface max-lg:px-1 max-lg:pt-1 max-lg:pb-[max(4px,env(safe-area-inset-bottom))] lg:flex lg:flex-col lg:gap-1">
          {MENU.map(([to, label, Ikon]) => (
            <NavLink key={to} to={to} end={to === '/admin'}
              className="flex items-center rounded-control font-semibold transition-colors duration-150 hover:bg-sunk aria-[current=page]:bg-ink aria-[current=page]:text-white max-lg:min-h-14 max-lg:flex-col max-lg:justify-center max-lg:gap-0.5 max-lg:text-xs lg:min-h-11 lg:gap-2.5 lg:px-3">
              <Ikon className="size-5" aria-hidden />{label}
            </NavLink>
          ))}
        </nav>
        <div className="flex lg:mt-auto lg:flex-col lg:gap-1">
          <Link to="/" className={samping}><Store className="size-5" aria-hidden /><span className="max-sm:sr-only">Lihat toko</span></Link>
          <button type="button" className={samping} onClick={() => void keluar()}><LogOut className="size-5" aria-hidden /><span className="max-sm:sr-only">Keluar</span></button>
        </div>
      </header>
      <main className="min-w-0 px-4 py-6 max-lg:pb-24 sm:px-6 lg:px-10 lg:py-8"><div className="mx-auto max-w-[1240px]"><Outlet /></div></main>
      <ScrollRestoration />
    </div>
  )
}
