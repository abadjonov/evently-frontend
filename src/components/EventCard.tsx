import { Link } from 'react-router-dom'
import type { EventList, EventType } from '../types/api'
import { formatDateTime } from '../utils/date'
import { formatSeatsLabel, getEventTypeLabel } from '../utils/eventLabels'

const TYPE_BADGE_CLASSES: Record<EventType, string> = {
  seminar: 'bg-blue-50 text-blue-700',
  masterclass: 'bg-purple-50 text-purple-700',
  training: 'bg-teal-50 text-teal-700',
}

interface EventCardProps {
  event: EventList
}

export function EventCard({ event }: EventCardProps) {
  const isFull = event.capacity !== null && event.available_seats !== null && event.available_seats <= 0

  return (
    <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TYPE_BADGE_CLASSES[event.event_type]}`}>
            {getEventTypeLabel(event.event_type)}
          </span>
          {event.status === 'closed' && (
            <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
              Yopilgan
            </span>
          )}
          {event.is_finished && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              Tugagan
            </span>
          )}
          {event.is_registered && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              Yozilgansiz
            </span>
          )}
        </div>

        <h2 className="mt-3 line-clamp-2 break-words text-lg font-semibold text-slate-900">
          <Link to={`/events/${event.id}`} className="hover:text-blue-600">
            {event.title}
          </Link>
        </h2>

        <dl className="mt-3 space-y-1.5 text-sm text-slate-600">
          <div className="flex items-start gap-2">
            <dt className="shrink-0 font-medium text-slate-500">Sana:</dt>
            <dd>{formatDateTime(event.start_at)}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="shrink-0 font-medium text-slate-500">Manzil:</dt>
            <dd className="line-clamp-1">{event.location}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className={`text-sm font-medium ${isFull ? 'text-red-600' : 'text-slate-700'}`}>
          {formatSeatsLabel(event.capacity, event.available_seats)}
        </span>
        <Link
          to={`/events/${event.id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
        >
          Batafsil →
        </Link>
      </div>
    </article>
  )
}
