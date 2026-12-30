import { useNavigate } from 'react-router'
import { useAuth } from './auth-context'

/** Pindah ke beranda dulu (flushSync: tunggu sampai tergambar), baru keluar. Kalau dibalik, penjaga halaman mencatat
    halaman terakhir (misalnya /admin) sebagai tujuan login berikutnya. */
export function useKeluar() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  return async () => { await navigate('/', { flushSync: true }); await signOut() }
}
