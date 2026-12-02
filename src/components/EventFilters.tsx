import { useEffect, useRef, useState } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import type { EventListParams, EventStatus, EventType } from '../types/api'
import { hasActiveEventFilters } from '../utils/eventQuery'
import { Button } from './ui/Button'

interface EventFiltersProps {
  params: EventListParams
  onChange: (patch: Partial<EventListParams>) => void
  onReset: () => void
}

const SELECT_CLASS =
  'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200'

export function EventFilters({ params, onChange, onReset }: EventFiltersProps) {
  const urlSearch = params.search ?? ''
  const [searchText, setSearchText] = useState(urlSearch)
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch)
  const debouncedSearch = useDebounce(searchText, 350)

  // Brauzer Back/Forward yoki "Tozalash" orqali URL o'zgarsa inputni sinxronlaymiz
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch)
    setSearchText(urlSearch)
  }

  const latestRef = useRef({ urlSearch, onChange })
  useEffect(() => {
    latestRef.current = { urlSearch, onChange }
  }, [urlSearch, onChange])

  // Faqat debounced qiymat o'zgarganda URL'ni yangilaymiz, tozalashda eski qiymat qaytib yozilmasin
  useEffect(() => {
    const trimmed = debouncedSearch.trim()
    if (trimmed !== latestRef.current.urlSearch) {
      latestRef.current.onChange({ search: trimmed || undefined })
    }
  }, [debouncedSearch])

  const hasFilters = hasActiveEventFilters(params) || Boolean(searchText.trim())

  function handleReset() {
    setSearchText('')
    onReset()
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="events-search" className="mb-1 block text-xs font-medium text-slate-600">
            Qidiruv
          </label>
          <input
            id="events-search"
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Nomi yoki tavsifi bo‘yicha..."
            className={SELECT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="events-type" className="mb-1 block text-xs font-medium text-slate-600">
            Tadbir turi
          </label>
          <select
            id="events-type"
            value={params.event_type ?? ''}
            onChange={(e) => onChange({ event_type: (e.target.value || undefined) as EventType | undefined })}
            className={SELECT_CLASS}
          >
            <option value="">Barcha turlar</option>
            <option value="seminar">Seminar</option>
            <option value="masterclass">Master-klass</option>
            <option value="training">Trening</option>
          </select>
        </div>

        <div>
          <label htmlFor="events-status" className="mb-1 block text-xs font-medium text-slate-600">
            Holati
          </label>
          <select
            id="events-status"
            value={params.status ?? ''}
            onChange={(e) => onChange({ status: (e.target.value || undefined) as EventStatus | undefined })}
            className={SELECT_CLASS}
          >
            <option value="">Barcha holatlar</option>
            <option value="open">Ochiq</option>
            <option value="closed">Yopilgan</option>
          </select>
        </div>

        <div>
          <label htmlFor="events-ordering" className="mb-1 block text-xs font-medium text-slate-600">
            Saralash
          </label>
          <select
            id="events-ordering"
            value={params.ordering ?? ''}
            onChange={(e) =>
              onChange({
                ordering: (e.target.value || undefined) as EventListParams['ordering'],
              })
            }
            className={SELECT_CLASS}
          >
            <option value="">Standart</option>
            <option value="start_at">Yaqin sanadan</option>
            <option value="-start_at">Uzoq sanadan</option>
            <option value="-created_at">Yangi qo‘shilganlar</option>
            <option value="created_at">Avval qo‘shilganlar</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={Boolean(params.upcoming)}
            onChange={(e) => onChange({ upcoming: e.target.checked || undefined })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Faqat hali boshlanmagan tadbirlar
        </label>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            Filtrlarni tozalash
          </Button>
        )}
      </div>
    </div>
  )
}
