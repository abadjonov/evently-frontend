import { describe, expect, it } from 'vitest'
import {
  formatSeatsLabel,
  getEventStatusLabel,
  getEventTypeLabel,
  getRegistrationStatusLabel,
} from './eventLabels'

describe('eventLabels utils', () => {
  it('barcha tadbir turlarini o‘zbekcha nomlaydi', () => {
    expect(getEventTypeLabel('seminar')).toBe('Seminar')
    expect(getEventTypeLabel('masterclass')).toBe('Master-klass')
    expect(getEventTypeLabel('training')).toBe('Trening')
  })

  it('tadbir va ro‘yxatdan o‘tish holatlarini o‘zbekcha nomlaydi', () => {
    expect(getEventStatusLabel('open')).toBe('Ochiq')
    expect(getEventStatusLabel('closed')).toBe('Yopilgan')
    expect(getRegistrationStatusLabel('active')).toBe('Faol')
    expect(getRegistrationStatusLabel('cancelled')).toBe('Bekor qilingan')
  })

  it("bo'sh joylar matnini cheklanmagan, to'lgan va ochiq holatlar uchun formatlaydi", () => {
    expect(formatSeatsLabel(null, null)).toBe('Cheklanmagan')
    expect(formatSeatsLabel(30, 0)).toBe('Joy qolmagan')
    expect(formatSeatsLabel(30, 12)).toBe('12 / 30 bo‘sh joy')
    expect(formatSeatsLabel(30, null)).toBe('30 joy')
  })
})
