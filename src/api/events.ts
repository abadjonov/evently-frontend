import type {
  EventDetail,
  EventList,
  EventListParams,
  EventPayload,
  Paginated,
  Participant,
} from '../types/api'
import { client } from './client'

// Bo'sh satr va undefined parametrlarni olib tashlaymiz, URL toza bo'lsin (?search= ketmasin)
function cleanParams(params?: EventListParams): EventListParams | undefined {
  if (!params) return undefined

  const cleaned: EventListParams = {}
  if (params.page !== undefined && params.page > 1) cleaned.page = params.page
  if (params.search?.trim()) cleaned.search = params.search.trim()
  if (params.event_type) cleaned.event_type = params.event_type
  if (params.status) cleaned.status = params.status
  if (params.upcoming !== undefined) cleaned.upcoming = params.upcoming
  if (params.ordering) cleaned.ordering = params.ordering

  return cleaned
}

export async function getEvents(
  params?: EventListParams,
  signal?: AbortSignal,
): Promise<Paginated<EventList>> {
  const { data } = await client.get<Paginated<EventList>>('/events/', {
    params: cleanParams(params),
    signal,
  })
  return data
}

export async function getEvent(id: number | string, signal?: AbortSignal): Promise<EventDetail> {
  const { data } = await client.get<EventDetail>(`/events/${id}/`, { signal })
  return data
}

export async function createEvent(payload: EventPayload): Promise<EventDetail> {
  const { data } = await client.post<EventDetail>('/events/', payload)
  return data
}

// Faqat o'zgargan maydonlarni yuborish uchun Partial<EventPayload> qabul qiladi
export async function updateEvent(
  id: number | string,
  payload: Partial<EventPayload>,
): Promise<EventDetail> {
  const { data } = await client.patch<EventDetail>(`/events/${id}/`, payload)
  return data
}

export async function deleteEvent(id: number | string): Promise<void> {
  await client.delete(`/events/${id}/`)
}

// status PATCH orqali o'zgarmaydi, yopish uchun alohida endpoint ishlatiladi
export async function closeEvent(id: number | string): Promise<EventDetail> {
  const { data } = await client.post<EventDetail>(`/events/${id}/close/`)
  return data
}

export async function getParticipants(
  id: number | string,
  page?: number,
  signal?: AbortSignal,
): Promise<Paginated<Participant>> {
  const params = page && page > 1 ? { page } : undefined
  const { data } = await client.get<Paginated<Participant>>(`/events/${id}/participants/`, {
    params,
    signal,
  })
  return data
}
