import { LoaderCircle } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Link, type LinkProps } from 'react-router'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'md' | 'sm' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-action text-ink hover:bg-action-press',
  secondary: 'bg-surface text-ink border border-control hover:bg-sunk',
  ghost: 'text-ink hover:bg-sunk',
  danger: 'bg-surface text-bad border border-bad hover:bg-bad hover:text-white',
}
const sizes: Record<Size, string> = { sm: 'min-h-9 px-3 text-sm', md: 'min-h-11 px-4', lg: 'min-h-13 px-6 text-lg' }

const kelas = (variant: Variant, size: Size, extra = '') =>
  `inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition duration-150 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${extra}`

export function Button({ variant = 'secondary', size = 'md', loading, className, children, disabled, type = 'button', ...rest }:
  ComponentProps<'button'> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button type={type} className={kelas(variant, size, className)} disabled={disabled || loading} aria-busy={loading} {...rest}>
      {loading && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export function ButtonLink({ variant = 'secondary', size = 'md', className, ...rest }: LinkProps & { className?: string; variant?: Variant; size?: Size }) {
  return <Link className={kelas(variant, size, className)} {...rest} />
}
