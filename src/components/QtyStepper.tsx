import { Minus, Plus } from 'lucide-react'

export function QtyStepper({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  const tombol = 'grid size-11 place-items-center transition-colors duration-150 hover:bg-sunk disabled:opacity-35 disabled:hover:bg-transparent'
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-control border border-control bg-surface">
      <button type="button" className={tombol} aria-label="Kurangi" disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus className="size-4" aria-hidden /></button>
      <span className="num min-w-9 text-center font-bold" aria-live="polite"><span key={value} className="tick">{value}</span></span>
      <button type="button" className={tombol} aria-label="Tambah" disabled={value >= max} onClick={() => onChange(value + 1)}><Plus className="size-4" aria-hidden /></button>
    </div>
  )
}
