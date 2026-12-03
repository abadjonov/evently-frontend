import { describe, expect, it } from 'vitest'
import type { EventDetail } from '../types/api'
import {
  buildEventPayload,
  diffEventPayload,
  eventDetailToFormValues,
  validateEventForm,
  type EventFormValues,
} from './eventValidation'

const NOW = new Date('2026-12-01T10:00:00+05:00')

const VALID_VALUES: EventFormValues = {
  title: 'Django REST Framework asoslari',
  description: 'Amaliy master-klass.',
  event_type: 'masterclass',
  location: 'IT Park, 301-xona',
  start_at: '2026-12-05T14:00',
  end_at: '2026-12-05T17:00',
  capacity: '30',
}

const SAMPLE_EVENT: EventDetail = {
  id: 1,
  title: 'Django REST Framework asoslari',
  description: 'Amaliy master-klass.',
  event_type: 'masterclass',
  location: 'IT Park, 301-xona',
  start_at: '2026-12-05T09:00:00Z',
  end_at: '2026-12-05T12:00:00Z',
  capacity: 30,
  registered_count: 5,
  available_seats: 25,
  status: 'open',
  is_finished: false,
  is_registered: false,
  created_by: 1,
  created_at: '2026-12-01T08:00:00+05:00',
  updated_at: '2026-12-01T08:00:00+05:00',
}

describe('eventValidation', () => {
  it("to'g'ri to'ldirilgan formada xato qaytarmaydi", () => {
    expect(validateEventForm(VALID_VALUES, 'create', NOW)).toEqual({})
    expect(validateEventForm({ ...VALID_VALUES, capacity: '' }, 'create', NOW)).toEqual({})
  })

  it("bo'sh majburiy maydonlar va uzunlik chegaralarini tekshiradi", () => {
    const emptyErrors = validateEventForm(
      { ...VALID_VALUES, title: '  ', description: '', location: '', start_at: '', end_at: '' },
      'create',
      NOW,
    )
    expect(emptyErrors.title).toBeDefined()
    expect(emptyErrors.description).toBeDefined()
    expect(emptyErrors.location).toBeDefined()
    expect(emptyErrors.start_at).toBeDefined()
    expect(emptyErrors.end_at).toBeDefined()

    const longErrors = validateEventForm(
      { ...VALID_VALUES, title: 'A'.repeat(201), location: 'B'.repeat(256) },
      'create',
      NOW,
    )
    expect(longErrors.title).toBeDefined()
    expect(longErrors.location).toBeDefined()
  })

  it("yaratishda o'tgan start_at rad etiladi (BR-8), tahrirlashda esa ruxsat etiladi", () => {
    const pastValues: EventFormValues = {
      ...VALID_VALUES,
      start_at: '2026-11-30T14:00',
      end_at: '2026-11-30T17:00',
    }

    expect(validateEventForm(pastValues, 'create', NOW).start_at).toBeDefined()
    expect(validateEventForm(pastValues, 'edit', NOW)).toEqual({})
  })

  it('end_at <= start_at bo‘lsa xato qaytaradi (BR-7)', () => {
    const equal = { ...VALID_VALUES, end_at: VALID_VALUES.start_at }
    const earlier = { ...VALID_VALUES, end_at: '2026-12-05T13:00' }

    expect(validateEventForm(equal, 'create', NOW).end_at).toBeDefined()
    expect(validateEventForm(earlier, 'create', NOW).end_at).toBeDefined()
  })

  it("capacity bo'sh bo'lmasa >= 1 butun son bo'lishini talab qiladi", () => {
    expect(validateEventForm({ ...VALID_VALUES, capacity: '0' }, 'create', NOW).capacity).toBeDefined()
    expect(validateEventForm({ ...VALID_VALUES, capacity: '-5' }, 'create', NOW).capacity).toBeDefined()
    expect(validateEventForm({ ...VALID_VALUES, capacity: '3.5' }, 'create', NOW).capacity).toBeDefined()
    expect(validateEventForm({ ...VALID_VALUES, capacity: 'abc' }, 'create', NOW).capacity).toBeDefined()
    expect(validateEventForm({ ...VALID_VALUES, capacity: '1' }, 'create', NOW)).toEqual({})
  })

  it('buildEventPayload ISO +05:00 va null capacity bilan payload yasaydi', () => {
    expect(buildEventPayload({ ...VALID_VALUES, capacity: '' })).toEqual({
      title: 'Django REST Framework asoslari',
      description: 'Amaliy master-klass.',
      event_type: 'masterclass',
      location: 'IT Park, 301-xona',
      start_at: '2026-12-05T14:00:00+05:00',
      end_at: '2026-12-05T17:00:00+05:00',
      capacity: null,
    })
  })

  it("diffEventPayload faqat o'zgargan maydonlarni qaytaradi (tegilmagan Z sana farq deb olinmaydi)", () => {
    const formValues = eventDetailToFormValues(SAMPLE_EVENT)
    expect(diffEventPayload(SAMPLE_EVENT, formValues)).toEqual({})

    const updated = diffEventPayload(SAMPLE_EVENT, {
      ...formValues,
      title: 'Yangi nom',
      capacity: '',
    })
    expect(updated).toEqual({ title: 'Yangi nom', capacity: null })
  })
})
