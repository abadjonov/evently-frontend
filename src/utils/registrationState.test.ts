import { describe, expect, it } from 'vitest'
import { getRegistrationAction, type RegistrationEventSlice } from './registrationState'

const NOW = new Date('2026-12-05T12:00:00+05:00')

const BASE_EVENT: RegistrationEventSlice = {
  status: 'open',
  start_at: '2026-12-05T14:00:00+05:00',
  is_finished: false,
  is_registered: false,
  capacity: 30,
  available_seats: 10,
}

describe('getRegistrationAction', () => {
  it("mehmon uchun ochiq kelgusi tadbirda login'ga yo'naltirishni qaytaradi", () => {
    expect(getRegistrationAction(BASE_EVENT, false, NOW)).toMatchObject({
      action: 'login',
      label: 'Yozilish uchun kiring',
    })
  })

  it('kirgan foydalanuvchi uchun ochiq kelgusi tadbirda register qaytaradi', () => {
    expect(getRegistrationAction(BASE_EVENT, true, NOW)).toEqual({
      action: 'register',
      label: 'Tadbirga yozilish',
    })
  })

  it('capacity = null (cheklanmagan) bo‘lsa ham register qaytaradi', () => {
    const unlimited = { ...BASE_EVENT, capacity: null, available_seats: null }

    expect(getRegistrationAction(unlimited, true, NOW).action).toBe('register')
  })

  it('allaqachon yozilgan va boshlanmagan tadbirda unregister qaytaradi', () => {
    const registered = { ...BASE_EVENT, is_registered: true }

    expect(getRegistrationAction(registered, true, NOW)).toEqual({
      action: 'unregister',
      label: 'Ro‘yxatdan chiqish',
    })
  })

  it('yozilgan foydalanuvchi tadbir yopilgan yoki to‘lgan bo‘lsa ham boshlanmaguncha chiqa oladi', () => {
    const closedAndFull = {
      ...BASE_EVENT,
      is_registered: true,
      status: 'closed' as const,
      available_seats: 0,
    }

    expect(getRegistrationAction(closedAndFull, true, NOW).action).toBe('unregister')
  })

  it('yozilgan foydalanuvchi tadbir boshlanganidan keyin chiqa olmaydi (BR-6)', () => {
    const started = {
      ...BASE_EVENT,
      is_registered: true,
      start_at: '2026-12-05T12:00:00+05:00',
    }

    expect(getRegistrationAction(started, true, NOW)).toMatchObject({
      action: 'disabled',
      label: 'Yozilgansiz',
    })
  })

  it('yopilgan tadbirga yozilishni bloklaydi (BR-5)', () => {
    const closed = { ...BASE_EVENT, status: 'closed' as const }

    expect(getRegistrationAction(closed, true, NOW)).toMatchObject({
      action: 'disabled',
      label: 'Tadbir yopilgan',
    })
    // Mehmon ham darhol yopilganini ko'rishi kerak
    expect(getRegistrationAction(closed, false, NOW).action).toBe('disabled')
  })

  it('boshlanib ketgan yoki tugagan tadbirga yozilishni bloklaydi (BR-3)', () => {
    const started = { ...BASE_EVENT, start_at: '2026-12-05T11:00:00+05:00' }
    const finished = { ...BASE_EVENT, is_finished: true }

    expect(getRegistrationAction(started, true, NOW)).toMatchObject({
      action: 'disabled',
      label: 'Tadbir boshlangan',
    })
    expect(getRegistrationAction(finished, true, NOW)).toMatchObject({
      action: 'disabled',
      label: 'Tadbir tugagan',
    })
  })

  it("bo'sh joy qolmagan tadbirga yozilishni bloklaydi (BR-2)", () => {
    const full = { ...BASE_EVENT, available_seats: 0 }

    expect(getRegistrationAction(full, true, NOW)).toMatchObject({
      action: 'disabled',
      label: 'Bo‘sh joy yo‘q',
    })
  })
})
