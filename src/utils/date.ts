// Backend sanalarni ISO formatida (+05:00) yuboradi; UI'da mahalliy vaqt va o'zbekcha formatda ko'rsatamiz
const LOCALE = 'uz-Latn-UZ'

function parseValidDate(iso: string): Date | null {
  if (!iso) return null
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(iso: string, timeZone?: string): string {
  const date = parseValidDate(iso)
  if (!date) return iso

  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(date)
}

export function formatTime(iso: string, timeZone?: string): string {
  const date = parseValidDate(iso)
  if (!date) return iso

  return new Intl.DateTimeFormat(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone,
  }).format(date)
}

export function formatDateTime(iso: string, timeZone?: string): string {
  const date = parseValidDate(iso)
  if (!date) return iso

  return `${formatDate(iso, timeZone)}, ${formatTime(iso, timeZone)}`
}

export function formatEventRange(startIso: string, endIso: string, timeZone?: string): string {
  const start = parseValidDate(startIso)
  const end = parseValidDate(endIso)
  if (!start || !end) return `${startIso} – ${endIso}`

  const startDate = formatDate(startIso, timeZone)
  const endDate = formatDate(endIso, timeZone)
  const startTime = formatTime(startIso, timeZone)
  const endTime = formatTime(endIso, timeZone)

  // Bir kunda o'tadigan tadbirda sanani ikki marta takrorlamaymiz
  if (startDate === endDate) {
    return `${startDate}, ${startTime} – ${endTime}`
  }

  return `${startDate}, ${startTime} – ${endDate}, ${endTime}`
}

// BR-3 va BR-6: tadbir boshlanib ketgan bo'lsa (start_at <= hozir) yozilish va chiqish mumkin emas
export function isEventStarted(startIso: string, now: Date = new Date()): boolean {
  const start = parseValidDate(startIso)
  if (!start) return false
  return start.getTime() <= now.getTime()
}

const DEFAULT_TIMEZONE = 'Asia/Tashkent'
const DEFAULT_OFFSET = '+05:00'
const LOCAL_DATETIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/

// Backend ISO sanasini (Z yoki +05:00) <input type="datetime-local"> formatiga (YYYY-MM-DDTHH:mm) o'giradi
export function isoToDateTimeLocal(iso: string, timeZone: string = DEFAULT_TIMEZONE): string {
  const date = parseValidDate(iso)
  if (!date) return ''

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`
}

// <input type="datetime-local"> qiymatini backend kutadigan +05:00 ISO formatiga o'giradi
export function dateTimeLocalToIso(localValue: string, offset: string = DEFAULT_OFFSET): string {
  const trimmed = localValue.trim()
  if (!LOCAL_DATETIME_PATTERN.test(trimmed)) return ''

  const withSeconds = trimmed.length === 16 ? `${trimmed}:00` : trimmed
  const iso = `${withSeconds}${offset}`
  return parseValidDate(iso) ? iso : ''
}
