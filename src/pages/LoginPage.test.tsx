import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import { AuthProvider } from '../context/AuthProvider'
import { LoginPage } from './LoginPage'

vi.mock('../api/auth', () => ({
  login: vi.fn(),
  register: vi.fn(),
  getMe: vi.fn(),
  updateMe: vi.fn(),
}))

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

function renderLogin(initialUrl = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialUrl]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<h1>Bosh sahifa</h1>} />
          <Route path="/my-events" element={<h1>Mening tadbirlarim</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it("bo'sh maydonlarda mijoz validatsiyasi ishlaydi va API chaqirilmaydi", async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(screen.getByRole('button', { name: 'Kirish' }))

    expect(screen.getByText('Email manzilini kiriting.')).toBeInTheDocument()
    expect(screen.getByText('Parolni kiriting.')).toBeInTheDocument()
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it("muvaffaqiyatli login'dan keyin ?next manziliga qaytadi", async () => {
    const user = userEvent.setup()
    vi.mocked(authApi.login).mockResolvedValue({ access: 'a1', refresh: 'r1' })
    vi.mocked(authApi.getMe).mockResolvedValue({
      id: 1,
      email: 'aziz@example.com',
      first_name: 'Aziz',
      last_name: 'Karimov',
      role: 'user',
    })

    renderLogin('/login?next=%2Fmy-events')
    await user.type(screen.getByLabelText('Email'), 'aziz@example.com')
    await user.type(screen.getByLabelText('Parol'), 'StrongPass123!')
    await user.click(screen.getByRole('button', { name: 'Kirish' }))

    expect(await screen.findByRole('heading', { name: 'Mening tadbirlarim' })).toBeInTheDocument()
    expect(authApi.login).toHaveBeenCalledWith({
      email: 'aziz@example.com',
      password: 'StrongPass123!',
    })
  })

  it('tashqi ?next manzilini bloklab bosh sahifaga qaytaradi', async () => {
    const user = userEvent.setup()
    vi.mocked(authApi.login).mockResolvedValue({ access: 'a1', refresh: 'r1' })
    vi.mocked(authApi.getMe).mockResolvedValue({
      id: 1,
      email: 'aziz@example.com',
      role: 'user',
    })

    renderLogin('/login?next=https://evil.example')
    await user.type(screen.getByLabelText('Email'), 'aziz@example.com')
    await user.type(screen.getByLabelText('Parol'), 'StrongPass123!')
    await user.click(screen.getByRole('button', { name: 'Kirish' }))

    expect(await screen.findByRole('heading', { name: 'Bosh sahifa' })).toBeInTheDocument()
  })

  it("401 xatosida noto'g'ri email yoki parol xabarini ko'rsatadi", async () => {
    const user = userEvent.setup()
    vi.mocked(authApi.login).mockRejectedValue(httpError(401, { detail: 'No active account found' }))

    renderLogin()
    await user.type(screen.getByLabelText('Email'), 'aziz@example.com')
    await user.type(screen.getByLabelText('Parol'), 'wrongpass')
    await user.click(screen.getByRole('button', { name: 'Kirish' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email yoki parol noto‘g‘ri.')
  })

  it('400 maydon xatolarini maydon yonida ko‘rsatadi', async () => {
    const user = userEvent.setup()
    vi.mocked(authApi.login).mockRejectedValue(httpError(400, { email: ['Email noto‘g‘ri.'] }))

    renderLogin()
    await user.type(screen.getByLabelText('Email'), 'aziz@example.com')
    await user.type(screen.getByLabelText('Parol'), 'StrongPass123!')
    await user.click(screen.getByRole('button', { name: 'Kirish' }))

    expect(await screen.findByText('Email noto‘g‘ri.')).toBeInTheDocument()
  })
})
