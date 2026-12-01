import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Spinner } from './ui/Spinner'

// Bu himoya faqat interfeys qulayligi uchun; haqiqiy tekshiruv backend'da (401/403)
export function AdminRoute() {
  const { isAuthenticated, isAdmin, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <Spinner centered label="Sessiya tekshirilmoqda..." />
  }

  // Avval kirmagan mehmonni login'ga yuboramiz (401 mantiqi), kirgan oddiy user esa /403 ko'radi
  if (!isAuthenticated) {
    const next = location.pathname + location.search
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  if (!isAdmin) {
    return <Navigate to="/403" replace />
  }

  return <Outlet />
}
