import { PackagePlus, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { Photo } from '../../components/Photo'
import { ButtonLink } from '../../components/ui/Button'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { formatRupiah } from '../../lib/format'
import { useAdminProducts } from './queries'

export default function AdminProductsPage() {
  const q = useAdminProducts()
  const tambah = <ButtonLink to="/admin/alat/baru" variant="primary"><Plus className="size-4" aria-hidden />Tambah alat</ButtonLink>
  return (
    <>
      <title>Alat | Admin Sewa Kamera</title>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">Alat</h1>{tambah}</div>
      <div className="mt-6">
        {q.isPending ? <Loading label="Memuat alat"><div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div></Loading>
          : q.isError ? <ErrorState error={q.error} onRetry={() => void q.refetch()} />
          : q.data.length === 0 ? <EmptyState icon={<PackagePlus />} title="Belum ada alat" action={tambah} />
          : <ul className="num border-t border-ink">
            {q.data.map((p) => {
              const siap = p.units.filter((u) => u.status === 'available').length
              return (
                <li key={p.id} className="relative grid grid-cols-[72px_1fr] items-center gap-x-4 gap-y-1 border-b border-line py-3 transition-colors duration-150 hover:bg-sunk md:grid-cols-[72px_1.6fr_1fr_1fr_110px]">
                  <Photo image={p.product_images[0] && { ...p.product_images[0], alt: '' }} sizes="72px" className={`h-[54px] w-[72px] rounded-control border border-line max-md:row-span-2 ${p.is_active ? '' : 'opacity-50'}`} />
                  <span><Link to={`/admin/alat/${p.id}`} className="font-bold after:absolute after:inset-0">{p.name}</Link><span className="block text-sm text-muted">{p.categories?.name}</span></span>
                  <span className="max-md:hidden">{formatRupiah(p.daily_price)} per hari</span>
                  <span className="max-md:text-sm">{siap} dari {p.units.length} unit siap sewa</span>
                  <span className={`text-sm font-semibold max-md:hidden ${p.is_active ? 'text-ok' : 'text-muted'}`}>{p.is_active ? 'Aktif' : 'Nonaktif'}</span>
                </li>
              )
            })}
          </ul>}
      </div>
    </>
  )
}
