import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LazyMotion, MotionConfig } from 'motion/react'
import { RouterProvider } from 'react-router/dom'
import { ToastProvider } from '../components/ui/Toast'
import { AuthProvider } from '../features/auth/AuthProvider'
import { RentalProvider } from '../features/cart/RentalProvider'
import { sudahDiatur } from '../lib/supabase'
import { router } from './router'

const fiturGerak = () => import('./motion-features').then((m) => m.default)
const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 10_000, retry: 1 } } })

export function App() {
  if (!sudahDiatur) {
    return (
      <main className="container-page max-w-2xl py-16">
        <h1 className="text-3xl">Supabase belum diatur</h1>
        <p className="mt-4">Salin <code>.env.example</code> menjadi <code>.env.local</code>, lalu isi alamat project dan publishable key. Untuk mencoba tanpa akun Supabase, jalankan <code>npm run lokal</code>.</p>
      </main>
    )
  }
  return (
    <QueryClientProvider client={qc}>
      <LazyMotion features={fiturGerak} strict>
        <MotionConfig reducedMotion="user">
          <ToastProvider><AuthProvider><RentalProvider><RouterProvider router={router} /></RentalProvider></AuthProvider></ToastProvider>
        </MotionConfig>
      </LazyMotion>
    </QueryClientProvider>
  )
}
