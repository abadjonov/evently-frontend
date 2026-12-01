import type { EventDetail, EventList, EventListParams, Paginated } from '../types/api'
import { client } from './client'

// Bo'sh satr va undefined parametrlarni olib tashlaymiz, URL toza bo'lsin (?search= ketmasin)
function cleanParams(params?: EventListParams): EventListParams | undefined {
  if (!params) return undefined

  const cleaned: EventListParams = {}
  if (params.page !== undefined) cleaned.page = params.page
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
