import axios from 'axios'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { parseApiError } from '../api/errors'
import * as eventsApi from '../api/events'
import { Pagination } from '../components/Pagination'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Spinner } from '../components/ui/Spinner'
import type { Paginated, Participant } from '../types/api'
import { formatDateTime } from '../utils/date'

export function AdminParticipantsPage() {
  const { id } = useParams<{ id: string }>()
  const isValidId = Boolean(id && /^\d+$/.test(id))
  const [searchParams, setSearchParams] = useSearchParams()
  const rawPage = Number(searchParams.get('page'))
  const page = Number.isInteger(rawPage) && rawPage > 1 ? rawPage : 1

  const [eventTitle, setEventTitle] = useState<string | null>(null)
  const [data, setData] = useState<Paginated<Participant> | null>(null)
  const [isLoading, setIsLoading] = useState(isValidId)
  const [errorKind, setErrorKind] = useState<'not_found' | 'page_not_found' | 'forbidden' | 'other' | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!id || !isValidId) return
    const controller = new AbortController()
    let active = true

    async function load() {
      setIsLoading(true)
      setErrorKind(null)
      setErrorMessage(null)
      try {
        const [participantsResult, eventResult] = await Promise.allSettled([
          eventsApi.getParticipants(id!, page, controller.signal),
          eventsApi.getEvent(id!, controller.signal),
        ])
        if (!active) return
        if (eventResult.status === 'fulfilled') setEventTitle(eventResult.value.title)
        if (participantsResult.status === 'rejected') {
          if (axios.isCancel(participantsResult.reason)) return
          const parsed = parseApiError(participantsResult.reason)
          if (parsed.kind === 'not_found') {
            setErrorKind(eventResult.status === 'fulfilled' && page > 1 ? 'page_not_found' : 'not_found')
          } else if (parsed.kind === 'forbidden') setErrorKind('forbidden')
          else { setErrorKind('other'); setErrorMessage(parsed.message) }
          return
        }
        setData(participantsResult.value)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void load()
    return () => { active = false; controller.abort() }
  }, [id, isValidId, page, reloadKey])

  function handlePageChange(nextPage: number) {
    const next = new URLSearchParams(searchParams)
    if (nextPage <= 1) next.delete('page')
    else next.set('page', String(nextPage))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (!isValidId || errorKind === 'not_found') {
    return (
      <EmptyState
        title="Tadbir topilmadi"
        description="Qatnashuvchilarini ko‘rish uchun tadbir mavjud emas yoki o‘chirilgan."
        action={<Link to="/admin/events" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Admin panelga qaytish</Link>}
      />
    )
  }

  if (errorKind === 'forbidden') {
    return (
      <EmptyState
        title="Ruxsat yo‘q (403)"
        description="Faqat adminlar tadbir qatnashuvchilari ro‘yxatini ko‘ra oladi."
        action={<Link to="/" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Bosh sahifaga qaytish</Link>}
      />
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/admin/events" className="text-sm font-medium text-blue-600 hover:underline">← Admin panelga qaytish</Link>
        {id && <Link to={`/events/${id}`} className="text-sm font-medium text-slate-600 hover:text-blue-600">Tadbir tafsiloti →</Link>}
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Qatnashuvchilar</h1>
        {eventTitle && <p className="mt-1 text-sm text-slate-600">{eventTitle}</p>}
      </div>

      {isLoading ? (
        <Spinner centered label="Qatnashuvchilar yuklanmoqda..." />
      ) : errorKind === 'page_not_found' ? (
        <EmptyState
          title="Bu sahifa topilmadi"
          description="Tanlangan sahifa raqami mavjud emas."
          action={<Button variant="secondary" onClick={() => handlePageChange(1)}>1-sahifaga qaytish</Button>}
        />
      ) : errorKind === 'other' ? (
        <ErrorMessage message={errorMessage ?? 'Ro‘yxatni yuklab bo‘lmadi.'} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : !data || data.results.length === 0 ? (
        <EmptyState title="Hozircha qatnashuvchilar yo‘q" description="Bu tadbirga hali hech kim faol ro‘yxatdan o‘tmagan." />
      ) : (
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
                {data.results.map((p) => (
                  <tr key={p.registration_id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">{p.full_name || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{p.email}</td>
                    <td className="px-4 py-3 text-slate-600">{p.phone_number || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateTime(p.registered_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {data.results.map((p) => (
              <article key={p.registration_id} className="space-y-1 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-xs">
                <p className="break-words font-semibold text-slate-900">{p.full_name || '—'}</p>
                <p className="break-all text-slate-600">{p.email}</p>
                {p.phone_number && <p className="text-slate-600">{p.phone_number}</p>}
                <p className="text-xs text-slate-500">Yozilgan: {formatDateTime(p.registered_at)}</p>
              </article>
            ))}
          </div>

          <Pagination count={data.count} page={page} next={data.next} previous={data.previous} onPageChange={handlePageChange} />
        </>
      )}
    </section>
  )
}
