import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'
import { parseApiError } from './errors'

// Haqiqiy so'rovsiz, backend javobiga o'xshash AxiosError yasaymiz
function httpError(status: number, data: unknown = {}): AxiosError {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig
  return new AxiosError('xato', 'ERR_BAD_REQUEST', config, {}, {
    status,
    statusText: '',
    headers: {},
    config,
    data,
  })
}

describe('parseApiError', () => {
  it("axios'ga tegishli bo'lmagan xatoni unknown deb qaytaradi", () => {
    expect(parseApiError(new Error('boshqa')).kind).toBe('unknown')
  })

  it("javob kelmagan bo'lsa network qaytaradi", () => {
    const error = new AxiosError('Network Error', 'ERR_NETWORK')

    expect(parseApiError(error)).toEqual({
      kind: 'network',
      message: 'Server bilan aloqa yo‘q. Internetni tekshiring.',
    })
  })

  it('400 {detail, code} ni biznes xato deb qaytaradi', () => {
    const error = httpError(400, { detail: 'Bo‘sh joy qolmagan.', code: 'event_full' })

    expect(parseApiError(error)).toEqual({
      kind: 'business',
      status: 400,
      code: 'event_full',
      message: 'Bo‘sh joy qolmagan.',
    })
  })

  it("400 maydon xatolarini fieldErrors'ga yig'adi, satrni massivga aylantiradi", () => {
    const error = httpError(400, {
      email: ['Bu email band.'],
      phone_number: 'Noto‘g‘ri format.',
    })

    const result = parseApiError(error)

    expect(result.kind).toBe('validation')
    if (result.kind !== 'validation') return
    expect(result.fieldErrors).toEqual({
      email: ['Bu email band.'],
      phone_number: ['Noto‘g‘ri format.'],
    })
    expect(result.message).toBe("Ma'lumotlarda xatolik bor. Maydonlarni tekshiring.")
  })

  it('non_field_errors ni umumiy message ga chiqaradi', () => {
    const error = httpError(400, { non_field_errors: ['Parollar mos emas.'] })

    const result = parseApiError(error)

    expect(result.kind).toBe('validation')
    if (result.kind !== 'validation') return
    expect(result.fieldErrors).toEqual({})
    expect(result.generalError).toBe('Parollar mos emas.')
    expect(result.message).toBe('Parollar mos emas.')
  })

  it("maydon xatosi bilan birga kelgan non_field_errors'ni ham saqlab qoladi", () => {
    const error = httpError(400, {
      email: ['Bu email band.'],
      non_field_errors: ['Umumiy xato.'],
    })

    const result = parseApiError(error)

    expect(result.kind).toBe('validation')
    if (result.kind !== 'validation') return
    expect(result.fieldErrors).toEqual({ email: ['Bu email band.'] })
    expect(result.generalError).toBe('Umumiy xato.')
  })

  it("code'siz detail ni umumiy message ga chiqaradi", () => {
    const result = parseApiError(httpError(400, { detail: 'Noto‘g‘ri so‘rov.' }))

    expect(result).toMatchObject({ kind: 'validation', message: 'Noto‘g‘ri so‘rov.' })
  })

  it.each([
    [401, 'unauthorized', 'Tizimga kiring yoki sessiya muddati tugagan.'],
    [403, 'forbidden', 'Bu amal uchun ruxsatingiz yo‘q.'],
    [404, 'not_found', 'So‘ralgan ma’lumot topilmadi.'],
    [500, 'server', 'Serverda xatolik yuz berdi. Keyinroq urinib ko‘ring.'],
  ])('%i statusni %s deb o‘zbekcha matn bilan qaytaradi', (status, kind, message) => {
    // Backend inglizcha detail yuborsa ham, foydalanuvchiga o'zbekcha matn chiqishi kerak
    const error = httpError(status, { detail: 'Authentication credentials were not provided.' })

    expect(parseApiError(error)).toEqual({ kind, status, message })
  })

  it("kutilmagan statusda unknown qaytaradi va status'ni saqlaydi", () => {
    expect(parseApiError(httpError(418))).toMatchObject({ kind: 'unknown', status: 418 })
  })
})
