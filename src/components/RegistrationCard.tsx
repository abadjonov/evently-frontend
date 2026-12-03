import { Link } from 'react-router-dom'
import type { MyRegistration } from '../types/api'
import { formatDateTime, isEventStarted } from '../utils/date'
import { getRegistrationStatusLabel } from '../utils/eventLabels'
import { Button } from './ui/Button'

interface RegistrationCardProps {
  registration: MyRegistration
  isUnregistering: boolean
  onUnregister: (eventId: number) => void
}

export function RegistrationCard({
  registration,
  isUnregistering,
  onUnregister,
}: RegistrationCardProps) {
  const { event, status, created_at, cancelled_at } = registration
  const started = isEventStarted(event.start_at)
  const canUnregister = status === 'active' && !started

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              status === 'active'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {getRegistrationStatusLabel(status)}
          </span>
          {status === 'active' && started && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
              Tadbir boshlangan
            </span>
          )}
        </div>

        <h2 className="break-words text-lg font-semibold text-slate-900">
          <Link to={`/events/${event.id}`} className="hover:text-blue-600">
            {event.title}
          </Link>
        </h2>

        <div className="space-y-1 text-sm text-slate-600">
          <p>
            <span className="font-medium text-slate-500">Sana:</span> {formatDateTime(event.start_at)}
          </p>
          <p className="break-words">
            <span className="font-medium text-slate-500">Manzil:</span> {event.location}
          </p>
          <p className="text-xs text-slate-500">
            Yozilgan vaqt: {formatDateTime(created_at)}
            {cancelled_at && ` · Bekor qilingan: ${formatDateTime(cancelled_at)}`}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
        <Link
          to={`/events/${event.id}`}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Tadbirni ko‘rish
        </Link>
        {canUnregister && (
          <Button
            variant="danger"
            size="sm"
            isLoading={isUnregistering}
            onClick={() => onUnregister(event.id)}
          >
            Ro‘yxatdan chiqish
          </Button>
        )}
      </div>
    </article>
  )
}
