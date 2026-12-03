import { useState, type ChangeEvent, type FormEvent } from 'react'
import * as authApi from '../api/auth'
import { parseApiError } from '../api/errors'
import { TelegramLinkCard } from '../components/TelegramLinkCard'
import { Button } from '../components/ui/Button'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Input } from '../components/ui/Input'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import {
  validateProfile,
  type FieldErrors,
  type ProfileFormValues,
} from '../utils/authValidation'

export function ProfilePage() {
  const { user, updateUser } = useAuth()
  const toast = useToast()

  const [values, setValues] = useState<ProfileFormValues>({
    first_name: user?.first_name ?? '',
    last_name: user?.last_name ?? '',
    phone_number: user?.phone_number ?? '',
  })
  const [prevUserId, setPrevUserId] = useState(user?.id)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (user && user.id !== prevUserId) {
    setPrevUserId(user.id)
    setValues({
      first_name: user.first_name ?? '',
      last_name: user.last_name ?? '',
      phone_number: user.phone_number ?? '',
    })
  }

  if (!user) return null

  function fieldProps(name: keyof ProfileFormValues) {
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

    const errors = validateProfile(values)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setIsSubmitting(true)
    try {
      const updated = await authApi.updateMe({
        first_name: values.first_name.trim(),
        last_name: values.last_name.trim(),
        phone_number: values.phone_number.trim(),
      })
      updateUser(updated)
      toast.success('Profil ma’lumotlari saqlandi.')
    } catch (err) {
      const parsed = parseApiError(err)
      if (parsed.kind === 'validation') {
        setFieldErrors(parsed.fieldErrors)
        if (parsed.generalError || Object.keys(parsed.fieldErrors).length === 0) {
          setFormError(parsed.generalError ?? parsed.message)
        }
      } else {
        setFormError(parsed.message)
        toast.error(parsed.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Profil</h1>
        <p className="mt-1 text-sm text-slate-600">Shaxsiy ma’lumotlaringizni boshqaring.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">Email (o‘zgartirilmaydi)</p>
            <p className="break-all text-base font-semibold text-slate-900">{user.email}</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {user.role === 'admin' ? 'Admin' : 'Foydalanuvchi'}
          </span>
        </div>

        {formError && <ErrorMessage message={formError} className="mt-4" />}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Ism" autoComplete="given-name" placeholder="Aziz" {...fieldProps('first_name')} />
            <Input label="Familiya" autoComplete="family-name" placeholder="Karimov" {...fieldProps('last_name')} />
          </div>
          <Input
            label="Telefon raqami"
            type="tel"
            autoComplete="tel"
            placeholder="+998901234567"
            hint="Format: +998XXXXXXXXX (ixtiyoriy)"
            {...fieldProps('phone_number')}
          />
          <div className="pt-2">
            <Button type="submit" isLoading={isSubmitting}>
              Saqlash
            </Button>
          </div>
        </form>
      </div>

      <TelegramLinkCard />
    </section>
  )
}
