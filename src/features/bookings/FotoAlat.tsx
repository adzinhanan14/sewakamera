import { Photo } from '../../components/Photo'
import { useProducts } from '../catalog/queries'

/** Foto kecil alat di daftar pesanan. Alat yang sudah tidak aktif memakai gambar pengganti. */
export function FotoAlat({ productId, lain = 0, className = '' }: { productId?: number; /** Jumlah jenis alat lain di pesanan yang sama */ lain?: number; className?: string }) {
  const foto = useProducts().data?.find((p) => p.id === productId)?.product_images[0]
  return (
    <span className={`relative block shrink-0 ${className}`} aria-hidden>
      <Photo image={foto && { ...foto, alt: '' }} sizes="112px" className="aspect-4/3 w-full rounded-control border border-line [&>svg]:size-6" />
      {lain > 0 && <span className="num absolute right-1 bottom-1 rounded-[4px] bg-ink px-1.5 text-xs leading-5 font-bold text-white">+{lain}</span>}
    </span>
  )
}
