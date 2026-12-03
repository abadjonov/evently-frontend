import axios from 'axios'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { parseApiError } from '../api/errors'
import * as eventsApi from '../api/events'
import { EventAdminActions } from '../components/EventAdminActions'
import { EventRegistrationAction } from '../components/EventRegistrationAction'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Spinner } from '../components/ui/Spinner'
import type { EventDetail } from '../types/api'
import { formatEventRange } from '../utils/date'
import { formatSeatsLabel, getEventStatusLabel, getEventTypeLabel } from '../utils/eventLabels'

const BADGE = 'rounded-full px-3 py-0.5 text-xs font-medium'

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>()
  const isValidId = Boolean(id && /^\d+$/.test(id))

  const [event, setEvent] = useState<EventDetail | null>(null)
  const [isLoading, setIsLoading] = useState(isValidId)
  const [isNotFound, setIsNotFound] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!id || !isValidId) return
    const controller = new AbortController()
    let active = true

    async function loadEvent() {
      setIsLoading(true)
      setError(null)
      setIsNotFound(false)
      try {
        const result = await eventsApi.getEvent(id!, controller.signal)
        if (active) setEvent(result)
      } catch (err) {
        if (!active || axios.isCancel(err)) return
        const parsed = parseApiError(err)
        if (parsed.kind === 'not_found') setIsNotFound(true)
        else setError(parsed.message)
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

  // Yozilish/chiqishdan keyin sahifani spinner'ga tushirmasdan serverdagi yangi holatni olamiz
  const refreshEvent = useCallback(async () => {
    if (!id || !isValidId) return
    try {
      setEvent(await eventsApi.getEvent(id))
    } catch (err) {
      const parsed = parseApiError(err)
      if (parsed.kind === 'not_found') setIsNotFound(true)
      else setError(parsed.message)
    }
  }, [id, isValidId])

  if (!isValidId || isNotFound) {
    return (
      <EmptyState
        title="Tadbir topilmadi"
        description="Bu tadbir mavjud emas yoki o‘chirilgan bo‘lishi mumkin."
        action={
          <Link to="/" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Tadbirlar ro‘yxatiga qaytish
          </Link>
        }
      />
    )
  }

  if (isLoading) return <Spinner centered label="Tadbir ma’lumotlari yuklanmoqda..." />
  if (error || !event) {
    return <ErrorMessage message={error ?? 'Tadbirni yuklab bo‘lmadi.'} onRetry={() => setReloadKey((k) => k + 1)} />
  }

  const fillPercent =
    event.capacity && event.capacity > 0
      ? Math.min(100, Math.round((event.registered_count / event.capacity) * 100))
      : 0

  return (
    <section className="space-y-6">
      <Link to="/" className="inline-flex items-center text-sm font-medium text-blue-600 hover:underline">
        ← Barcha tadbirlar
      </Link>

      <EventAdminActions event={event} onChanged={refreshEvent} />

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${BADGE} bg-blue-50 text-blue-700`}>{getEventTypeLabel(event.event_type)}</span>
          <span className={`${BADGE} ${event.status === 'open' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {getEventStatusLabel(event.status)}
          </span>
          {event.is_finished && <span className={`${BADGE} bg-slate-100 text-slate-600`}>Tugagan</span>}
          {event.is_registered && <span className={`${BADGE} bg-emerald-100 text-emerald-800`}>Siz yozilgansiz</span>}
        </div>

        <h1 className="mt-4 break-words text-2xl font-bold text-slate-900 sm:text-3xl">{event.title}</h1>

        <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Sana va vaqt</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">{formatEventRange(event.start_at, event.end_at)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Manzil</dt>
            <dd className="mt-1 break-words text-sm font-medium text-slate-900">{event.location}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Joylar</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {formatSeatsLabel(event.capacity, event.available_seats)}
            </dd>
            <p className="mt-0.5 text-xs text-slate-500">
              {event.capacity === null
                ? `${event.registered_count} kishi yozilgan`
                : `${event.registered_count} / ${event.capacity} kishi yozilgan`}
            </p>
            {event.capacity !== null && event.capacity > 0 && (
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${fillPercent}%` }} />
              </div>
            )}
          </div>
        </dl>

        <EventRegistrationAction event={event} onUpdated={refreshEvent} />

        <div className="mt-6 border-t border-slate-100 pt-6">
          <h2 className="text-base font-semibold text-slate-900">Tadbir haqida</h2>
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">{event.description}</p>
        </div>
      </article>
    </section>
  )
}
