// Tiplar docs/api/schema.yml dagi components.schemas dan olingan.
// tsconfig'da erasableSyntaxOnly yoqilgani uchun TS enum o'rniga string union ishlatiladi.

// ---------- Enum'lar ----------
export type EventType = 'seminar' | 'masterclass' | 'training'
export type EventStatus = 'open' | 'closed'
export type RegistrationStatus = 'active' | 'cancelled'
export type Role = 'admin' | 'user'

// BACKEND_NOTES 10.2 dagi biznes xato kodlari
export type BusinessErrorCode =
  | 'event_closed'
  | 'event_started'
  | 'already_registered'
  | 'event_full'
  | 'not_registered'
  | 'capacity_too_low'

// ---------- Umumiy ----------
export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface BusinessError {
  detail: string
  // Backend yangi kod qo'shsa ham tip buzilmasligi uchun string ham qabul qilinadi
  code: BusinessErrorCode | (string & {})
}

// ---------- Auth ----------
export interface LoginPayload {
  email: string
  password: string
}

export interface TokenPair {
  access: string
  refresh: string
}

// Refresh javobida faqat yangi access keladi, refresh o'zgarmaydi
export interface TokenRefreshResponse {
  access: string
}

export interface RegisterPayload {
  email: string
  password: string
  password_confirm: string
  first_name?: string
  last_name?: string
  phone_number?: string
}

export interface RegisterResponse {
  id: number
  email: string
  first_name?: string
  last_name?: string
  phone_number?: string
  role: Role
}

export interface Me {
  id: number
  email: string
  first_name?: string
  last_name?: string
  phone_number?: string
  role: Role
}

// PATCH /auth/me/: email va role read-only
export type MeUpdate = Partial<Pick<Me, 'first_name' | 'last_name' | 'phone_number'>>

// ---------- Tadbirlar ----------
export interface EventBrief {
  id: number
  title: string
  start_at: string
  location: string
}

export interface EventList {
  id: number
  title: string
  event_type: EventType
  location: string
  start_at: string
  capacity: number | null
  registered_count: number
  // capacity = null bo'lsa available_seats ham null (cheklanmagan)
  available_seats: number | null
  status: EventStatus
  is_finished: boolean
  is_registered: boolean
}

export interface EventDetail {
  id: number
  title: string
  description: string
  event_type: EventType
  location: string
  start_at: string
  end_at: string
  capacity: number | null
  registered_count: number
  available_seats: number | null
  status: EventStatus
  is_finished: boolean
  is_registered: boolean
  created_by: number | null
  created_at: string
  updated_at: string
}

// POST /events/ va PATCH /events/{id}/ da yuboriladigan (yoziladigan) maydonlar
export interface EventPayload {
  title: string
  description: string
  event_type: EventType
  location: string
  start_at: string
  end_at: string
  capacity: number | null
}

export interface EventListParams {
  page?: number
  search?: string
  event_type?: EventType
  status?: EventStatus
  upcoming?: boolean
  ordering?: 'start_at' | '-start_at' | 'created_at' | '-created_at'
}

// ---------- Ro'yxatdan o'tishlar ----------
export interface Registration {
  id: number
  event: EventBrief
  status: RegistrationStatus
  created_at: string
}

export interface MyRegistration extends Registration {
  cancelled_at: string | null
}

export interface Participant {
  registration_id: number
  user_id: number
  full_name: string
  email: string
  phone_number: string
  registered_at: string
}

// ---------- Telegram ----------
export interface TelegramLink {
  link: string
}
