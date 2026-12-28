import type { User } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../../lib/supabase'
import { AuthContext, type Auth } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const [user, setUser] = useState<User | null | undefined>(undefined)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser((lama) => (lama && lama.id === session?.user.id ? lama : (session?.user ?? null)))
      // Data akun lama tidak boleh tersisa untuk akun berikutnya
      if (event === 'SIGNED_OUT') qc.clear()
    })
    return () => data.subscription.unsubscribe()
  }, [qc])

  const uid = user?.id
  const profil = useQuery({
    queryKey: ['profil', uid], enabled: Boolean(uid), staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', uid!).single()
      if (error) throw error
      return data
    },
  })

  const value = useMemo<Auth>(() => ({
    user: user ?? null, profile: profil.data ?? null, isAdmin: profil.data?.role === 'admin',
    loading: user === undefined || (Boolean(uid) && profil.isPending), error: profil.error,
    signOut: async () => { await supabase.auth.signOut({ scope: 'local' }) },
  }), [user, uid, profil.data, profil.isPending, profil.error])

  return <AuthContext value={value}>{children}</AuthContext>
}
