import { RotateCw, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { pesanError } from '../../lib/errors'
import { Button } from './Button'

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-control ${className}`} aria-hidden />
}
export function Loading({ label = 'Memuat', children }: { label?: string; children: ReactNode }) {
  return <div role="status" aria-label={label}>{children}</div>
}
export function EmptyState({ icon, title, children, action, utama }: {
  icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode
  /** Judul ini adalah judul halaman (h1) */
  utama?: boolean
}) {
  const Judul = utama ? 'h1' : 'h2'
  return (
    <div className="flex flex-col items-start gap-3 rounded-panel border border-dashed border-control p-6 sm:p-10">
      {icon && <div className="text-muted [&>svg]:size-8" aria-hidden>{icon}</div>}
      <Judul className={utama ? 'text-2xl' : 'text-xl'}>{title}</Judul>
      {children && <p className="max-w-prose text-muted">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
export function ErrorState({ error, onRetry, title = 'Data gagal dimuat' }: { error: unknown; onRetry?: () => void; title?: string }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-panel border border-bad bg-surface p-6">
      <TriangleAlert className="size-7 text-bad" aria-hidden />
      <h2 className="text-xl">{title}</h2>
      <p className="text-muted">{pesanError(error)}</p>
      {onRetry && <Button onClick={onRetry}><RotateCw className="size-4" aria-hidden />Coba lagi</Button>}
    </div>
  )
}
