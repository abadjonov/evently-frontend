import { useEffect, useState } from 'react'

// Qidiruv maydonida har harf terilganda backend'ga so'rov ketmasligi uchun qiymatni kechiktiramiz
export function useDebounce<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timerId = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timerId)
  }, [value, delay])

  return debounced
}
