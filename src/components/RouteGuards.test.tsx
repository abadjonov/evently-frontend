import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../context/authContext'
import type { Me } from '../types/api'
import { AdminRoute } from './AdminRoute'
import { ProtectedRoute } from './ProtectedRoute'

const REGULAR_USER: Me = { id: 1, email: 'user@example.com', role: 'user' }
const ADMIN_USER: Me = { id: 2, email: 'admin@example.com', role: 'admin' }

function makeAuth(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  const user = overrides.user ?? null
  return {
    user,
    isLoading: false,
    isAuthenticated: user !== null,
    isAdmin: user?.role === 'admin',
    login: vi.fn(),
    logout: vi.fn(),
    updateUser: vi.fn(),
    ...overrides,
  }
}

function LoginSpy() {
  const location = useLocation()
  return <p data-testid="login-url">{location.pathname + location.search}</p>
}

function renderWithRoutes(initialUrl: string, auth: AuthContextValue) {
  return render(
    <MemoryRouter initialEntries={[initialUrl]}>
      <AuthContext value={auth}>
        <Routes>
          <Route path="/login" element={<LoginSpy />} />
          <Route path="/403" element={<h1>Ruxsat yo‘q</h1>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/my-events" element={<h1>Mening tadbirlarim</h1>} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/admin/events" element={<h1>Admin panel</h1>} />
          </Route>
        </Routes>
      </AuthContext>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute va AdminRoute', () => {
  it('ProtectedRoute yuklanayotganda Spinner ko‘rsatadi', () => {
    renderWithRoutes('/my-events', makeAuth({ isLoading: true }))

    expect(screen.getByRole('status')).toHaveTextContent('Sessiya tekshirilmoqda...')
  })

  it('ProtectedRoute mehmonni ?next bilan /login ga yo‘naltiradi', () => {
    renderWithRoutes('/my-events?status=active', makeAuth())

    expect(screen.getByTestId('login-url')).toHaveTextContent(
      '/login?next=%2Fmy-events%3Fstatus%3Dactive',
    )
  })

  it('ProtectedRoute kirgan foydalanuvchiga sahifani ochadi', () => {
    renderWithRoutes('/my-events', makeAuth({ user: REGULAR_USER }))

    expect(screen.getByRole('heading', { name: 'Mening tadbirlarim' })).toBeInTheDocument()
  })

  it('AdminRoute yuklanayotganda Spinner ko‘rsatadi', () => {
    renderWithRoutes('/admin/events', makeAuth({ isLoading: true }))

    expect(screen.getByRole('status')).toHaveTextContent('Sessiya tekshirilmoqda...')
  })

  it('AdminRoute mehmonni ?next bilan /login ga yo‘naltiradi', () => {
    renderWithRoutes('/admin/events', makeAuth())

    expect(screen.getByTestId('login-url')).toHaveTextContent('/login?next=%2Fadmin%2Fevents')
  })

  it('AdminRoute oddiy foydalanuvchini /403 ga yo‘naltiradi', () => {
    renderWithRoutes('/admin/events', makeAuth({ user: REGULAR_USER }))

    expect(screen.getByRole('heading', { name: 'Ruxsat yo‘q' })).toBeInTheDocument()
  })

  it('AdminRoute admin foydalanuvchiga sahifani ochadi', () => {
    renderWithRoutes('/admin/events', makeAuth({ user: ADMIN_USER }))

    expect(screen.getByRole('heading', { name: 'Admin panel' })).toBeInTheDocument()
  })
})
