import { Link } from 'react-router'

/** Label gantung dengan lensa: bentuk yang sama dengan label stok di rak. */
export function Logo({ admin }: { admin?: boolean }) {
  return (
    <Link to={admin ? '/admin' : '/'} className="flex min-h-11 items-center gap-2 rounded-control text-lg font-bold [font-stretch:110%]">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden><path d="M9 3h14l6 8v15a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V11z" fill="#14181B" /><circle cx="16" cy="9" r="2" fill="#F6F7F8" /><circle cx="16" cy="20" r="6" fill="none" stroke="#FFC21A" strokeWidth="2.5" /><circle cx="16" cy="20" r="2" fill="#FFC21A" /></svg>
      <span className={`whitespace-nowrap ${admin ? 'flex items-baseline gap-2 leading-tight lg:flex-col lg:gap-0' : ''}`}>Sewa Kamera{admin && <span className="text-sm font-medium text-muted">Admin</span>}</span>
    </Link>
  )
}
