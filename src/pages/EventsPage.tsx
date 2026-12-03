import axios from 'axios'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { parseApiError, type ApiError } from '../api/errors'
import * as eventsApi from '../api/events'
import { EventCard } from '../components/EventCard'
import { EventFilters } from '../components/EventFilters'
import { Pagination } from '../components/Pagination'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Spinner } from '../components/ui/Spinner'
import type { EventList, EventListParams, Paginated } from '../types/api'
import { hasActiveEventFilters, parseEventQuery, updateEventQuery } from '../utils/eventQuery'

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = useMemo(() => parseEventQuery(searchParams), [searchParams])
  const page = params.page ?? 1

  const [data, setData] = useState<Paginated<EventList> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    // Filter tez o'zgarganda oldingi so'rovni bekor qilamiz, eski javob yangisini bosib ketmasin
    const controller = new AbortController()
    let active = true

    async function loadEvents() {
      setIsLoading(true)
      setError(null)
      try {
        const result = await eventsApi.getEvents(params, controller.signal)
        if (active) setData(result)
      } catch (err) {
        if (!active || axios.isCancel(err)) return
        setError(parseApiError(err))
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadEvents()
    return () => {
      active = false
      controller.abort()
    }
  }, [params, reloadKey])

  const handleFilterChange = useCallback(
    (patch: Partial<EventListParams>) => {
      setSearchParams((prev) => updateEventQuery(prev, patch))
    },
    [setSearchParams],
  )

  const handleReset = useCallback(() => {
    setSearchParams(new URLSearchParams())
  }, [setSearchParams])

  function handlePageChange(nextPage: number) {
    setSearchParams((prev) => updateEventQuery(prev, { page: nextPage }, false))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Tadbirlar</h1>
        <p className="mt-1 text-sm text-slate-600">
          Seminarlar, master-klasslar va treninglarni toping hamda ro‘yxatdan o‘ting.
        </p>
      </div>

      <EventFilters params={params} onChange={handleFilterChange} onReset={handleReset} />

      {isLoading ? (
        <Spinner centered label="Tadbirlar yuklanmoqda..." />
      ) : error?.kind === 'not_found' && page > 1 ? (
        <EmptyState
          title="Bu sahifa topilmadi"
          description="Tanlangan sahifa raqami mavjud emas."
          action={<Button variant="secondary" onClick={() => handlePageChange(1)}>1-sahifaga qaytish</Button>}
        />
      ) : error ? (
        <ErrorMessage message={error.message} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : !data || data.results.length === 0 ? (
        hasActiveEventFilters(params) ? (
          <EmptyState
            title="Filtr bo‘yicha tadbir topilmadi"
            description="Qidiruv so‘zini yoki filtrlarni o‘zgartirib ko‘ring."
            action={
              <Button variant="secondary" onClick={handleReset}>
                Filtrlarni tozalash
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="Hozircha tadbirlar yo‘q"
            description="Yangi tadbirlar qo‘shilganda shu yerda ko‘rinadi."
          />
        )
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.results.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          <Pagination
            count={data.count}
            page={page}
            next={data.next}
            previous={data.previous}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  )
}
