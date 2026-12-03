import type { RegisterPayload } from '../types/api'

export type FieldErrors = Record<string, string[]>

export interface RegisterFormValues {
  email: string
  password: string
  password_confirm: string
  first_name: string
  last_name: string
  phone_number: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// BACKEND_NOTES 10.3: telefon raqami berilgan bo'lsa +998XXXXXXXXX formatida bo'lishi shart
const PHONE_PATTERN = /^\+998\d{9}$/

// Open-redirect himoyasi: faqat o'zimizning ichki yo'llarga (/...) qaytishga ruxsat beramiz
export function getSafeNextUrl(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/login')) {
    return '/'
  }
  return next
}

export function validateLogin(values: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {}
  const email = values.email.trim()

  if (!email) {
    errors.email = ['Email manzilini kiriting.']
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = ['Email formati noto‘g‘ri.']
  }

  if (!values.password) {
    errors.password = ['Parolni kiriting.']
  }

  return errors
}

export function validateRegister(values: RegisterFormValues): FieldErrors {
  const errors: FieldErrors = {}
  const email = values.email.trim()
  const phone = values.phone_number.trim()

  if (!email) {
    errors.email = ['Email manzilini kiriting.']
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = ['Email formati noto‘g‘ri.']
  }

  if (!values.password) {
    errors.password = ['Parolni kiriting.']
  } else if (values.password.length < 8) {
    errors.password = ['Parol kamida 8 ta belgidan iborat bo‘lishi kerak.']
  }

  if (!values.password_confirm) {
    errors.password_confirm = ['Parolni qayta kiriting.']
  } else if (values.password !== values.password_confirm) {
    errors.password_confirm = ['Parollar mos kelmadi.']
  }

  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone_number = ['Telefon raqami +998XXXXXXXXX formatida bo‘lishi kerak.']
  }

  return errors
}

// Bo'sh qoldirilgan ixtiyoriy maydonlarni yubormaymiz, aks holda backend format xatosi qaytarishi mumkin
export function buildRegisterPayload(values: RegisterFormValues): RegisterPayload {
  const payload: RegisterPayload = {
    email: values.email.trim(),
    password: values.password,
    password_confirm: values.password_confirm,
  }
  const firstName = values.first_name.trim()
  const lastName = values.last_name.trim()
  const phone = values.phone_number.trim()

  if (firstName) payload.first_name = firstName
  if (lastName) payload.last_name = lastName
  if (phone) payload.phone_number = phone

  return payload
}

export interface ProfileFormValues {
  first_name: string
  last_name: string
  phone_number: string
}

export function validateProfile(values: ProfileFormValues): FieldErrors {
  const errors: FieldErrors = {}
  const phone = values.phone_number.trim()

  if (values.first_name.trim().length > 150) {
    errors.first_name = ['Ism 150 ta belgidan oshmasligi kerak.']
  }

  if (values.last_name.trim().length > 150) {
    errors.last_name = ['Familiya 150 ta belgidan oshmasligi kerak.']
  }

  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone_number = ['Telefon raqami +998XXXXXXXXX formatida bo‘lishi kerak.']
  }

  return errors
}
