import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { parseApiError } from '../api/errors'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { useAuth } from '../hooks/useAuth'
import { getSafeNextUrl, validateLogin, type FieldErrors } from '../utils/authValidation'

interface LoginLocationState {
  registered?: boolean
}

export function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const redirectTo = getSafeNextUrl(searchParams.get('next'))
  const justRegistered = Boolean((location.state as LoginLocationState | null)?.registered)

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const errors = validateLogin({ email, password })
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setIsSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const parsed = parseApiError(error)
      if (parsed.kind === 'unauthorized') {
        // Login endpointida 401 "sessiya tugadi" emas, noto'g'ri email yoki parolni bildiradi
        setFormError('Email yoki parol noto‘g‘ri.')
      } else if (parsed.kind === 'validation') {
        setFieldErrors(parsed.fieldErrors)
        if (parsed.generalError || Object.keys(parsed.fieldErrors).length === 0) {
          setFormError(parsed.generalError ?? parsed.message)
        }
      } else {
        setFormError(parsed.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-md py-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Tizimga kirish</h1>
        <p className="mt-1 text-sm text-slate-600">Tadbirlarga yozilish uchun hisobingizga kiring.</p>

        {justRegistered && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            Ro‘yxatdan o‘tish muvaffaqiyatli! Endi email va parol bilan kiring.
          </div>
        )}

        {formError && <ErrorMessage message={formError} className="mt-4" />}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="aziz@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setFieldErrors((prev) => ({ ...prev, email: [] }))
            }}
            error={fieldErrors.email}
            disabled={isSubmitting}
          />
          <Input
            label="Parol"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setFieldErrors((prev) => ({ ...prev, password: [] }))
            }}
            error={fieldErrors.password}
            disabled={isSubmitting}
          />
          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Kirish
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Hisobingiz yo‘qmi?{' '}
          <Link to="/register" className="font-medium text-blue-600 hover:underline">
            Ro‘yxatdan o‘ting
          </Link>
        </p>
      </div>
    </section>
  )
}
