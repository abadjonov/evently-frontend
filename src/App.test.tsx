import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'
import { AuthProvider } from './context/AuthProvider'

describe('App', () => {
  it('bosh sahifada tadbirlar sarlavhasini ko‘rsatadi', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Tadbirlar' })).toBeInTheDocument()
  })
})
