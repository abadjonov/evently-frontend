import axios from 'axios'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { parseApiError } from '../api/errors'
import * as eventsApi from '../api/events'
import { EventForm } from '../components/EventForm'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Spinner } from '../components/ui/Spinner'
import { useToast } from '../hooks/useToast'
import type { EventDetail } from '../types/api'
import type { FieldErrors } from '../utils/authValidation'
import {
  diffEventPayload,
  eventDetailToFormValues,
  type EventFormValues,
} from '../utils/eventValidation'

export function AdminEventEditPage() {
  const { id } = useParams<{ id: string }>()
  const isValidId = Boolean(id && /^\d+$/.test(id))
  const navigate = useNavigate()
  const toast = useToast()

  const [event, setEvent] = useState<EventDetail | null>(null)
  const [isLoading, setIsLoading] = useState(isValidId)
  const [isNotFound, setIsNotFound] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (!id || !isValidId) return
    const controller = new AbortController()
    let active = true

    async function loadEvent() {
      setIsLoading(true)
      setLoadError(null)
      setIsNotFound(false)
      try {
        const result = await eventsApi.getEvent(id!, controller.signal)
        if (active) setEvent(result)
      } catch (err) {
        if (!active || axios.isCancel(err)) return
        const parsed = parseApiError(err)
        if (parsed.kind === 'not_found') setIsNotFound(true)
        else setLoadError(parsed.message)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadEvent()
    return () => {
      active = false
      controller.abort()
    }
  }, [id, isValidId, reloadKey])

  async function handleSubmit(values: EventFormValues) {
    if (!event) return
    const patch = diffEventPayload(event, values)
    if (Object.keys(patch).length === 0) {
      toast.showToast('Hech qanday o‘zgarish kiritilmadi.', 'info')
      return
    }

    setFieldErrors({})
    setFormError(null)
    setIsSubmitting(true)
    try {
      const updated = await eventsApi.updateEvent(event.id, patch)
      toast.success('Tadbir ma’lumotlari yangilandi.')
      navigate(`/events/${updated.id}`, { replace: true })
    } catch (err) {
      const parsed = parseApiError(err)
      if (parsed.kind === 'business' && parsed.code === 'capacity_too_low') {
        // BR-9: joylar soni faol qatnashuvchilardan kam bo'lsa, xatoni to'g'ridan-to'g'ri capacity maydoniga chiqaramiz
        setFieldErrors({ capacity: [parsed.message] })
        toast.error(parsed.message)
      } else if (parsed.kind === 'validation') {
        setFieldErrors(parsed.fieldErrors)
        if (parsed.generalError || Object.keys(parsed.fieldErrors).length === 0) setFormError(parsed.generalError ?? parsed.message)
      } else if (parsed.kind === 'forbidden') {
        toast.error(parsed.message)
        navigate('/403', { replace: true })
      } else if (parsed.kind === 'not_found') {
        setIsNotFound(true)
        toast.error(parsed.message)
      } else {
        setFormError(parsed.message)
        toast.error(parsed.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isValidId || isNotFound) {
    return (
      <EmptyState
        title="Tadbir topilmadi"
        description="Tahrirlash uchun tadbir mavjud emas yoki o‘chirilgan."
        action={
          <Link to="/admin/events" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Admin panelga qaytish
          </Link>
        }
      />
    )
  }

  if (isLoading) return <Spinner centered label="Tadbir ma’lumotlari yuklanmoqda..." />
  if (loadError || !event) {
    return <ErrorMessage message={loadError ?? 'Tadbirni yuklab bo‘lmadi.'} onRetry={() => setReloadKey((k) => k + 1)} />
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <Link to="/admin/events" className="inline-flex items-center text-sm font-medium text-blue-600 hover:underline">
        ← Admin panelga qaytish
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Tadbirni tahrirlash</h1>
        <p className="mt-1 text-sm text-slate-600">Faqat o‘zgartirilgan maydonlar serverga yuboriladi.</p>

        <div className="mt-6">
          <EventForm
            key={event.id}
            mode="edit"
            initialValues={eventDetailToFormValues(event)}
            registeredCount={event.registered_count}
            submitLabel="O‘zgarishlarni saqlash"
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
