import type { TokenPair } from '../types/api'

// Kalitlarga prefiks qo'shamiz, shu domendagi boshqa ilovalar bilan to'qnashmasligi uchun
const ACCESS_KEY = 'evently.access'
const REFRESH_KEY = 'evently.refresh'

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY)
}

// Login'dan keyin ikkala token birga saqlanadi
export function setTokens({ access, refresh }: TokenPair): void {
  localStorage.setItem(ACCESS_KEY, access)
  localStorage.setItem(REFRESH_KEY, refresh)
}

// Refresh javobida faqat yangi access keladi, refresh o'zgarmaydi
export function setAccessToken(access: string): void {
  localStorage.setItem(ACCESS_KEY, access)
}

// Logout yoki refresh ham eskirganda chaqiriladi
export function clearTokens(): void {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}
