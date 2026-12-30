import { useQueryClient } from '@tanstack/react-query'
import { Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Photo } from '../../components/Photo'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Input, InputFile } from '../../components/ui/Field'
import { useToast } from '../../components/ui/toast-context'
import { pesanError } from '../../lib/errors'
import { supabase } from '../../lib/supabase'
import type { AdminProduct } from './queries'

const TIPE: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const MAKS = 2 * 1024 * 1024

export function PhotoManager({ p }: { p: AdminProduct }) {
  const qc = useQueryClient()
  const toast = useToast()
  const [file, setFile] = useState<File | null>(null)
  const [alt, setAlt] = useState('')
  const [galat, setGalat] = useState<{ file?: string; alt?: string }>({})
  const [sibuk, setSibuk] = useState(false)
  const [hapus, setHapus] = useState<AdminProduct['product_images'][number] | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const segarkan = () => Promise.all([qc.invalidateQueries({ queryKey: ['admin', 'alat'] }), qc.invalidateQueries({ queryKey: ['produk'] })])

  const unggah = async () => {
    const g = {
      file: !file ? 'Pilih foto dulu' : !(file.type in TIPE) ? 'Pakai JPG, PNG, atau WebP' : file.size > MAKS ? 'Ukuran foto maksimal 2 MB' : undefined,
      alt: alt.trim().length < 5 ? 'Jelaskan isi foto, minimal 5 karakter' : undefined,
    }
    setGalat(g)
    if (g.file || g.alt || !file) return
    setSibuk(true)
    const path = `${p.id}/${crypto.randomUUID()}.${TIPE[file.type]}`
    const bucket = supabase.storage.from('product-images')
    const { error } = await bucket.upload(path, file, { contentType: file.type, cacheControl: '31536000' })
    let gagal: unknown = error
    if (!error) {
      const urutan = Math.max(-1, ...p.product_images.map((g) => g.sort_order)) + 1
      gagal = (await supabase.from('product_images').insert({ product_id: p.id, path, alt: alt.trim(), sort_order: urutan })).error
      if (gagal) await bucket.remove([path]) // jangan tinggalkan file tanpa pemilik
    }
    setSibuk(false)
    if (gagal) return toast(pesanError(gagal), 'gagal')
    setFile(null); setAlt('')
    if (input.current) input.current.value = ''
    await segarkan()
    toast('Foto ditambahkan')
  }
  const buang = async () => {
    if (!hapus) return
    setSibuk(true)
    const { error } = await supabase.from('product_images').delete().eq('id', hapus.id)
    if (!error && !hapus.path.startsWith('/')) await supabase.storage.from('product-images').remove([hapus.path])
    setSibuk(false); setHapus(null)
    if (error) return toast(pesanError(error), 'gagal')
    await segarkan()
    toast('Foto dihapus')
  }

  return (
    <section>
      <h2 className="text-2xl">Foto</h2>
      {p.product_images.length === 0 ? <p className="mt-3 text-muted">Belum ada foto.</p> : (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {p.product_images.map((g, i) => (
            <li key={g.id}>
              <Photo image={g} sizes="240px" className="aspect-4/3 w-full rounded-panel border border-line" />
              <p className="mt-2 text-sm">{i === 0 && <strong>Foto utama. </strong>}{g.alt}</p>
              <button type="button" onClick={() => setHapus(g)} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-bad underline-offset-4 hover:underline"><Trash2 className="size-4" aria-hidden />Hapus foto</button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 grid max-w-3xl items-start gap-5 sm:grid-cols-2">
        <InputFile ref={input} label="Foto baru" namaFile={file?.name} kosong="Belum ada foto dipilih" accept="image/jpeg,image/png,image/webp" hint="JPG, PNG, atau WebP. Maksimal 2 MB." error={galat.file} onChange={(e) => { setFile(e.target.files?.[0] ?? null); setGalat({}) }} />
        <Input label="Teks alternatif" value={alt} onChange={(e) => setAlt(e.target.value)} hint="Dibacakan untuk pengguna pembaca layar." error={galat.alt} />
      </div>
      <Button className="mt-4" loading={sibuk && !hapus} onClick={() => void unggah()}><Upload className="size-4" aria-hidden />Unggah foto</Button>
      <Dialog open={hapus !== null} onClose={() => setHapus(null)} title="Hapus foto?" footer={<><Button onClick={() => setHapus(null)}>Tetap simpan</Button><Button variant="danger" loading={sibuk} onClick={() => void buang()}>Hapus foto</Button></>}>
        <p>Foto akan hilang dari katalog dan tidak bisa dikembalikan.</p>
      </Dialog>
    </section>
  )
}
