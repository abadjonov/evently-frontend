import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import * as authApi from '../api/auth'
import { redirectToLogin, setAuthFailureHandler } from '../api/refresh'
import type { LoginPayload, Me } from '../types/api'
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from '../utils/tokenStorage'
import { AuthContext, type AuthContextValue } from './authContext'

function hasTokens(): boolean {
  return getAccessToken() !== null || getRefreshToken() !== null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null)
  // Token yo'q bo'lsa tiklanadigan narsa yo'q, darhol tayyor
  const [isLoading, setIsLoading] = useState(hasTokens)
  // useRef: o'zgarganda qayta render kerak emas, faqat handler ichida o'qiladi
  const isRestoringRef = useRef(false)
  const navigate = useNavigate()
  const location = useLocation()
  const locationRef = useRef(location)

  useEffect(() => {
    locationRef.current = location
  }, [location])

  useEffect(() => {
    setAuthFailureHandler(() => {
      setUser(null)
      // Sahifa ochilganda eski sessiya topilsa, foydalanuvchi shunchaki mehmon bo'lib qoladi.
      // Aks holda eski tokeni bor odam tadbirlar ro'yxatini ochganda ham login'ga uloqtiriladi.
      if (isRestoringRef.current) return
      const current = locationRef.current
      if (current.pathname === '/login') return
      const next = current.pathname + current.search
      // window.location o'rniga router orqali o'tamiz: sahifa to'liq qayta yuklanmaydi
      navigate(`/login?next=${encodeURIComponent(next)}`, { replace: true })
    })
    return () => setAuthFailureHandler(redirectToLogin)
  }, [navigate])

  useEffect(() => {
    if (!hasTokens()) return

    // StrictMode effektni ikki marta ishga tushiradi: eski chaqiruv natijasi e'tiborsiz qoldiriladi
    let cancelled = false
    isRestoringRef.current = true

    authApi
      .getMe()
      .then((me) => {
        if (!cancelled) setUser(me)
      })
      .catch(() => {
        // 401 bo'lsa interceptor tokenlarni allaqachon tozalagan; tarmoq xatosida esa
        // tokenlarni saqlab qolamiz, keyingi yuklashda sessiya yana tiklanadi
      })
      .finally(() => {
        if (cancelled) return
        isRestoringRef.current = false
        setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    const tokens = await authApi.login(payload)
    setTokens(tokens)
    try {
      setUser(await authApi.getMe())
    } catch (error) {
      // Profil olinmasa yarim kirgan holat qolmasin
      clearTokens()
      throw error
    }
  }, [])

  // Backend'da logout endpoint yo'q: tokenlarni o'chirish kifoya
  const logout = useCallback(() => {
    clearTokens()
    setUser(null)
  }, [])

  const updateUser = useCallback((nextUser: Me) => {
    setUser(nextUser)
  }, [])

  // useMemo: har renderda yangi obyekt bo'lsa, barcha iste'molchilar keraksiz qayta render bo'ladi
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: user !== null,
      isAdmin: user?.role === 'admin',
      login,
      logout,
      updateUser,
    }),
    [user, isLoading, login, logout, updateUser],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
