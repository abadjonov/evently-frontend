import type { EventListParams, EventStatus, EventType } from '../types/api'

const EVENT_TYPES: readonly EventType[] = ['seminar', 'masterclass', 'training']
const EVENT_STATUSES: readonly EventStatus[] = ['open', 'closed']
const ORDERINGS = ['start_at', '-start_at', 'created_at', '-created_at'] as const

type EventOrdering = NonNullable<EventListParams['ordering']>

function isOneOf<T extends string>(value: string | null, allowed: readonly T[]): value is T {
  return value !== null && (allowed as readonly string[]).includes(value)
}

// URL query'dagi noma'lum yoki buzilgan qiymatlarni filtrlab, xavfsiz EventListParams qaytaramiz
export function parseEventQuery(searchParams: URLSearchParams): EventListParams {
  const params: EventListParams = {}

  const rawPage = Number(searchParams.get('page'))
  if (Number.isInteger(rawPage) && rawPage > 1) params.page = rawPage

  const search = searchParams.get('search')?.trim()
  if (search) params.search = search

  const eventType = searchParams.get('event_type')
  if (isOneOf(eventType, EVENT_TYPES)) params.event_type = eventType

  const status = searchParams.get('status')
  if (isOneOf(status, EVENT_STATUSES)) params.status = status

  if (searchParams.get('upcoming') === 'true') params.upcoming = true

  const ordering = searchParams.get('ordering')
  if (isOneOf<EventOrdering>(ordering, ORDERINGS)) params.ordering = ordering

  return params
}

export function updateEventQuery(
  current: URLSearchParams,
  patch: Partial<EventListParams>,
  resetPage = true,
): URLSearchParams {
  const next = new URLSearchParams(current)

  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === '' || value === false || (key === 'page' && value === 1)) {
      next.delete(key)
    } else {
      next.set(key, String(value))
    }
  }

  // Filter o'zgarganda eski sahifa raqami (masalan ?page=4) qolib bo'sh natija chiqmasin
  if (resetPage && !('page' in patch)) {
    next.delete('page')
  }

  return next
}

export function hasActiveEventFilters(params: EventListParams): boolean {
  return Boolean(
    params.search || params.event_type || params.status || params.upcoming || params.ordering,
  )
}
