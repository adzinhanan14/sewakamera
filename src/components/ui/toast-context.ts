import { createContext, use } from 'react'
export type Toast = (pesan: string, jenis?: 'ok' | 'gagal') => void
export const ToastContext = createContext<Toast>(() => {})
export const useToast = () => use(ToastContext)
