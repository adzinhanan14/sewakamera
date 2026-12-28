import { Camera } from 'lucide-react'
import { fotoSrcSet, fotoUrl } from '../lib/photo'

export function Photo({ image, sizes, priority, className = '', style }: {
  image?: { path: string; alt: string }; sizes: string; priority?: boolean; className?: string; style?: React.CSSProperties
}) {
  if (!image) return <div className={`grid place-items-center bg-sunk text-muted ${className}`} style={style}><Camera className="size-10" aria-label="Belum ada foto" /></div>
  return (
    <img src={fotoUrl(image.path)} srcSet={fotoSrcSet(image.path)} sizes={sizes} alt={image.alt} width={1200} height={900} style={style}
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" className={`bg-white object-cover ${className}`} />
  )
}
