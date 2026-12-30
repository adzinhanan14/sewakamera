import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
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
    <main className="container-page py-10">
      <title>Profil | Sewa Kamera</title>
      <h1 className="text-3xl">Profil</h1>
      <p className="mt-2 text-muted">{user?.email}</p>
      {error ? <div className="mt-6"><ErrorState error={error} onRetry={() => void qc.invalidateQueries({ queryKey: ['profil'] })} /></div> : (
        <form noValidate className="mt-6 max-w-md space-y-5" onSubmit={f.handleSubmit(async (v) => {
          const { error } = await supabase.from('profiles').update(v).eq('id', user!.id)
          if (error) return toast(pesanError(error), 'gagal')
          await qc.invalidateQueries({ queryKey: ['profil'] })
          toast('Profil tersimpan')
        })}>
          <Input label="Nama lengkap" autoComplete="name" error={f.formState.errors.full_name?.message} {...f.register('full_name')} />
          <Input label="Nomor HP" type="tel" autoComplete="tel" error={f.formState.errors.phone?.message} {...f.register('phone')} />
          <Button type="submit" variant="primary" loading={f.formState.isSubmitting}>Simpan profil</Button>
        </form>
      )}
      <div className="mt-10 border-t border-line pt-6"><Button onClick={() => void keluar()}><LogOut className="size-4" aria-hidden />Keluar</Button></div>
    </main>
  )
}
