/** Hanya izinkan alamat di dalam website supaya tidak bisa dipakai untuk mengalihkan ke situs lain. */
export function tujuanAman(raw: string | null, cadangan = '/'): string {
  return raw && /^\/(?![/\\])/.test(raw) ? raw : cadangan
}
