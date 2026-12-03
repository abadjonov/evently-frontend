import { Link } from 'react-router-dom'
import type { EventList } from '../types/api'
import { formatDateTime } from '../utils/date'
import { getEventStatusLabel, getEventTypeLabel } from '../utils/eventLabels'
import { Button } from './ui/Button'

interface AdminEventsTableProps {
  events: EventList[]
  onRequestClose: (event: EventList) => void
  onRequestDelete: (event: EventList) => void
}

const LINK_BTN =
  'rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50'

function seatsSummary(event: EventList): string {
  return event.capacity === null
    ? `${event.registered_count} (cheklanmagan)`
    : `${event.registered_count} / ${event.capacity}`
}

function RowActions({
  event,
  onRequestClose,
  onRequestDelete,
}: {
  event: EventList
  onRequestClose: (event: EventList) => void
  onRequestDelete: (event: EventList) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Link to={`/admin/events/${event.id}/participants`} className={LINK_BTN}>
        Qatnashuvchilar
      </Link>
      <Link to={`/admin/events/${event.id}/edit`} className={LINK_BTN}>
        Tahrirlash
      </Link>
      {event.status === 'open' && (
        <Button variant="secondary" size="sm" className="!px-2.5 !py-1.5 !text-xs" onClick={() => onRequestClose(event)}>
          Yopish
        </Button>
      )}
      <Button variant="danger" size="sm" className="!px-2.5 !py-1.5 !text-xs" onClick={() => onRequestDelete(event)}>
        O‘chirish
      </Button>
    </div>
  )
}

export function AdminEventsTable({ events, onRequestClose, onRequestDelete }: AdminEventsTableProps) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Tadbir</th>
              <th className="px-4 py-3">Sana</th>
              <th className="px-4 py-3">Holati</th>
              <th className="px-4 py-3">Qatnashuvchilar</th>
              <th className="px-4 py-3">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {events.map((event) => (
              <tr key={event.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <Link to={`/events/${event.id}`} className="font-medium text-slate-900 hover:text-blue-600">
                    {event.title}
                  </Link>
                  <p className="text-xs text-slate-500">{getEventTypeLabel(event.event_type)}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateTime(event.start_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        event.status === 'open' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {getEventStatusLabel(event.status)}
                    </span>
                    {event.is_finished && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        Tugagan
                      </span>
                    )}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-700">{seatsSummary(event)}</td>
                <td className="px-4 py-3">
                  <RowActions event={event} onRequestClose={onRequestClose} onRequestDelete={onRequestDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {events.map((event) => (
          <article key={event.id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                {getEventTypeLabel(event.event_type)}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  event.status === 'open' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                }`}
              >
                {getEventStatusLabel(event.status)}
              </span>
              {event.is_finished && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  Tugagan
                </span>
              )}
            </div>
            <h2 className="font-semibold text-slate-900">
              <Link to={`/events/${event.id}`} className="hover:text-blue-600">
                {event.title}
              </Link>
            </h2>
            <p className="text-xs text-slate-600">
              {formatDateTime(event.start_at)} · Joylar: {seatsSummary(event)}
            </p>
            <RowActions event={event} onRequestClose={onRequestClose} onRequestDelete={onRequestDelete} />
          </article>
        ))}
      </div>
    </>
  )
}
