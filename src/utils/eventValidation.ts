import type { EventDetail, EventPayload, EventType } from '../types/api'
import type { FieldErrors } from './authValidation'
import { dateTimeLocalToIso, isoToDateTimeLocal } from './date'

const ALLOWED_TYPES: readonly EventType[] = ['seminar', 'masterclass', 'training']
const MAX_CAPACITY = 2147483647

export interface EventFormValues {
  title: string
  description: string
  event_type: EventType
  location: string
  start_at: string
  end_at: string
  // Bo'sh satr = cheklanmagan (null)
  capacity: string
}

export function validateEventForm(
  values: EventFormValues,
  mode: 'create' | 'edit',
  now: Date = new Date(),
): FieldErrors {
  const errors: FieldErrors = {}
  const title = values.title.trim()
  const description = values.description.trim()
  const location = values.location.trim()
  const capacityText = values.capacity.trim()

  if (!title) {
    errors.title = ['Tadbir nomini kiriting.']
  } else if (title.length > 200) {
    errors.title = ['Tadbir nomi 200 ta belgidan oshmasligi kerak.']
  }

  if (!description) {
    errors.description = ['Tadbir tavsifini kiriting.']
  }

  if (!ALLOWED_TYPES.includes(values.event_type)) {
    errors.event_type = ['Tadbir turini tanlang.']
  }

  if (!location) {
    errors.location = ['Manzilni kiriting.']
  } else if (location.length > 255) {
    errors.location = ['Manzil 255 ta belgidan oshmasligi kerak.']
  }

  const startIso = dateTimeLocalToIso(values.start_at)
  if (!values.start_at.trim()) {
    errors.start_at = ['Boshlanish vaqtini kiriting.']
  } else if (!startIso) {
    errors.start_at = ['Boshlanish vaqti formati noto‘g‘ri.']
  } else if (mode === 'create' && new Date(startIso).getTime() <= now.getTime()) {
    // BR-8: yangi tadbir o'tgan sanaga yaratilmaydi
    errors.start_at = ['Boshlanish vaqti kelajakda bo‘lishi kerak.']
  }

  const endIso = dateTimeLocalToIso(values.end_at)
  if (!values.end_at.trim()) {
    errors.end_at = ['Tugash vaqtini kiriting.']
  } else if (!endIso) {
    errors.end_at = ['Tugash vaqti formati noto‘g‘ri.']
  } else if (startIso && new Date(endIso).getTime() <= new Date(startIso).getTime()) {
    // BR-7: end_at har doim start_at dan keyin bo'lishi shart
    errors.end_at = ['Tugash vaqti boshlanish vaqtidan keyin bo‘lishi kerak.']
  }

  if (capacityText) {
    // Faqat musbat butun sonlar (BACKEND_NOTES 10.3: null yoki >= 1)
    const parsed = Number(capacityText)
    if (!/^\d+$/.test(capacityText) || !Number.isInteger(parsed) || parsed < 1) {
      errors.capacity = ['Joylar soni kamida 1 bo‘lgan butun son bo‘lishi kerak.']
    } else if (parsed > MAX_CAPACITY) {
      errors.capacity = ['Joylar soni juda katta.']
    }
  }

  return errors
}

export function buildEventPayload(values: EventFormValues): EventPayload {
  const capacityText = values.capacity.trim()
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    event_type: values.event_type,
    location: values.location.trim(),
    start_at: dateTimeLocalToIso(values.start_at),
    end_at: dateTimeLocalToIso(values.end_at),
    capacity: capacityText ? Number(capacityText) : null,
  }
}

export function eventDetailToFormValues(event: EventDetail): EventFormValues {
  return {
    title: event.title,
    description: event.description,
    event_type: event.event_type,
    location: event.location,
    start_at: isoToDateTimeLocal(event.start_at),
    end_at: isoToDateTimeLocal(event.end_at),
    capacity: event.capacity === null ? '' : String(event.capacity),
  }
}

// Tahrirlashda faqat haqiqatan o'zgargan maydonlarni yig'amiz (PATCH uchun)
export function diffEventPayload(
  original: EventDetail,
  values: EventFormValues,
): Partial<EventPayload> {
  // Asl event'ni ham bir xil formatga keltiramiz: tegilmagan sana Z/+05:00 farqi sabab "o'zgargan" deb ketmasin
  const baseline = buildEventPayload(eventDetailToFormValues(original))
  const next = buildEventPayload(values)
  const diff: Partial<EventPayload> = {}

  if (next.title !== baseline.title) diff.title = next.title
  if (next.description !== baseline.description) diff.description = next.description
  if (next.event_type !== baseline.event_type) diff.event_type = next.event_type
  if (next.location !== baseline.location) diff.location = next.location
  if (next.start_at !== baseline.start_at) diff.start_at = next.start_at
  if (next.end_at !== baseline.end_at) diff.end_at = next.end_at
  if (next.capacity !== baseline.capacity) diff.capacity = next.capacity

  return diff
}
