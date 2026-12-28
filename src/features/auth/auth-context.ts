import type { User } from '@supabase/supabase-js'
import { createContext, use } from 'react'
import type { Database } from '../../types/database'

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Auth = {
  user: User | null; profile: Profile | null; isAdmin: boolean
  /** true selama sesi atau profil belum diketahui */
  loading: boolean
  error: unknown
  signOut: () => Promise<void>
}
export const AuthContext = createContext<Auth | null>(null)
export function useAuth(): Auth {
  const v = use(AuthContext)
  if (!v) throw new Error('useAuth dipakai di luar AuthProvider')
  return v
}
