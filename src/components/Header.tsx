import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { Me } from '../types/api'
import { Button } from './ui/Button'

interface NavItem {
  to: string
  label: string
  end?: boolean
}

function getDisplayName(user: Me): string {
  return [user.first_name, user.last_name].filter(Boolean).join(' ').trim() || user.email
}

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return isActive
    ? 'rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700'
    : 'rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
}

interface AuthActionsProps {
  user: Me | null
  isLoading: boolean
  mobile?: boolean
  onNavigate: () => void
  onLogout: () => void
}

function AuthActions({ user, isLoading, mobile, onNavigate, onLogout }: AuthActionsProps) {
  if (isLoading) {
    return (
      <span
        aria-hidden="true"
        className={`block animate-pulse rounded-lg bg-slate-100 ${mobile ? 'h-9 w-full' : 'h-8 w-28'}`}
      />
    )
  }

  if (user) {
    return (
      <div className={`flex items-center gap-3 ${mobile ? 'justify-between' : ''}`}>
        <span className="max-w-44 truncate text-sm font-medium text-slate-700">
          {getDisplayName(user)}
        </span>
        <Button variant="secondary" size="sm" onClick={onLogout}>
          Chiqish
        </Button>
      </div>
    )
  }

  return (
    <div className={mobile ? 'flex flex-col gap-2' : 'flex items-center gap-2'}>
      <Link
        to="/login"
        onClick={onNavigate}
        className={`rounded-lg px-3 text-center text-sm font-medium text-slate-700 hover:bg-slate-100 ${
          mobile ? 'border border-slate-300 py-2' : 'py-1.5'
        }`}
      >
        Kirish
      </Link>
      <Link
        to="/register"
        onClick={onNavigate}
        className={`rounded-lg bg-blue-600 px-3 text-center text-sm font-medium text-white hover:bg-blue-700 ${
          mobile ? 'py-2' : 'py-1.5'
        }`}
      >
        Ro‘yxatdan o‘tish
      </Link>
    </div>
  )
}

export function Header() {
  const { user, isAuthenticated, isAdmin, isLoading, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  // Tugmalarni rol bo'yicha yashirish faqat qulaylik uchun; haqiqiy himoya backend'da
  const navItems: NavItem[] = [
    { to: '/', label: 'Tadbirlar', end: true },
    ...(isAuthenticated ? [{ to: '/my-events', label: 'Mening tadbirlarim' }, { to: '/profile', label: 'Profil' }] : []),
    ...(isAdmin ? [{ to: '/admin/events', label: 'Admin panel' }] : []),
  ]

  function handleLogout() {
    logout()
    closeMenu()
    // Himoyalangan sahifadan chiqqanda /login?next=... ga tushib qolmaslik uchun bosh sahifaga o'tamiz
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" onClick={closeMenu} className="text-xl font-bold text-blue-600">
            Evently
          </Link>
          <nav aria-label="Asosiy menyu" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden md:block">
          <AuthActions user={user} isLoading={isLoading} onNavigate={closeMenu} onLogout={handleLogout} />
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav aria-label="Mobil menyu" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} onClick={closeMenu} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 border-t border-slate-100 pt-3">
            <AuthActions user={user} isLoading={isLoading} mobile onNavigate={closeMenu} onLogout={handleLogout} />
          </div>
        </div>
      )}
    </header>
  )
}
