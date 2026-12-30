import { useId, type ComponentProps, type ReactNode } from 'react'

const kontrol = 'w-full min-h-11 rounded-control border border-control bg-surface px-3 py-2 text-ink placeholder:text-muted transition-colors duration-150 hover:border-ink aria-invalid:border-bad disabled:bg-sunk'

type FieldProps = { label: string; error?: string; hint?: ReactNode }

function Bungkus({ id, label, error, hint, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {hint && !error && <p id={`${id}-ket`} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-ket`} role="alert" className="mt-1.5 text-sm font-medium text-bad">{error}</p>}
    </div>
  )
}
const aria = (id: string, p: FieldProps) => ({ id, 'aria-invalid': p.error ? true : undefined, 'aria-describedby': p.error || p.hint ? `${id}-ket` : undefined })

export function Input({ label, error, hint, className = '', ...rest }: FieldProps & ComponentProps<'input'>) {
  const id = useId()
  return <Bungkus id={id} label={label} error={error} hint={hint}><input {...aria(id, { label, error, hint })} className={`${kontrol} ${className}`} {...rest} /></Bungkus>
}
/** Pemilih file dengan teks Indonesia. Teks bawaan browser mengikuti bahasa browser, jadi diganti. */
export function InputFile({ label, error, hint, namaFile, kosong, ...rest }: FieldProps & { namaFile?: string; kosong: string } & Omit<ComponentProps<'input'>, 'type'>) {
  const id = useId()
  return (
    <Bungkus id={id} label={label} error={error} hint={hint}>
      <div className="group relative">
        <input {...aria(id, { label, error, hint })} type="file" className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0" {...rest} />
        <div aria-hidden className="flex min-h-11 items-center gap-3 rounded-control border border-control bg-surface p-1 pr-3 transition-colors duration-150 group-hover:border-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-aria-invalid:border-bad">
          <span className="shrink-0 rounded-[4px] bg-sunk px-3 py-1.5 text-sm font-semibold">Pilih file</span>
          <span className={`truncate ${namaFile ? '' : 'text-muted'}`}>{namaFile ?? kosong}</span>
        </div>
      </div>
    </Bungkus>
  )
}
export function Select({ label, error, hint, className = '', ...rest }: FieldProps & ComponentProps<'select'>) {
  const id = useId()
  return <Bungkus id={id} label={label} error={error} hint={hint}><select {...aria(id, { label, error, hint })} className={`${kontrol} ${className}`} {...rest} /></Bungkus>
}
export function Textarea({ label, error, hint, className = '', rows = 3, ...rest }: FieldProps & ComponentProps<'textarea'>) {
  const id = useId()
  return <Bungkus id={id} label={label} error={error} hint={hint}><textarea rows={rows} {...aria(id, { label, error, hint })} className={`${kontrol} ${className}`} {...rest} /></Bungkus>
}
