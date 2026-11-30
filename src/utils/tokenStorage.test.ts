import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setTokens,
} from './tokenStorage'

describe('tokenStorage', () => {
  // Testlar bir-biriga ta'sir qilmasligi uchun har safar toza localStorage
  beforeEach(() => {
    localStorage.clear()
  })

  it("bo'sh holatda null qaytaradi", () => {
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })

  it('setTokens ikkala tokenni saqlaydi', () => {
    setTokens({ access: 'a1', refresh: 'r1' })

    expect(getAccessToken()).toBe('a1')
    expect(getRefreshToken()).toBe('r1')
  })

  it("setAccessToken faqat access'ni almashtiradi, refresh qoladi", () => {
    setTokens({ access: 'a1', refresh: 'r1' })

    setAccessToken('a2')

    expect(getAccessToken()).toBe('a2')
    expect(getRefreshToken()).toBe('r1')
  })

  it("clearTokens ikkala tokenni o'chiradi", () => {
    setTokens({ access: 'a1', refresh: 'r1' })

    clearTokens()

    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })
})
