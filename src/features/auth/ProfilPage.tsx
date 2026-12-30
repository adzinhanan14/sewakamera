import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { ClipboardList, LogOut } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { ErrorState } from '../../components/ui/states'
import { useToast } from '../../components/ui/toast-context'
import { pesanError } from '../../lib/errors'
import { supabase } from '../../lib/supabase'
import { useAuth } from './auth-context'
import { useKeluar } from './useKeluar'

const skema = z.object({
  full_name: z.string().trim().min(2, 'Tulis nama lengkapmu').max(100, 'Nama terlalu panjang'),
  phone: z.string().trim().regex(/^(\+62|0)[0-9\s-]{8,15}$/, 'Tulis nomor HP yang benar, misalnya 081234567890'),
})

export default function ProfilPage() {
  const { user, profile, error } = useAuth()
  const keluar = useKeluar()
  const qc = useQueryClient()
  const toast = useToast()
  const f = useForm({ resolver: zodResolver(skema), values: { full_name: profile?.full_name ?? '', phone: profile?.phone ?? '' } })
  return (
    <main className="container-page py-8 lg:py-10">
      <title>Profil | Sewa Kamera</title>
      <h1 className="text-3xl lg:text-4xl">Profil</h1>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
      {error ? <div><ErrorState error={error} onRetry={() => void qc.invalidateQueries({ queryKey: ['profil'] })} /></div> : (
        <form noValidate className="grid gap-5 rounded-panel border border-line bg-surface p-5 sm:grid-cols-2" onSubmit={f.handleSubmit(async (v) => {
          const { error } = await supabase.from('profiles').update(v).eq('id', user!.id)
          if (error) return toast(pesanError(error), 'gagal')
          await qc.invalidateQueries({ queryKey: ['profil'] })
          toast('Profil tersimpan')
        })}>
          <div className="sm:col-span-2"><h2 className="text-xl">Data penyewa</h2><p className="mt-1 text-muted">Samakan dengan identitas asli yang kamu bawa saat ambil alat.</p></div>
          <Input label="Nama lengkap" autoComplete="name" error={f.formState.errors.full_name?.message} {...f.register('full_name')} />
          <Input label="Nomor HP" type="tel" autoComplete="tel" error={f.formState.errors.phone?.message} {...f.register('phone')} />
          <Button type="submit" variant="primary" className="justify-self-start" loading={f.formState.isSubmitting}>Simpan profil</Button>
        </form>
      )}
      <aside className="rounded-panel border border-ink bg-surface p-5">
        <h2 className="text-xl">Akun</h2>
        <p className="mt-1 break-words text-muted">{user?.email}</p>
        <div className="mt-5 grid gap-3">
          <ButtonLink to="/pesanan"><ClipboardList className="size-4" aria-hidden />Pesanan saya</ButtonLink>
          <Button onClick={() => void keluar()}><LogOut className="size-4" aria-hidden />Keluar</Button>
        </div>
      </aside>
      </div>
    </main>
  )
}
