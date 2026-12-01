import type { EventStatus, EventType, RegistrationStatus } from '../types/api'

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  seminar: 'Seminar',
  masterclass: 'Master-klass',
  training: 'Trening',
}

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  open: 'Ochiq',
  closed: 'Yopilgan',
}

export const REGISTRATION_STATUS_LABELS: Record<RegistrationStatus, string> = {
  active: 'Faol',
  cancelled: 'Bekor qilingan',
}

export function getEventTypeLabel(type: EventType): string {
  return EVENT_TYPE_LABELS[type]
}

export function getEventStatusLabel(status: EventStatus): string {
  return EVENT_STATUS_LABELS[status]
}

export function getRegistrationStatusLabel(status: RegistrationStatus): string {
  return REGISTRATION_STATUS_LABELS[status]
}

// BR-2: capacity = null bo'lsa qatnashuvchilar soni cheklanmagan
export function formatSeatsLabel(capacity: number | null, availableSeats: number | null): string {
  if (capacity === null) return 'Cheklanmagan'
  if (availableSeats !== null && availableSeats <= 0) return 'Joy qolmagan'
  if (availableSeats === null) return `${capacity} joy`
  return `${availableSeats} / ${capacity} bo‘sh joy`
}
