import { ChevronDown, ClipboardList, LayoutDashboard, LogOut, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../features/auth/auth-context'
import { useKeluar } from '../features/auth/useKeluar'

const item = 'flex min-h-11 w-full items-center gap-3 rounded-control px-3 font-semibold transition-colors duration-150 hover:bg-sunk'

/** Menu akun di header. Pintu ke dashboard ada di sini, hanya untuk admin. */
export function AkunMenu() {
  const { user, profile, isAdmin } = useAuth()
  const keluar = useKeluar()
  const [buka, setBuka] = useState(false)
  const kotak = useRef<HTMLDivElement>(null)
  const tombol = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!buka) return
    const luar = (e: PointerEvent) => { if (!kotak.current?.contains(e.target as Node)) setBuka(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setBuka(false); tombol.current?.focus() } }
    document.addEventListener('pointerdown', luar)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', luar); document.removeEventListener('keydown', esc) }
  }, [buka])

  const nama = profile?.full_name || 'Akun'
  const tutup = () => setBuka(false)
  return (
    <div ref={kotak} className="relative" onBlur={(e) => { if (e.relatedTarget && !kotak.current?.contains(e.relatedTarget)) tutup() }}>
      <button ref={tombol} type="button" aria-expanded={buka} aria-controls="menu-akun" aria-label={`Akun ${nama}`} onClick={() => setBuka(!buka)}
        className="flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold transition-colors duration-150 hover:bg-sunk aria-expanded:bg-sunk">
        <UserRound className="size-5" aria-hidden /><span className="max-w-32 truncate">{nama.split(' ')[0]}</span>
        <ChevronDown className={`size-4 transition-transform duration-150 ${buka ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {buka && (
        <nav id="menu-akun" aria-label="Akun" className="absolute top-full right-0 mt-2 w-64 rounded-panel border border-ink bg-surface p-2">
          <p className="mb-2 border-b border-line px-3 pt-1 pb-3"><strong className="block truncate">{nama}</strong><span className="block truncate text-sm text-muted">{user?.email}</span></p>
          <Link to="/pesanan" className={item} onClick={tutup}><ClipboardList className="size-5" aria-hidden />Pesanan saya</Link>
          <Link to="/profil" className={item} onClick={tutup}><UserRound className="size-5" aria-hidden />Profil</Link>
          {isAdmin && <Link to="/admin" className={item} onClick={tutup}><LayoutDashboard className="size-5" aria-hidden />Dashboard admin</Link>}
          <button type="button" className={item} onClick={() => { tutup(); void keluar() }}><LogOut className="size-5" aria-hidden />Keluar</button>
        </nav>
      )}
    </div>
  )
}
