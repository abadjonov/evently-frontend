import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { EventType } from '../types/api'
import type { FieldErrors } from '../utils/authValidation'
import { validateEventForm, type EventFormValues } from '../utils/eventValidation'
import { Button } from './ui/Button'
import { ErrorMessage } from './ui/ErrorMessage'
import { Input } from './ui/Input'

const DEFAULT_VALUES: EventFormValues = {
  title: '', description: '', event_type: 'seminar', location: '', start_at: '', end_at: '', capacity: '',
}

const CONTROL_BASE =
  'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100'

interface EventFormProps {
  mode: 'create' | 'edit'
  initialValues?: EventFormValues
  registeredCount?: number
  submitLabel: string
  cancelTo?: string
  isSubmitting: boolean
  fieldErrors: FieldErrors
  formError: string | null
  onClearFieldError?: (field: keyof EventFormValues) => void
  onSubmit: (values: EventFormValues) => Promise<void> | void
}

export function EventForm({
  mode,
  initialValues = DEFAULT_VALUES,
  registeredCount,
  submitLabel,
  cancelTo = '/admin/events',
  isSubmitting,
  fieldErrors,
  formError,
  onClearFieldError,
  onSubmit,
}: EventFormProps) {
  const [values, setValues] = useState<EventFormValues>(initialValues)
  const [clientErrors, setClientErrors] = useState<FieldErrors>({})

  function setField<K extends keyof EventFormValues>(name: K, value: EventFormValues[K]) {
    setValues((prev) => ({ ...prev, [name]: value }))
    setClientErrors((prev) => ({ ...prev, [name]: [] }))
    onClearFieldError?.(name)
  }

  function getError(name: keyof EventFormValues): string[] | undefined {
    const local = clientErrors[name]
    if (local && local.length > 0) return local
    const remote = fieldErrors[name]
    return remote && remote.length > 0 ? remote : undefined
  }

  function inputProps(name: Exclude<keyof EventFormValues, 'event_type'>) {
    return {
      name,
      value: values[name],
      error: getError(name),
      disabled: isSubmitting,
      onChange: (e: ChangeEvent<HTMLInputElement>) => setField(name, e.target.value),
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = validateEventForm(values, mode)
    if (Object.keys(errors).length > 0) {
      setClientErrors(errors)
      return
    }
    setClientErrors({})
    void onSubmit(values)
  }

  const descErrors = getError('description')
  const typeErrors = getError('event_type')
  const borderClass = (hasErr: boolean) =>
    hasErr ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200'
  const capacityHint =
    registeredCount && registeredCount > 0
      ? `Bo‘sh qoldirsangiz — cheklanmagan. Hozir ${registeredCount} ta faol qatnashuvchi bor.`
      : 'Bo‘sh qoldirsangiz — cheklanmagan'

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && <ErrorMessage message={formError} />}
      <Input label="Tadbir nomi" maxLength={200} placeholder="Django REST Framework asoslari" {...inputProps('title')} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="event-type" className="block text-sm font-medium text-slate-700">Tadbir turi</label>
          <select
            id="event-type"
            name="event_type"
            value={values.event_type}
            onChange={(e) => setField('event_type', e.target.value as EventType)}
            disabled={isSubmitting}
            className={`${CONTROL_BASE} ${borderClass(Boolean(typeErrors))}`}
          >
            <option value="seminar">Seminar</option>
            <option value="masterclass">Master-klass</option>
            <option value="training">Trening</option>
          </select>
          {typeErrors && <p className="text-sm text-red-600">{typeErrors[0]}</p>}
        </div>
        <Input label="Joylar soni (ixtiyoriy)" type="number" min={1} step={1} placeholder="Masalan: 30" hint={capacityHint} {...inputProps('capacity')} />
      </div>

      <Input label="Manzil" maxLength={255} placeholder="IT Park, 3-qavat, 301-xona" {...inputProps('location')} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Boshlanish vaqti" type="datetime-local" {...inputProps('start_at')} />
        <Input label="Tugash vaqti" type="datetime-local" {...inputProps('end_at')} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="event-description" className="block text-sm font-medium text-slate-700">Tavsif</label>
        <textarea
          id="event-description"
          name="description"
          rows={4}
          placeholder="Tadbir haqida batafsil ma’lumot..."
          value={values.description}
          onChange={(e) => setField('description', e.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(descErrors) || undefined}
          className={`${CONTROL_BASE} ${borderClass(Boolean(descErrors))}`}
        />
        {descErrors && <p className="text-sm text-red-600">{descErrors[0]}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" isLoading={isSubmitting}>{submitLabel}</Button>
        <Link to={cancelTo} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Bekor qilish
        </Link>
      </div>
    </form>
  )
}
