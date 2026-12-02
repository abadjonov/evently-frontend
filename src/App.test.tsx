import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as eventsApi from './api/events'
import App from './App.tsx'
import { AuthProvider } from './context/AuthProvider'

vi.mock('./api/events', () => ({
  getEvents: vi.fn(),
  getEvent: vi.fn(),
}))

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(eventsApi.getEvents).mockResolvedValue({
      count: 0,
      next: null,
      previous: null,
      results: [],
    })
  })

  it('header va bosh sahifa sarlavhasini ko‘rsatadi', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Evently' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tadbirlar' })).toBeInTheDocument()
    // Asinxron getEvents() tugashini kutamiz, act() ogohlantirishi chiqmasin
    expect(await screen.findByText('Hozircha tadbirlar yo‘q')).toBeInTheDocument()
  })
})
