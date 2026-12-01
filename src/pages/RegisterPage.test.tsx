import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import { AuthProvider } from '../context/AuthProvider'
import { LoginPage } from './LoginPage'
import { RegisterPage } from './RegisterPage'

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

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('RegisterPage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it("parol mos kelmasa va telefon formati noto'g'ri bo'lsa API chaqirilmaydi", async () => {
    const user = userEvent.setup()
    renderRegister()

    await user.type(screen.getByLabelText('Email'), 'aziz@example.com')
    await user.type(screen.getByLabelText('Telefon raqami (ixtiyoriy)'), '901234567')
    await user.type(screen.getByLabelText('Parol'), 'StrongPass123!')
    await user.type(screen.getByLabelText('Parolni tasdiqlang'), 'BoshqaParol1!')
    await user.click(screen.getByRole('button', { name: 'Ro‘yxatdan o‘tish' }))

    expect(screen.getByText('Telefon raqami +998XXXXXXXXX formatida bo‘lishi kerak.')).toBeInTheDocument()
    expect(screen.getByText('Parollar mos kelmadi.')).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('backend 400 maydon xatolarini har maydon yonida ko‘rsatadi', async () => {
    const user = userEvent.setup()
    vi.mocked(authApi.register).mockRejectedValue(
      httpError(400, {
        email: ['Bu email allaqachon ro‘yxatdan o‘tgan.'],
        password: ['Parol juda oddiy.'],
      }),
    )

    renderRegister()
    await user.type(screen.getByLabelText('Email'), 'aziz@example.com')
    await user.type(screen.getByLabelText('Parol'), '12345678')
    await user.type(screen.getByLabelText('Parolni tasdiqlang'), '12345678')
    await user.click(screen.getByRole('button', { name: 'Ro‘yxatdan o‘tish' }))

    expect(await screen.findByText('Bu email allaqachon ro‘yxatdan o‘tgan.')).toBeInTheDocument()
    expect(screen.getByText('Parol juda oddiy.')).toBeInTheDocument()
  })

  it("muvaffaqiyatli ro'yxatdan o'tgach /login ga tasdiq xabari bilan o'tadi", async () => {
    const user = userEvent.setup()
    vi.mocked(authApi.register).mockResolvedValue({
      id: 7,
      email: 'aziz@example.com',
      first_name: 'Aziz',
      phone_number: '+998901234567',
      role: 'user',
    })

    renderRegister()
    await user.type(screen.getByLabelText('Ism'), 'Aziz')
    await user.type(screen.getByLabelText('Email'), 'aziz@example.com')
    await user.type(screen.getByLabelText('Telefon raqami (ixtiyoriy)'), '+998901234567')
    await user.type(screen.getByLabelText('Parol'), 'StrongPass123!')
    await user.type(screen.getByLabelText('Parolni tasdiqlang'), 'StrongPass123!')
    await user.click(screen.getByRole('button', { name: 'Ro‘yxatdan o‘tish' }))

    expect(await screen.findByRole('heading', { name: 'Tizimga kirish' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Ro‘yxatdan o‘tish muvaffaqiyatli!')
    // Familiya bo'sh qoldirilgani uchun payload'ga qo'shilmasligi kerak
    expect(authApi.register).toHaveBeenCalledWith({
      email: 'aziz@example.com',
      first_name: 'Aziz',
      phone_number: '+998901234567',
      password: 'StrongPass123!',
      password_confirm: 'StrongPass123!',
    })
  })
})
