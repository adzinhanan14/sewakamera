import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, PackageX } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
import { Input, Select, Textarea } from '../../components/ui/Field'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { useToast } from '../../components/ui/toast-context'
import { pesanError } from '../../lib/errors'
import { supabase } from '../../lib/supabase'
import { daftarSpesifikasi, useCategories } from '../catalog/queries'
import { PhotoManager } from './PhotoManager'
import { UnitManager } from './UnitManager'
import { useAdminProducts, type AdminProduct } from './queries'
import { buatSlug, teksKeSpesifikasi } from './spesifikasi'

export default function AdminProductPage() {
  const { id } = useParams()
  const q = useAdminProducts()
  const baru = id === 'baru'
  const p = q.data?.find((x) => String(x.id) === id)
  return (
    <>
      <Link to="/admin/alat" className="mb-3 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"><ArrowLeft className="size-4" aria-hidden />Semua alat</Link>
      {baru ? <Form key="baru" /> : q.isPending ? <Loading label="Memuat alat"><Skeleton className="h-96" /></Loading>
        : q.isError ? <ErrorState error={q.error} onRetry={() => void q.refetch()} />
        : p ? <><Form key={p.id} p={p} /><div className="mt-12 space-y-12"><UnitManager p={p} /><PhotoManager p={p} /></div></>
        : <EmptyState utama icon={<PackageX />} title="Alat tidak ditemukan" />}
    </>
  )
}

const uang = (min: number, pesan: string) => z.string().trim().regex(/^\d+$/, 'Tulis angka saja, tanpa titik').refine((v) => Number(v) >= min && Number(v) <= 2_000_000_000, pesan)
const skema = z.object({
  name: z.string().trim().min(2, 'Isi nama alat').max(120, 'Nama terlalu panjang'),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Pakai huruf kecil, angka, dan tanda hubung'),
  brand: z.string().trim().min(1, 'Isi merek'), category_id: z.string().min(1, 'Pilih kategori'),
  description: z.string().trim(), specs: z.string(), daily_price: uang(1, 'Harga harus lebih dari 0'), deposit: uang(0, 'Deposit tidak valid'), is_active: z.boolean(),
})

function Form({ p }: { p?: AdminProduct }) {
  const kategori = useCategories()
  const qc = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const f = useForm({
    resolver: zodResolver(skema),
    defaultValues: {
      name: p?.name ?? '', slug: p?.slug ?? '', brand: p?.brand ?? '', category_id: p ? String(p.category_id) : '', description: p?.description ?? '',
      specs: p ? daftarSpesifikasi(p.specs).map(([k, v]) => `${k}: ${v}`).join('\n') : '', daily_price: p ? String(p.daily_price) : '', deposit: p ? String(p.deposit) : '0', is_active: p?.is_active ?? true,
    },
  })
  const e = f.formState.errors
  const kirim = f.handleSubmit(async (v) => {
    const isi = { ...v, category_id: Number(v.category_id), daily_price: Number(v.daily_price), deposit: Number(v.deposit), specs: teksKeSpesifikasi(v.specs) }
    const { data, error } = p
      ? await supabase.from('products').update(isi).eq('id', p.id).select('id').single()
      : await supabase.from('products').insert(isi).select('id').single()
    if (error) {
      if (error.code === '23505') f.setError('slug', { message: 'Alamat ini sudah dipakai alat lain' })
      else toast(pesanError(error), 'gagal')
      return
    }
    await Promise.all([qc.invalidateQueries({ queryKey: ['admin'] }), qc.invalidateQueries({ queryKey: ['produk'] }), qc.invalidateQueries({ queryKey: ['stok'] })])
    toast(p ? 'Perubahan tersimpan' : 'Alat ditambahkan. Sekarang isi unit dan fotonya.')
    if (!p) void navigate(`/admin/alat/${data.id}`, { replace: true })
  })
  return (
    <form noValidate onSubmit={kirim}>
      <title>{`${p?.name ?? 'Tambah alat'} | Admin Sewa Kamera`}</title>
      <h1 className="text-3xl">{p?.name ?? 'Tambah alat'}</h1>
      <div className="mt-6 grid max-w-3xl gap-5 sm:grid-cols-2">
        <Input label="Nama alat" error={e.name?.message} {...f.register('name', { onChange: (ev) => { if (!p && !f.formState.dirtyFields.slug) f.setValue('slug', buatSlug(ev.target.value)) } })} />
        <Input label="Alamat halaman" hint="Muncul setelah /alat/ di URL." error={e.slug?.message} {...f.register('slug')} />
        <Input label="Merek" error={e.brand?.message} {...f.register('brand')} />
        <Select key={kategori.data?.length} label="Kategori" error={e.category_id?.message ?? (kategori.isError ? 'Kategori gagal dimuat' : undefined)} {...f.register('category_id')}>
          <option value="">Pilih kategori</option>{kategori.data?.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
        </Select>
        <Input label="Harga per hari (rupiah)" inputMode="numeric" error={e.daily_price?.message} {...f.register('daily_price')} />
        <Input label="Deposit (rupiah)" inputMode="numeric" error={e.deposit?.message} {...f.register('deposit')} />
        <div className="sm:col-span-2"><Textarea label="Deskripsi" {...f.register('description')} /></div>
        <div className="sm:col-span-2"><Textarea label="Spesifikasi" rows={6} hint="Satu per baris, misalnya Mount: Sony E" {...f.register('specs')} /></div>
        <label className="flex min-h-11 items-center gap-3 font-medium sm:col-span-2"><input type="checkbox" className="size-5 accent-ink" {...f.register('is_active')} />Tampilkan di katalog</label>
      </div>
      <Button className="mt-5" type="submit" variant="primary" loading={f.formState.isSubmitting}>{p ? 'Simpan perubahan' : 'Tambah alat'}</Button>
    </form>
  )
}
