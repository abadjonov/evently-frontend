import { createContext } from 'react'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  type: ToastType
  message: string
}

export interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void
  success: (message: string) => void
  error: (message: string) => void
  dismiss: (id: number) => void
}

// oxlint only-export-components va Vite hot reload uchun provider'dan alohida faylda
export const ToastContext = createContext<ToastContextValue | null>(null)
