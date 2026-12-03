import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { parseApiError } from '../api/errors'
import * as eventsApi from '../api/events'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import type { EventDetail } from '../types/api'
import { Button } from './ui/Button'
import { ConfirmDialog } from './ui/ConfirmDialog'

interface EventAdminActionsProps {
  event: EventDetail
  onChanged: () => Promise<void> | void
}

export function EventAdminActions({ event, onChanged }: EventAdminActionsProps) {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [pending, setPending] = useState<'close' | 'delete' | null>(null)
  const [isMutating, setIsMutating] = useState(false)

  // Tugmalarni yashirish faqat qulaylik uchun; haqiqiy himoya backend'da (403)
  if (!isAdmin) return null

  async function handleConfirm() {
    if (!pending) return
    setIsMutating(true)
    try {
      if (pending === 'close') {
        await eventsApi.closeEvent(event.id)
        toast.success('Tadbir yopildi.')
        setPending(null)
        await onChanged()
      } else {
        await eventsApi.deleteEvent(event.id)
        toast.success('Tadbir o‘chirildi.')
        navigate('/admin/events', { replace: true })
      }
    } catch (err) {
      const parsed = parseApiError(err)
      toast.error(parsed.message)
      setPending(null)
      if (parsed.kind === 'forbidden') navigate('/403', { replace: true })
      else if (parsed.kind === 'not_found') navigate('/admin/events', { replace: true })
    } finally {
      setIsMutating(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Admin amallari
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          to={`/admin/events/${event.id}/participants`}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Qatnashuvchilar ({event.registered_count})
        </Link>
        <Link
          to={`/admin/events/${event.id}/edit`}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Tahrirlash
        </Link>
        {event.status === 'open' && (
          <Button variant="secondary" size="sm" onClick={() => setPending('close')}>
            Tadbirni yopish
          </Button>
        )}
        <Button variant="danger" size="sm" onClick={() => setPending('delete')}>
          O‘chirish
        </Button>
      </div>

      <ConfirmDialog
        isOpen={pending !== null}
        title={pending === 'close' ? 'Tadbirni yopish' : 'Tadbirni o‘chirish'}
        description={
          pending === 'close'
            ? `«${event.title}» tadbirini yopmoqchimisiz? Yopilgan tadbirga yangi qatnashuvchilar yozila olmaydi.`
            : `«${event.title}» tadbirini butunlay o‘chirmoqchimisiz? Bu amalni ortga qaytarib bo‘lmaydi.`
        }
        confirmLabel={pending === 'close' ? 'Yopish' : 'O‘chirish'}
        variant={pending === 'close' ? 'primary' : 'danger'}
        isLoading={isMutating}
        onConfirm={() => void handleConfirm()}
        onCancel={() => setPending(null)}
      />
    </div>
  )
}
