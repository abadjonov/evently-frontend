import type { EventDetail } from '../types/api'
import { isEventStarted } from './date'

export type RegistrationEventSlice = Pick<
  EventDetail,
  'status' | 'start_at' | 'is_finished' | 'is_registered' | 'capacity' | 'available_seats'
>

export type RegistrationActionState =
  | { action: 'register'; label: string }
  | { action: 'unregister'; label: string }
  | { action: 'login'; label: string; reason: string }
  | { action: 'disabled'; label: string; reason: string }

// Biznes qoidalar (BR-1..BR-6) bo'yicha yozilish/chiqish tugmasi holatini aniqlaydi.
// Haqiqiy tekshiruv backend'da; bu funksiya foydalanuvchiga oldindan aniq holatni ko'rsatadi.
export function getRegistrationAction(
  event: RegistrationEventSlice,
  isAuthenticated: boolean,
  now: Date = new Date(),
): RegistrationActionState {
  const started = event.is_finished || isEventStarted(event.start_at, now)

  if (event.is_registered) {
    // BR-6: tadbir boshlanganidan keyin chiqib bo'lmaydi; boshlanmagan bo'lsa, hatto yopilgan bo'lsa ham chiqish mumkin
    if (started) {
      return {
        action: 'disabled',
        label: 'Yozilgansiz',
        reason: 'Tadbir boshlanganidan keyin ro‘yxatdan chiqib bo‘lmaydi.',
      }
    }
    return { action: 'unregister', label: 'Ro‘yxatdan chiqish' }
  }

  // BR-5: yopilgan tadbirga hech kim yozila olmaydi
  if (event.status === 'closed') {
    return {
      action: 'disabled',
      label: 'Tadbir yopilgan',
      reason: 'Bu tadbirga ro‘yxatdan o‘tish yopilgan.',
    }
  }

  // BR-3: boshlanib ketgan yoki tugagan tadbirga yozilib bo'lmaydi
  if (started) {
    return {
      action: 'disabled',
      label: event.is_finished ? 'Tadbir tugagan' : 'Tadbir boshlangan',
      reason: 'Boshlangan tadbirga yozilib bo‘lmaydi.',
    }
  }

  // BR-2: capacity = null cheklanmagan; aks holda available_seats <= 0 bo'lsa joy yo'q
  const isFull =
    event.capacity !== null && event.available_seats !== null && event.available_seats <= 0
  if (isFull) {
    return {
      action: 'disabled',
      label: 'Bo‘sh joy yo‘q',
      reason: 'Barcha joylar band qilingan.',
    }
  }

  if (!isAuthenticated) {
    return {
      action: 'login',
      label: 'Yozilish uchun kiring',
      reason: 'Tadbirga yozilish uchun tizimga kiring.',
    }
  }

  return { action: 'register', label: 'Tadbirga yozilish' }
}
