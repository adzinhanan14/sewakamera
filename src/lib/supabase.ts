import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const sudahDiatur = Boolean(url && key)

// Dibaca sebelum klien dibuat, karena klien langsung menghapus hash dari alamat.
export const dariTautanReset = typeof location !== 'undefined' && location.hash.includes('type=recovery')
export const tautanError = typeof location !== 'undefined' && location.hash.includes('error_code=')

export const supabase = createClient<Database>(url || 'http://belum-diatur.invalid', key || 'belum-diatur')
