import type { MyRegistration, Paginated, Registration, RegistrationStatus } from '../types/api'
import { client } from './client'

export interface MyRegistrationsParams {
  page?: number
  status?: RegistrationStatus
}

export async function registerToEvent(eventId: number | string): Promise<Registration> {
  const { data } = await client.post<Registration>(`/events/${eventId}/register/`)
  return data
}

export async function unregisterFromEvent(eventId: number | string): Promise<Registration> {
  const { data } = await client.post<Registration>(`/events/${eventId}/unregister/`)
  return data
}

export async function getMyRegistrations(
  params?: MyRegistrationsParams,
  signal?: AbortSignal,
): Promise<Paginated<MyRegistration>> {
  const cleaned: MyRegistrationsParams = {}
  if (params?.page !== undefined && params.page > 1) cleaned.page = params.page
  if (params?.status) cleaned.status = params.status

  const { data } = await client.get<Paginated<MyRegistration>>('/me/registrations/', {
    params: cleaned,
    signal,
  })
  return data
}
