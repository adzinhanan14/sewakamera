import { useEffect, useState } from 'react'

/** Sisa waktu dalam milidetik, berhenti di nol. */
export function useCountdown(sampai: string, aktif: boolean): number {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!aktif) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [aktif])
  return Math.max(new Date(sampai).getTime() - now, 0)
}
export function formatSisa(ms: number): string {
  const s = Math.ceil(ms / 1000)
  const dd = (n: number) => String(n).padStart(2, '0')
  return `${Math.floor(s / 3600)}:${dd(Math.floor(s / 60) % 60)}:${dd(s % 60)}`
}
