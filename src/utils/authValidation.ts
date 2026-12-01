export type FieldErrors = Record<string, string[]>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Open-redirect himoyasi: faqat o'zimizning ichki yo'llarga (/...) qaytishga ruxsat beramiz
export function getSafeNextUrl(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/login')) {
    return '/'
  }
  return next
}

export function validateLogin(values: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {}
  const email = values.email.trim()

  if (!email) {
    errors.email = ['Email manzilini kiriting.']
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = ['Email formati noto‘g‘ri.']
  }

  if (!values.password) {
    errors.password = ['Parolni kiriting.']
  }

  return errors
}
