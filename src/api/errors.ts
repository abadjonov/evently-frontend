import axios from 'axios'
import type { BusinessError } from '../types/api'

// UI shu bitta tip bilan ishlaydi; axios va backend formatlarini bilishi shart emas
export type ApiError =
  | { kind: 'business'; status: 400; code: BusinessError['code']; message: string }
  | {
      kind: 'validation'
      status: 400
      fieldErrors: Record<string, string[]>
      // non_field_errors yoki detail kelsa, maydon xatolari bilan birga forma tepasida ham ko'rinishi uchun
      generalError: string | null
      message: string
    }
  | {
      kind: 'unauthorized' | 'forbidden' | 'not_found' | 'server' | 'network' | 'unknown'
      status?: number
      message: string
    }

// DRF 401/403/404 da inglizcha detail qaytaradi, shuning uchun o'zbekcha matnni o'zimiz beramiz
const MESSAGES = {
  validation: "Ma'lumotlarda xatolik bor. Maydonlarni tekshiring.",
  unauthorized: 'Tizimga kiring yoki sessiya muddati tugagan.',
  forbidden: 'Bu amal uchun ruxsatingiz yo‘q.',
  not_found: 'So‘ralgan ma’lumot topilmadi.',
  server: 'Serverda xatolik yuz berdi. Keyinroq urinib ko‘ring.',
  network: 'Server bilan aloqa yo‘q. Internetni tekshiring.',
  unknown: 'Noma’lum xatolik yuz berdi.',
} as const

// Forma tepasida ko'rsatiladigan, aniq maydonga tegishli bo'lmagan kalitlar
const GENERAL_KEYS = ['non_field_errors', 'detail']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isBusinessError(data: unknown): data is BusinessError {
  return isRecord(data) && typeof data.detail === 'string' && typeof data.code === 'string'
}

// DRF qiymati string yoki string[] bo'lishi mumkin, ikkalasini ham massivga keltiramiz
function toMessages(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string')
  return []
}

function parseBadRequest(data: unknown): ApiError {
  if (isBusinessError(data)) {
    return { kind: 'business', status: 400, code: data.code, message: data.detail }
  }

  const fieldErrors: Record<string, string[]> = {}
  const general: string[] = []

  if (isRecord(data)) {
    for (const [key, value] of Object.entries(data)) {
      const messages = toMessages(value)
      if (messages.length === 0) continue
      if (GENERAL_KEYS.includes(key)) general.push(...messages)
      else fieldErrors[key] = messages
    }
  }

  const generalError = general.length > 0 ? general.join(' ') : null

  return {
    kind: 'validation',
    status: 400,
    fieldErrors,
    generalError,
    message: generalError ?? MESSAGES.validation,
  }
}

export function parseApiError(error: unknown): ApiError {
  if (!axios.isAxiosError(error)) {
    return { kind: 'unknown', message: MESSAGES.unknown }
  }

  // Javob umuman kelmagan: server o'chiq, CORS yoki internet yo'q
  if (!error.response) {
    return { kind: 'network', message: MESSAGES.network }
  }

  const { status, data } = error.response

  if (status === 400) return parseBadRequest(data)
  if (status === 401) return { kind: 'unauthorized', status, message: MESSAGES.unauthorized }
  if (status === 403) return { kind: 'forbidden', status, message: MESSAGES.forbidden }
  if (status === 404) return { kind: 'not_found', status, message: MESSAGES.not_found }
  if (status >= 500) return { kind: 'server', status, message: MESSAGES.server }

  return { kind: 'unknown', status, message: MESSAGES.unknown }
}
