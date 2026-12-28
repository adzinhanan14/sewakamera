/** "Sensor: Full-frame" per baris <-> objek JSON. */
export const teksKeSpesifikasi = (teks: string): Record<string, string> =>
  Object.fromEntries(teks.split('\n').map((b) => b.trim()).filter(Boolean).map((b) => {
    const i = b.indexOf(':')
    return i < 1 ? [b, ''] : [b.slice(0, i).trim(), b.slice(i + 1).trim()]
  }))
export const buatSlug = (nama: string) =>
  nama.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
