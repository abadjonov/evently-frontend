import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import type { TokenRefreshResponse } from '../types/api'
import { clearTokens, getRefreshToken, setAccessToken } from '../utils/tokenStorage'

// _retry: bir so'rov faqat bir marta qayta yuborilsin, aks holda cheksiz aylanish bo'ladi
type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

// Login noto'g'ri parolda ham 401 qaytaradi; uni refresh qilsak foydalanuvchi xatoni ko'rmay qoladi
const SKIP_URLS = ['/auth/login/', '/auth/token/refresh/']

export function redirectToLogin(): void {
  if (window.location.pathname === '/login') return
  const next = window.location.pathname + window.location.search
  window.location.assign(`/login?next=${encodeURIComponent(next)}`)
}

// Standart holatda sahifa qayta yuklanadi; keyin AuthContext bu yerga router orqali yo'naltirishni beradi
let onAuthFailure: () => void = redirectToLogin

export function setAuthFailureHandler(handler: () => void): void {
  onAuthFailure = handler
}

// Bir vaqtda bir nechta so'rov 401 olsa, hammasi shu bitta refresh so'rovini kutadi
let refreshPromise: Promise<string> | null = null

function refreshAccessToken(baseURL: string | undefined): Promise<string> {
  if (!refreshPromise) {
    const refresh = getRefreshToken()
    const request = refresh
      ? // client emas, oddiy axios: aks holda refresh'ning 401 xatosi shu interceptor'ga qaytib tushadi
        axios
          .post<TokenRefreshResponse>('/auth/token/refresh/', { refresh }, { baseURL })
          .then((response) => response.data.access)
      : Promise.reject(new Error('Refresh token yo‘q'))

    refreshPromise = request
      .then((access) => {
        setAccessToken(access)
        return access
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

export function setupRefreshInterceptor(instance: AxiosInstance): void {
  instance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) {
        return Promise.reject(error)
      }

      const config = error.config as RetryableConfig
      const isSkipped = SKIP_URLS.some((url) => config.url?.endsWith(url))
      if (config._retry || isSkipped) {
        return Promise.reject(error)
      }
      config._retry = true

      let access: string
      try {
        access = await refreshAccessToken(instance.defaults.baseURL)
      } catch {
        // Refresh ham eskirgan: sessiya tugadi, qaytadan login kerak
        clearTokens()
        onAuthFailure()
        return Promise.reject(error)
      }

      // Qayta yuborish try'dan tashqarida: uning 403/404 kabi xatolari logout'ga olib kelmasligi kerak
      config.headers.Authorization = `Bearer ${access}`
      return instance(config)
    },
  )
}
