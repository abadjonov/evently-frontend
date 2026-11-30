import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// globals o'chiq bo'lgani uchun RTL o'zi tozalamaydi, har testdan keyin DOM'ni tozalaymiz
afterEach(() => {
  cleanup()
})
