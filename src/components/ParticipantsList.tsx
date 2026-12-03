import type { Participant } from '../types/api'
import { formatDateTime } from '../utils/date'

interface ParticipantsListProps {
  participants: Participant[]
}

export function ParticipantsList({ participants }: ParticipantsListProps) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">F.I.Sh.</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Telefon</th>
              <th className="px-4 py-3">Yozilgan vaqt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {participants.map((p) => (
              <tr key={p.registration_id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-medium text-slate-900">{p.full_name || '—'}</td>
                <td className="px-4 py-3 text-slate-600">{p.email}</td>
                <td className="px-4 py-3 text-slate-600">{p.phone_number || '—'}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {formatDateTime(p.registered_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {participants.map((p) => (
          <article
            key={p.registration_id}
            className="space-y-1 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-xs"
          >
            <p className="break-words font-semibold text-slate-900">{p.full_name || '—'}</p>
            <p className="break-all text-slate-600">{p.email}</p>
            {p.phone_number && <p className="text-slate-600">{p.phone_number}</p>}
            <p className="text-xs text-slate-500">Yozilgan: {formatDateTime(p.registered_at)}</p>
          </article>
        ))}
      </div>
    </>
  )
}
