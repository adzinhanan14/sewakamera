import { supabase } from './supabase'

/** Path "/..." adalah foto bawaan website; selain itu file di bucket product-images. */
export function fotoUrl(path: string): string {
  return path.startsWith('/') ? path : supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl
}
export function fotoSrcSet(path: string): string | undefined {
  return path.startsWith('/images/alat/') ? `${path.replace('.webp', '-600.webp')} 600w, ${path} 1200w` : undefined
}
