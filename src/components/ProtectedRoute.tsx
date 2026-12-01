import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Spinner } from './ui/Spinner'

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  // Sahifa yangilanganda /auth/me/ tugaguncha kutamiz, aks holda kirgan user ham login'ga tushadi
  if (isLoading) {
    return <Spinner centered label="Sessiya tekshirilmoqda..." />
  }

  if (!isAuthenticated) {
    const next = location.pathname + location.search
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  return <Outlet />
}
