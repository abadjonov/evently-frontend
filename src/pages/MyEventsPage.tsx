import axios from 'axios'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { parseApiError, type ApiError } from '../api/errors'
import * as registrationsApi from '../api/registrations'
import { Pagination } from '../components/Pagination'
import { RegistrationCard } from '../components/RegistrationCard'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Spinner } from '../components/ui/Spinner'
import { useToast } from '../hooks/useToast'
import type { MyRegistration, Paginated, RegistrationStatus } from '../types/api'

const FILTER_OPTIONS: ReadonlyArray<{ value: RegistrationStatus | ''; label: string }> = [
  { value: '', label: 'Barchasi' },
  { value: 'active', label: 'Faol' },
  { value: 'cancelled', label: 'Bekor qilingan' },
]

export function MyEventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const toast = useToast()

  const rawStatus = searchParams.get('status')
  const status: RegistrationStatus | undefined =
    rawStatus === 'active' || rawStatus === 'cancelled' ? rawStatus : undefined
  const rawPage = Number(searchParams.get('page'))
  const page = Number.isInteger(rawPage) && rawPage > 1 ? rawPage : 1

  const [data, setData] = useState<Paginated<MyRegistration> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [unregisteringId, setUnregisteringId] = useState<number | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    async function loadRegistrations() {
      setIsLoading(true)
      setError(null)
      try {
        const result = await registrationsApi.getMyRegistrations({ page, status }, controller.signal)
        if (active) setData(result)
      } catch (err) {
        if (!active || axios.isCancel(err)) return
        setError(parseApiError(err))
      } finally {
        if (active) setIsLoading(false)
      }
    }
    void loadRegistrations()
    return () => { active = false; controller.abort() }
  }, [page, status, reloadKey])

  function handleStatusChange(nextStatus: RegistrationStatus | '') {
    const next = new URLSearchParams()
    if (nextStatus) next.set('status', nextStatus)
    setSearchParams(next)
  }

  function handlePageChange(nextPage: number) {
    const next = new URLSearchParams(searchParams)
    if (nextPage <= 1) next.delete('page')
    else next.set('page', String(nextPage))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleUnregister(eventId: number) {
    setUnregisteringId(eventId)
    try {
      await registrationsApi.unregisterFromEvent(eventId)
      toast.success('Tadbirdan ro‘yxatdan chiqdingiz.')
      setReloadKey((k) => k + 1)
    } catch (err) {
      const parsed = parseApiError(err)
      toast.error(parsed.message)
      if (parsed.kind === 'business') setReloadKey((k) => k + 1)
    } finally {
      setUnregisteringId(null)
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Mening tadbirlarim</h1>
        <p className="mt-1 text-sm text-slate-600">Ro‘yxatdan o‘tgan va bekor qilingan tadbirlaringiz.</p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Holat bo‘yicha filtr">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option.label}
            type="button"
            onClick={() => handleStatusChange(option.value)}
            className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              (status ?? '') === option.value
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Spinner centered label="Tadbirlaringiz yuklanmoqda..." />
      ) : error?.kind === 'not_found' && page > 1 ? (
        <EmptyState
          title="Bu sahifa topilmadi"
          description="Tanlangan sahifa raqami mavjud emas."
          action={<Button variant="secondary" onClick={() => handlePageChange(1)}>1-sahifaga qaytish</Button>}
        />
      ) : error ? (
        <ErrorMessage message={error.message} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : !data || data.results.length === 0 ? (
        <EmptyState
          title="Yozilgan tadbirlar topilmadi"
          description={status ? 'Tanlangan holat bo‘yicha tadbirlar yo‘q.' : 'Hali birorta tadbirga yozilmagansiz.'}
          action={
            <Link to="/" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
              Tadbirlarni ko‘rish
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {data.results.map((registration) => (
              <RegistrationCard
                key={registration.id}
                registration={registration}
                isUnregistering={unregisteringId === registration.event.id}
                onUnregister={(id) => void handleUnregister(id)}
              />
            ))}
          </div>
          <Pagination count={data.count} page={page} next={data.next} previous={data.previous} onPageChange={handlePageChange} />
        </>
      )}
    </section>
  )
}
