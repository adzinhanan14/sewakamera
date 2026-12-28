import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Input, Select, Textarea } from '../../components/ui/Field'
import { UnitBadge } from '../../components/ui/StatusBadge'
import { useToast } from '../../components/ui/toast-context'
import { pesanError } from '../../lib/errors'
import { formatRentang } from '../../lib/format'
import { LABEL_UNIT } from '../../lib/labels'
import { supabase } from '../../lib/supabase'
import { useActiveBookings, type AdminBooking, type AdminProduct, type Unit } from './queries'

export function UnitManager({ p }: { p: AdminProduct }) {
  const aktif = useActiveBookings()
  const [ubah, setUbah] = useState<Unit | 'baru' | null>(null)
  const pesanan = (id: number) => (aktif.data ?? []).filter((b) => b.booking_items.some((i) => i.unit_id === id))
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl">Unit</h2><Button onClick={() => setUbah('baru')}><Plus className="size-4" aria-hidden />Tambah unit</Button></div>
      {p.units.length === 0 ? <p className="mt-3 border-t border-line pt-3 text-muted">Belum ada unit. Alat ini akan tampil habis sampai unit ditambahkan.</p> : (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {p.units.map((u) => {
            const n = pesanan(u.id).length
            return (
              <li key={u.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 md:grid-cols-[1.2fr_130px_1.6fr_auto]">
                <strong className="num">{u.serial_number}</strong>
                <span className="max-md:justify-self-end"><UnitBadge status={u.status} /></span>
                <span className="text-muted">{u.condition_note || 'Kondisi belum dicatat'}{n > 0 && <span className="num block text-sm text-ink">{n} pesanan aktif</span>}</span>
                <Button size="sm" className="min-h-11" onClick={() => setUbah(u)} aria-label={`Ubah unit ${u.serial_number}`}><Pencil className="size-4" aria-hidden />Ubah</Button>
              </li>
            )
          })}
        </ul>
      )}
      <Dialog open={ubah !== null} onClose={() => setUbah(null)} title={ubah === 'baru' ? 'Tambah unit' : 'Ubah unit'}>
        {ubah && <Form key={ubah === 'baru' ? 'baru' : ubah.id} p={p} unit={ubah === 'baru' ? undefined : ubah} pesanan={ubah === 'baru' ? [] : pesanan(ubah.id)} selesai={() => setUbah(null)} />}
      </Dialog>
    </section>
  )
}

const skema = z.object({ serial_number: z.string().trim().min(2, 'Isi nomor seri').max(80, 'Nomor seri terlalu panjang'), status: z.enum(['available', 'maintenance', 'retired']), condition_note: z.string().trim().max(500, 'Catatan maksimal 500 karakter') })
function Form({ p, unit, pesanan, selesai }: { p: AdminProduct; unit?: Unit; pesanan: AdminBooking[]; selesai: () => void }) {
  const qc = useQueryClient()
  const toast = useToast()
  const f = useForm({ resolver: zodResolver(skema), defaultValues: { serial_number: unit?.serial_number ?? '', status: unit?.status ?? ('available' as const), condition_note: unit?.condition_note ?? '' } })
  const status = useWatch({ control: f.control, name: 'status' })
  const e = f.formState.errors
  return (
    <form noValidate className="space-y-5" onSubmit={f.handleSubmit(async (v) => {
      const { error } = unit ? await supabase.from('units').update(v).eq('id', unit.id) : await supabase.from('units').insert({ ...v, product_id: p.id })
      if (error) {
        if (error.code === '23505') f.setError('serial_number', { message: 'Nomor seri ini sudah dipakai' })
        else toast(pesanError(error), 'gagal')
        return
      }
      await Promise.all([qc.invalidateQueries({ queryKey: ['admin'] }), qc.invalidateQueries({ queryKey: ['stok'] })])
      toast(unit ? 'Unit tersimpan' : 'Unit ditambahkan')
      selesai()
    })}>
      <Input label="Nomor seri" error={e.serial_number?.message} {...f.register('serial_number')} />
      <Select label="Status" {...f.register('status')}>{Object.entries(LABEL_UNIT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
      <Textarea label="Kondisi" error={e.condition_note?.message} {...f.register('condition_note')} />
      {pesanan.length > 0 && status !== 'available' && (
        <div role="alert" className="max-w-md rounded-control border border-bad p-3">
          <p className="font-semibold text-bad">Unit ini masih punya pesanan aktif. Pesanan itu tidak ikut dibatalkan dan harus kamu tangani:</p>
          <ul className="num mt-1.5">{pesanan.map((b) => <li key={b.id}><Link className="font-semibold underline underline-offset-4" to={`/admin/pesanan/${b.id}`}>{b.code}</Link>, {formatRentang(b.start_date, b.end_date)}</li>)}</ul>
        </div>
      )}
      <div className="flex justify-end gap-3"><Button onClick={selesai}>Kembali</Button><Button type="submit" variant="primary" loading={f.formState.isSubmitting}>{unit ? 'Simpan unit' : 'Tambah unit'}</Button></div>
    </form>
  )
}
