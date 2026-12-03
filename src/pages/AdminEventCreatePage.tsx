import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { parseApiError } from '../api/errors'
import * as eventsApi from '../api/events'
import { EventForm } from '../components/EventForm'
import { useToast } from '../hooks/useToast'
import type { FieldErrors } from '../utils/authValidation'
import { buildEventPayload, type EventFormValues } from '../utils/eventValidation'

export function AdminEventCreatePage() {
  const navigate = useNavigate()
  const toast = useToast()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  async function handleSubmit(values: EventFormValues) {
    setFieldErrors({})
    setFormError(null)
    setIsSubmitting(true)
    try {
      const created = await eventsApi.createEvent(buildEventPayload(values))
      toast.success('Yangi tadbir muvaffaqiyatli yaratildi!')
      navigate(`/events/${created.id}`, { replace: true })
    } catch (err) {
      const parsed = parseApiError(err)
      if (parsed.kind === 'validation') {
        setFieldErrors(parsed.fieldErrors)
        if (parsed.generalError || Object.keys(parsed.fieldErrors).length === 0) {
          setFormError(parsed.generalError ?? parsed.message)
        }
      } else if (parsed.kind === 'forbidden') {
        toast.error(parsed.message)
        navigate('/403', { replace: true })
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
      <Link to="/admin/events" className="inline-flex items-center text-sm font-medium text-blue-600 hover:underline">
        ← Admin panelga qaytish
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Yangi tadbir yaratish</h1>
        <p className="mt-1 text-sm text-slate-600">Tadbir ma’lumotlarini kiriting. Boshlanish vaqti kelajakda bo‘lishi kerak.</p>

        <div className="mt-6">
          <EventForm
            mode="create"
            submitLabel="Tadbir yaratish"
            isSubmitting={isSubmitting}
            fieldErrors={fieldErrors}
            formError={formError}
            onClearFieldError={(field) => setFieldErrors((prev) => ({ ...prev, [field]: [] }))}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </section>
  )
}
