import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as eventsApi from '../api/events'
import * as registrationsApi from '../api/registrations'
import { AuthContext, type AuthContextValue } from '../context/authContext'
import { ToastProvider } from '../context/ToastProvider'
import type { EventDetail, Me } from '../types/api'
import { EventDetailPage } from './EventDetailPage'

vi.mock('../api/events', () => ({
  getEvents: vi.fn(),
  getEvent: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  closeEvent: vi.fn(),
  getParticipants: vi.fn(),
}))

vi.mock('../api/registrations', () => ({
  registerToEvent: vi.fn(),
  unregisterFromEvent: vi.fn(),
  getMyRegistrations: vi.fn(),
}))

const USER: Me = { id: 1, email: 'aziz@example.com', role: 'user' }

const VALID_EVENT: EventDetail = {
  id: 1,
  title: 'React amaliyoti',
  description: 'Frontend bo‘yicha amaliy mashg‘ulot.',
  event_type: 'masterclass',
  location: 'IT Park',
  start_at: '2099-12-05T14:00:00+05:00',
  end_at: '2099-12-05T17:00:00+05:00',
  capacity: 20,
  registered_count: 5,
  available_seats: 15,
  status: 'open',
  is_finished: false,
  is_registered: false,
  created_by: 2,
  created_at: '2026-12-01T10:00:00+05:00',
  updated_at: '2026-12-01T10:00:00+05:00',
}

function httpError(status: number, data: unknown = {}): AxiosError {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig
  return new AxiosError('xato', 'ERR_BAD_REQUEST', config, {}, {
    status,
    statusText: '',
    headers: {},
    config,
    data,
  })
}

function LoginSpy() {
  const location = useLocation()
  return <p data-testid="login-url">{location.pathname + location.search}</p>
}

function renderDetail(user: Me | null = USER, url = '/events/1') {
  const auth: AuthContextValue = {
    user,
    isLoading: false,
    isAuthenticated: user !== null,
    isAdmin: user?.role === 'admin',
    login: vi.fn(),
    logout: vi.fn(),
    updateUser: vi.fn(),
  }

  return render(
    <MemoryRouter initialEntries={[url]}>
      <AuthContext value={auth}>
        <ToastProvider>
          <Routes>
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/login" element={<LoginSpy />} />
          </Routes>
        </ToastProvider>
      </AuthContext>
    </MemoryRouter>,
  )
}

describe('EventDetailPage yozilish oqimi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('mehmon "Yozilish uchun kiring" tugmasini bosganda ?next bilan /login ga o‘tadi', async () => {
    const user = userEvent.setup()
    vi.mocked(eventsApi.getEvent).mockResolvedValue(VALID_EVENT)

    renderDetail(null)
    await user.click(await screen.findByRole('button', { name: 'Yozilish uchun kiring' }))

    expect(screen.getByTestId('login-url')).toHaveTextContent('/login?next=%2Fevents%2F1')
  })

  it('kirgan foydalanuvchi tadbirga yozilgach tadbir qayta yuklanadi va chiqish tugmasi ko‘rinadi', async () => {
    const user = userEvent.setup()
    vi.mocked(eventsApi.getEvent)
      .mockResolvedValueOnce(VALID_EVENT)
      .mockResolvedValueOnce({ ...VALID_EVENT, is_registered: true, registered_count: 6, available_seats: 14 })
    vi.mocked(registrationsApi.registerToEvent).mockResolvedValue({
      id: 10,
      event: { id: 1, title: VALID_EVENT.title, start_at: VALID_EVENT.start_at, location: VALID_EVENT.location },
      status: 'active',
      created_at: '2026-12-03T12:00:00+05:00',
    })

    renderDetail(USER)
    await user.click(await screen.findByRole('button', { name: 'Tadbirga yozilish' }))

    expect(registrationsApi.registerToEvent).toHaveBeenCalledWith(1)
    expect(await screen.findByRole('button', { name: 'Ro‘yxatdan chiqish' })).toBeInTheDocument()
    expect(screen.getByText('14 / 20 bo‘sh joy')).toBeInTheDocument()
  })

  it('yozilgan foydalanuvchi ro‘yxatdan chiqqach tadbir qayta yuklanadi', async () => {
    const user = userEvent.setup()
    vi.mocked(eventsApi.getEvent)
      .mockResolvedValueOnce({ ...VALID_EVENT, is_registered: true, registered_count: 6, available_seats: 14 })
      .mockResolvedValueOnce(VALID_EVENT)
    vi.mocked(registrationsApi.unregisterFromEvent).mockResolvedValue({
      id: 10,
      event: { id: 1, title: VALID_EVENT.title, start_at: VALID_EVENT.start_at, location: VALID_EVENT.location },
      status: 'cancelled',
      created_at: '2026-12-03T12:00:00+05:00',
    })

    renderDetail(USER)
    await user.click(await screen.findByRole('button', { name: 'Ro‘yxatdan chiqish' }))

    expect(registrationsApi.unregisterFromEvent).toHaveBeenCalledWith(1)
    expect(await screen.findByRole('button', { name: 'Tadbirga yozilish' })).toBeInTheDocument()
  })

  it('biznes 400 xatoda (event_full) detail ko‘rsatiladi va tadbir qayta yuklanadi', async () => {
    const user = userEvent.setup()
    vi.mocked(eventsApi.getEvent)
      .mockResolvedValueOnce(VALID_EVENT)
      .mockResolvedValueOnce({ ...VALID_EVENT, registered_count: 20, available_seats: 0 })
    vi.mocked(registrationsApi.registerToEvent).mockRejectedValue(
      httpError(400, { detail: 'Bo‘sh joy qolmagan.', code: 'event_full' }),
    )

    renderDetail(USER)
    await user.click(await screen.findByRole('button', { name: 'Tadbirga yozilish' }))

    expect((await screen.findAllByRole('alert'))[0]).toHaveTextContent('Bo‘sh joy qolmagan.')
    await waitFor(() => expect(eventsApi.getEvent).toHaveBeenCalledTimes(2))
    expect(await screen.findByRole('button', { name: 'Bo‘sh joy yo‘q' })).toBeDisabled()
  })

  it('404 xatosida "Tadbir topilmadi" ko‘rinishini chiqaradi', async () => {
    vi.mocked(eventsApi.getEvent).mockRejectedValue(httpError(404, { detail: 'Not found.' }))

    renderDetail(USER, '/events/999')

    expect(await screen.findByText('Tadbir topilmadi')).toBeInTheDocument()
  })
})
