import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import * as authApi from '../api/auth'
import { parseApiError } from '../api/errors'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { useAuth } from '../hooks/useAuth'
import {
  buildRegisterPayload,
  validateRegister,
  type FieldErrors,
  type RegisterFormValues,
} from '../utils/authValidation'

const INITIAL_VALUES: RegisterFormValues = {
  email: '',
  password: '',
  password_confirm: '',
  first_name: '',
  last_name: '',
  phone_number: '',
}

export function RegisterPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/" replace />
  }

  function fieldProps(name: keyof RegisterFormValues) {
    return {
      name,
      value: values[name],
      error: fieldErrors[name],
      disabled: isSubmitting,
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        setValues((prev) => ({ ...prev, [name]: event.target.value }))
        setFieldErrors((prev) => ({ ...prev, [name]: [] }))
      },
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const errors = validateRegister(values)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setIsSubmitting(true)
    try {
      await authApi.register(buildRegisterPayload(values))
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (error) {
      const parsed = parseApiError(error)
      if (parsed.kind === 'validation') {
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
        <h1 className="text-2xl font-bold text-slate-900">Ro‘yxatdan o‘tish</h1>
        <p className="mt-1 text-sm text-slate-600">Yangi hisob oching va tadbirlarda qatnashing.</p>

        {formError && <ErrorMessage message={formError} className="mt-4" />}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Ism" autoComplete="given-name" placeholder="Aziz" {...fieldProps('first_name')} />
            <Input label="Familiya" autoComplete="family-name" placeholder="Karimov" {...fieldProps('last_name')} />
          </div>
          <Input label="Email" type="email" autoComplete="email" placeholder="aziz@example.com" {...fieldProps('email')} />
          <Input
            label="Telefon raqami (ixtiyoriy)"
            type="tel"
            autoComplete="tel"
            placeholder="+998901234567"
            hint="Format: +998XXXXXXXXX"
            {...fieldProps('phone_number')}
          />
          <Input
            label="Parol"
            type="password"
            autoComplete="new-password"
            hint="Kamida 8 ta belgi"
            {...fieldProps('password')}
          />
          <Input
            label="Parolni tasdiqlang"
            type="password"
            autoComplete="new-password"
            {...fieldProps('password_confirm')}
          />
          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Ro‘yxatdan o‘tish
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Hisobingiz bormi?{' '}
          <Link to="/login" className="font-medium text-blue-600 hover:underline">
            Kirish
          </Link>
        </p>
      </div>
    </section>
  )
}
