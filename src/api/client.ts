import axios from 'axios'
import { getAccessToken } from '../utils/tokenStorage'
import { setupRefreshInterceptor } from './refresh'

// Backend manzili faqat .env dan olinadi; oxirida "/" yoki "/api/v1" bo'lsa takrorlanmasin
const API_URL = (import.meta.env.VITE_API_URL ?? '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api\/v1$/, '')

// Barcha endpointlar /api/v1/ bilan boshlanadi, shuning uchun prefiks shu yerda bir marta qo'shiladi
export const API_BASE_URL = `${API_URL}/api/v1`

// Bu ochiq auth endpointlariga eski Bearer token yuborilsa DRF SimpleJWT 401 bilan rad etadi
const PUBLIC_AUTH_URLS = ['/auth/login/', '/auth/register/', '/auth/token/refresh/']

export const client = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Har so'rovdan oldin tokenni localStorage'dan o'qiymiz: refresh'dan keyin ham doim eng yangisi ketadi
client.interceptors.request.use((config) => {
  const isPublicAuth = PUBLIC_AUTH_URLS.some((url) => config.url?.endsWith(url))
  const access = getAccessToken()
  if (access && !isPublicAuth) {
    config.headers.Authorization = `Bearer ${access}`
  }
  return config
})

// refresh.ts client'ni import qilmaydi, aksincha client uni ulaydi: aylanma import bo'lmasligi uchun
setupRefreshInterceptor(client)
