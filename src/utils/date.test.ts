import { describe, expect, it } from 'vitest'
import {
  dateTimeLocalToIso,
  formatDate,
  formatDateTime,
  formatEventRange,
  formatTime,
  isEventStarted,
  isoToDateTimeLocal,
} from './date'

const TZ = 'Asia/Tashkent'

describe('date utils', () => {
  it("ISO sanani o'zbekcha sana va vaqtga formatlaydi", () => {
    const iso = '2026-12-05T14:00:00+05:00'

    expect(formatDate(iso, TZ)).toBe('5-dekabr, 2026')
    expect(formatTime(iso, TZ)).toBe('14:00')
    expect(formatDateTime(iso, TZ)).toBe('5-dekabr, 2026, 14:00')
  })

  it('bir kunda o‘tadigan tadbir oralig‘ida sanani takrorlamaydi', () => {
    const range = formatEventRange('2026-12-05T14:00:00+05:00', '2026-12-05T17:30:00+05:00', TZ)

    expect(range).toBe('5-dekabr, 2026, 14:00 – 17:30')
  })

  it('har xil kunlardagi tadbir oralig‘ida ikkala sanani ham ko‘rsatadi', () => {
    const range = formatEventRange('2026-12-05T14:00:00+05:00', '2026-12-06T17:00:00+05:00', TZ)

    expect(range).toBe('5-dekabr, 2026, 14:00 – 6-dekabr, 2026, 17:00')
  })

  it("noto'g'ri sana kiritilganda xato otmasdan asl satrni qaytaradi", () => {
    expect(formatDate('not-a-date', TZ)).toBe('not-a-date')
    expect(formatTime('not-a-date', TZ)).toBe('not-a-date')
    expect(formatDateTime('', TZ)).toBe('')
  })

  it('isEventStarted o‘tgan, ayni paytdagi va kelgusi sanalarni to‘g‘ri aniqlaydi', () => {
    const now = new Date('2026-12-05T14:00:00+05:00')

    expect(isEventStarted('2026-12-05T13:59:59+05:00', now)).toBe(true)
    expect(isEventStarted('2026-12-05T14:00:00+05:00', now)).toBe(true)
    expect(isEventStarted('2026-12-05T14:00:01+05:00', now)).toBe(false)
    expect(isEventStarted('invalid', now)).toBe(false)
  })

  it('isoToDateTimeLocal +05:00 va UTC Z sanalarini datetime-local formatiga o‘giradi', () => {
    expect(isoToDateTimeLocal('2026-12-05T14:00:00+05:00')).toBe('2026-12-05T14:00')
    expect(isoToDateTimeLocal('2026-12-05T09:00:00Z')).toBe('2026-12-05T14:00')
    expect(isoToDateTimeLocal('2026-12-05T00:05:00+05:00')).toBe('2026-12-05T00:05')
    expect(isoToDateTimeLocal('invalid')).toBe('')
  })

  it('dateTimeLocalToIso +05:00 offset bilan ISO qaytaradi va noto‘g‘ri formatda bo‘sh satr beradi', () => {
    expect(dateTimeLocalToIso('2026-12-05T14:00')).toBe('2026-12-05T14:00:00+05:00')
    expect(dateTimeLocalToIso('2026-12-05T14:00:30')).toBe('2026-12-05T14:00:30+05:00')
    expect(dateTimeLocalToIso('')).toBe('')
    expect(dateTimeLocalToIso('2026-12-05')).toBe('')
  })
})
