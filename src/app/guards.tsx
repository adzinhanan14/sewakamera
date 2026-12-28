import { ShieldX } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { ButtonLink } from '../components/ui/Button'
import { EmptyState, ErrorState, Loading, Skeleton } from '../components/ui/states'
import { useAuth } from '../features/auth/auth-context'

const Memuat = () => <Loading label="Memeriksa akun"><div className="container-page space-y-4 py-10"><Skeleton className="h-10 w-60" /><Skeleton className="h-64" /></div></Loading>

/** Penjaga tampilan. Pengamanan sebenarnya ada di RLS dan fungsi database. */
export function ButuhMasuk() {
  const { user, loading } = useAuth()
  const { pathname, search } = useLocation()
  if (!user && !loading) return <Navigate to={`/masuk?lanjut=${encodeURIComponent(pathname + search)}`} replace />
  if (loading) return <Memuat />
  return <Outlet />
}

export function ButuhAdmin() {
  const { user, isAdmin, loading, error } = useAuth()
  const { pathname, search } = useLocation()
  if (!user && !loading) return <Navigate to={`/masuk?lanjut=${encodeURIComponent(pathname + search)}`} replace />
  if (loading) return <Memuat />
  if (error) return <div className="container-page py-10"><ErrorState error={error} /></div>
  if (!isAdmin) {
    return (
      <main className="container-page py-10">
        <EmptyState utama icon={<ShieldX />} title="Halaman ini khusus admin" action={<ButtonLink to="/katalog" variant="primary">Lihat katalog</ButtonLink>}>
          Akunmu terdaftar sebagai penyewa. Masuk dengan akun admin untuk membukanya.
        </EmptyState>
      </main>
    )
  }
  return <Outlet />
}
