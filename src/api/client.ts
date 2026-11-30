import axios from 'axios'
import { getAccessToken } from '../utils/tokenStorage'
import { setupRefreshInterceptor } from './refresh'

// Backend manzili faqat .env dan olinadi; oxiridagi "/" ni olib tashlaymiz, aks holda "//api" bo'lib qoladi
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

// Barcha endpointlar /api/v1/ bilan boshlanadi, shuning uchun prefiks shu yerda bir marta qo'shiladi
export const API_BASE_URL = `${API_URL}/api/v1`

export const client = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Har so'rovdan oldin tokenni localStorage'dan o'qiymiz: refresh'dan keyin ham doim eng yangisi ketadi
client.interceptors.request.use((config) => {
  const access = getAccessToken()
  if (access) {
    config.headers.Authorization = `Bearer ${access}`
  }
  return config
})

// refresh.ts client'ni import qilmaydi, aksincha client uni ulaydi: aylanma import bo'lmasligi uchun
setupRefreshInterceptor(client)
