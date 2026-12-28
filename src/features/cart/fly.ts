/** Salinan foto terbang ke ikon keranjang, supaya jelas ke mana alatnya pergi. */
export function terbangKeKeranjang(asal: Element | null | undefined) {
  const tujuan = document.querySelector('[data-keranjang]')
  if (!asal || !tujuan || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const a = asal.getBoundingClientRect(), b = tujuan.getBoundingClientRect()
  const el = asal.cloneNode(true) as HTMLElement
  el.removeAttribute('style')
  el.setAttribute('aria-hidden', 'true')
  Object.assign(el.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    margin: '0', zIndex: '60', pointerEvents: 'none', borderRadius: '10px', objectFit: 'cover', transformOrigin: '0 0',
  })
  document.body.append(el)
  const s = Math.min(36 / a.width, 0.3)
  const dx = b.left + b.width / 2 - a.left - (a.width * s) / 2, dy = b.top + b.height / 2 - a.top - (a.height * s) / 2
  const anim = el.animate([
    { transform: 'none', opacity: 1 },
    { transform: `translate(${dx * 0.55}px, ${dy * 0.85}px) scale(${(1 + s) / 2.4})`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.5 },
  ], { duration: 520, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' })
  anim.onfinish = anim.oncancel = () => el.remove()
}
