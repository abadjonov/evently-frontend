import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { parseApiError } from '../api/errors'
import * as registrationsApi from '../api/registrations'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import type { EventDetail } from '../types/api'
import { getRegistrationAction } from '../utils/registrationState'
import { Button } from './ui/Button'
import { ErrorMessage } from './ui/ErrorMessage'

interface EventRegistrationActionProps {
  event: EventDetail
  onUpdated: () => Promise<void> | void
}

export function EventRegistrationAction({ event, onUpdated }: EventRegistrationActionProps) {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const state = getRegistrationAction(event, isAuthenticated)

  async function runAction(type: 'register' | 'unregister') {
    setActionError(null)
    setIsSubmitting(true)
    try {
      if (type === 'register') {
        await registrationsApi.registerToEvent(event.id)
        toast.success('Tadbirga muvaffaqiyatli yozildingiz!')
      } else {
        await registrationsApi.unregisterFromEvent(event.id)
        toast.success('Tadbirdan ro‘yxatdan chiqdingiz.')
      }
      await onUpdated()
    } catch (err) {
      const parsed = parseApiError(err)
      setActionError(parsed.message)
      toast.error(parsed.message)
      // Biznes xato yoki tadbir o'chirilgan (404) bo'lsa serverdagi eng yangi holatni olamiz
      if (parsed.kind === 'business' || parsed.kind === 'not_found') {
        await onUpdated()
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mt-6 space-y-3 border-t border-slate-100 pt-6">
      {actionError && <ErrorMessage message={actionError} />}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {state.action === 'register' && (
            <Button className="w-full sm:w-auto" isLoading={isSubmitting} disabled={authLoading} onClick={() => void runAction('register')}>
              {state.label}
            </Button>
          )}

          {state.action === 'unregister' && (
            <Button
              variant="danger"
              className="w-full sm:w-auto"
              isLoading={isSubmitting}
              disabled={authLoading}
              onClick={() => void runAction('unregister')}
            >
              {state.label}
            </Button>
          )}

          {state.action === 'login' && (
            <Button
              className="w-full sm:w-auto"
              disabled={authLoading}
              onClick={() => navigate(`/login?next=${encodeURIComponent(`/events/${event.id}`)}`)}
            >
              {state.label}
            </Button>
          )}

          {state.action === 'disabled' && (
            <Button variant="secondary" className="w-full sm:w-auto" disabled>
              {state.label}
            </Button>
          )}
        </div>

        {'reason' in state && <p className="text-sm text-slate-600">{state.reason}</p>}
      </div>
    </div>
  )
}
