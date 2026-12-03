import axios from 'axios'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { parseApiError, type ApiError } from '../api/errors'
import * as eventsApi from '../api/events'
import { AdminEventsTable } from '../components/AdminEventsTable'
import { EventFilters } from '../components/EventFilters'
import { Pagination } from '../components/Pagination'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Spinner } from '../components/ui/Spinner'
import { useToast } from '../hooks/useToast'
import type { EventList, EventListParams, Paginated } from '../types/api'
import { parseEventQuery, updateEventQuery } from '../utils/eventQuery'

type PendingAction = { type: 'close' | 'delete'; event: EventList }

export function AdminEventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()

  const params = useMemo(() => parseEventQuery(searchParams), [searchParams])
  const page = params.page ?? 1

  const [data, setData] = useState<Paginated<EventList> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [isMutating, setIsMutating] = useState(false)

  useEffect(() => {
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
    return () => { active = false; controller.abort() }
  }, [params, reloadKey])

  const handleFilterChange = useCallback(
    (patch: Partial<EventListParams>) => setSearchParams((prev) => updateEventQuery(prev, patch)),
    [setSearchParams],
  )
  const handleReset = useCallback(() => setSearchParams(new URLSearchParams()), [setSearchParams])
  const handlePageChange = (nextPage: number) => {
    setSearchParams((prev) => updateEventQuery(prev, { page: nextPage }, false))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleConfirmAction() {
    if (!pendingAction) return
    setIsMutating(true)
    try {
      if (pendingAction.type === 'close') {
        await eventsApi.closeEvent(pendingAction.event.id)
        toast.success('Tadbir yopildi.')
      } else {
        await eventsApi.deleteEvent(pendingAction.event.id)
        toast.success('Tadbir o‘chirildi.')
        // Sahifadagi yagona tadbir o'chirilsa oldingi sahifaga qaytamiz, bo'sh sahifa qolmasin
        if (data && data.results.length === 1 && page > 1) {
          setPendingAction(null)
          handlePageChange(page - 1)
          return
        }
      }
      setPendingAction(null)
      setReloadKey((k) => k + 1)
    } catch (err) {
      const parsed = parseApiError(err)
      toast.error(parsed.message)
      setPendingAction(null)
      if (parsed.kind === 'forbidden') navigate('/403', { replace: true })
      else if (parsed.kind === 'not_found') setReloadKey((k) => k + 1)
    } finally {
      setIsMutating(false)
    }
  }

  const isClose = pendingAction?.type === 'close'
  const actionTitle = pendingAction?.event.title ?? ''

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Tadbirlarni boshqarish</h1>
          <p className="mt-1 text-sm text-slate-600">Tadbir yaratish, tahrirlash, yopish va qatnashuvchilarni ko‘rish.</p>
        </div>
        <Link to="/admin/events/new" className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          + Yangi tadbir
        </Link>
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
        <EmptyState
          title="Tadbirlar topilmadi"
          description="Yangi tadbir yarating yoki filtrlarni tozalang."
          action={<Link to="/admin/events/new" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">+ Yangi tadbir</Link>}
        />
      ) : (
        <>
          <AdminEventsTable
            events={data.results}
            onRequestClose={(event) => setPendingAction({ type: 'close', event })}
            onRequestDelete={(event) => setPendingAction({ type: 'delete', event })}
          />
          <Pagination count={data.count} page={page} next={data.next} previous={data.previous} onPageChange={handlePageChange} />
        </>
      )}

      <ConfirmDialog
        isOpen={pendingAction !== null}
        title={isClose ? 'Tadbirni yopish' : 'Tadbirni o‘chirish'}
        description={
          isClose
            ? `«${actionTitle}» tadbirini yopmoqchimisiz? Yopilgan tadbirga yangi qatnashuvchilar yozila olmaydi.`
            : `«${actionTitle}» tadbirini butunlay o‘chirmoqchimisiz? Bu amalni ortga qaytarib bo‘lmaydi.`
        }
        confirmLabel={isClose ? 'Yopish' : 'O‘chirish'}
        variant={isClose ? 'primary' : 'danger'}
        isLoading={isMutating}
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => setPendingAction(null)}
      />
    </section>
  )
}
