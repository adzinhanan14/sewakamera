import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ShoppingBag } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Field'
import { EmptyState, ErrorState, Loading, Skeleton } from '../../components/ui/states'
import { pesanError } from '../../lib/errors'
import { formatRentang, formatRupiah } from '../../lib/format'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../auth/auth-context'
import { useCart } from '../cart/useCart'
import { FotoAlat } from './FotoAlat'

export default function CheckoutPage() {
  const c = useCart()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [catatan, setCatatan] = useState('')
  const terkirim = useRef(false)

  const buat = useMutation({
    mutationFn: async () => {
      // Hanya tanggal, alat, jumlah, dan catatan. Harga dihitung database.
      const { data, error } = await supabase.rpc('create_booking', {
        p_start: c.start!, p_end: c.end!, p_note: catatan,
        p_items: c.items.map((i) => ({ product_id: i.productId, qty: i.qty })),
      })
      if (error) throw error
      return data
    },
    onSuccess: (id) => { c.clear(); void navigate(`/pesanan/${id}`, { replace: true }) },
    onError: () => { terkirim.current = false },
    onSettled: () => { void qc.invalidateQueries({ queryKey: ['stok'] }); void qc.invalidateQueries({ queryKey: ['pesanan'] }); void qc.invalidateQueries({ queryKey: ['produk'] }) },
  })
  const kirim = () => { if (terkirim.current) return; terkirim.current = true; buat.mutate() }
  const baris = 'flex justify-between gap-4 py-2.5'

  if (buat.isSuccess) return <main className="container-page py-10"><Loading label="Membuka pesanan"><Skeleton className="h-96" /></Loading></main>
  return (
    <main className="container-page py-8 lg:py-10">
      <title>Checkout | Sewa Kamera</title>
      <h1 className="text-3xl lg:text-4xl">Periksa pesanan</h1>
      <div className="mt-6">
        {!c.items.length || !c.hari ? (
          <EmptyState icon={<ShoppingBag />} title={c.items.length ? 'Tanggal belum dipilih' : 'Keranjang masih kosong'} action={<ButtonLink variant="primary" to={c.items.length ? '/keranjang' : '/katalog'}>{c.items.length ? 'Buka keranjang' : 'Lihat katalog'}</ButtonLink>} />
        ) : c.produk.isError ? <ErrorState error={c.produk.error} onRetry={() => void c.produk.refetch()} />
          : c.produk.isPending ? <Loading label="Memuat rincian"><Skeleton className="h-96" /></Loading> : (
            <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
              <div className="space-y-8">
                <section className="grid gap-4 border-y border-line py-4 sm:grid-cols-2">
                  <div><h2 className="text-sm font-medium text-muted">Tanggal sewa</h2><p className="num text-lg font-bold">{formatRentang(c.start!, c.end!)}</p><p className="num text-muted">{c.hari} hari</p></div>
                  <div><h2 className="text-sm font-medium text-muted">Penyewa</h2><p className="text-lg font-bold">{profile?.full_name || 'Nama belum diisi'}</p><p className="num text-muted">{profile?.phone || 'Nomor HP belum diisi'} <Link to="/profil" className="ml-1 font-semibold text-ink underline underline-offset-4">Ubah</Link></p></div>
                </section>
                <section>
                  <h2 className="text-xl">Alat</h2>
                  <ul className="num mt-3 divide-y divide-line border-y border-line">
                    {c.lines.map((l) => (
                      <li key={l.productId} className="py-3">
                        <div className="flex items-center gap-4"><FotoAlat productId={l.productId} className="w-16 sm:w-20" /><span className="min-w-0 grow"><strong>{l.product?.name ?? 'Alat tidak tersedia'}</strong><span className="block text-sm text-muted">{l.qty} unit</span></span>{l.product && <span>{formatRupiah(l.product.daily_price * l.qty * c.hari)}</span>}</div>
                        {l.masalah && <p className="mt-1 font-medium text-bad">{l.masalah}</p>}
                      </li>
                    ))}
                  </ul>
                </section>
                <Textarea label="Catatan untuk toko (opsional)" maxLength={500} value={catatan} onChange={(e) => setCatatan(e.target.value)} hint={`${catatan.length} dari 500 karakter`} />
              </div>
              <aside className="num rounded-panel border border-ink bg-surface p-5 lg:sticky lg:top-24">
                <h2 className="text-xl">Total</h2>
                <dl className="mt-2">
                  <div className={baris}><dt>Sewa</dt><dd>{formatRupiah(c.subtotal)}</dd></div>
                  <div className={baris}><dt>Deposit, dikembalikan</dt><dd>{formatRupiah(c.deposit)}</dd></div>
                  <div className={`${baris} border-t border-ink text-lg font-bold`}><dt>Estimasi total</dt><dd>{formatRupiah(c.subtotal + c.deposit)}</dd></div>
                </dl>
                {buat.isError && <p role="alert" key={buat.submittedAt} className="shake mt-3 rounded-control border border-bad p-3 font-medium text-bad">{pesanError(buat.error)} <Link to="/keranjang" className="underline underline-offset-4">Buka keranjang</Link></p>}
                <Button variant="primary" size="lg" className="mt-4 w-full" loading={buat.isPending} disabled={!c.siap} onClick={kirim}>Buat pesanan</Button>
                <p className="mt-3 text-sm text-muted">Unit dikunci untukmu selama 2 jam untuk pembayaran. Bawa identitas asli saat ambil alat.</p>
              </aside>
            </div>
          )}
      </div>
    </main>
  )
}
