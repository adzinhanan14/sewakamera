import { CameraOff } from 'lucide-react'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button, ButtonLink } from '../components/ui/Button'
import { EmptyState } from '../components/ui/states'

export function NotFoundPage() {
  return (
    <main className="container-page py-12"><title>Halaman tidak ditemukan | Sewa Kamera</title>
      <EmptyState utama icon={<CameraOff />} title="Halaman tidak ditemukan" action={<ButtonLink to="/katalog" variant="primary">Lihat katalog</ButtonLink>}>Alamatnya salah atau halamannya sudah dipindah.</EmptyState>
    </main>
  )
}
export function HalamanError() {
  const e = useRouteError()
  if (isRouteErrorResponse(e) && e.status === 404) return <NotFoundPage />
  return (
    <main className="container-page py-12"><EmptyState utama title="Halaman gagal dibuka" action={<Button variant="primary" onClick={() => location.reload()}>Muat ulang</Button>}>Periksa internetmu, lalu muat ulang halaman ini.</EmptyState></main>
  )
}
