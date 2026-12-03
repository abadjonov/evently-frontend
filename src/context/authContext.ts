import { createContext } from 'react'
import type { LoginPayload, Me } from '../types/api'

export interface AuthContextValue {
  user: Me | null
  // Sahifa ochilganda sessiya tiklanayotgan payt: bu vaqtda "mehmon" deb hukm chiqarmaslik kerak
  isLoading: boolean
  isAuthenticated: boolean
  // Faqat tugmalarni yashirish uchun; haqiqiy himoya backend'da (403)
  isAdmin: boolean
  login: (payload: LoginPayload) => Promise<void>
  logout: () => void
  // Profil PATCH /auth/me/ muvaffaqiyatli bo'lganda header va boshqa joylarni darhol yangilash uchun
  updateUser: (user: Me) => void
}

// Komponentdan alohida faylda: oxlint only-export-components qoidasi va Vite hot reload uchun
export const AuthContext = createContext<AuthContextValue | null>(null)
