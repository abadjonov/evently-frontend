import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
  type MockInstance,
} from 'vitest'
import { getAccessToken, getRefreshToken, setAccessToken, setTokens } from '../utils/tokenStorage'
import { setAuthFailureHandler, setupRefreshInterceptor } from './refresh'

const BASE_URL = 'http://test/api/v1'

// Adapter'dan qaytadigan javob: haqiqiy axios kabi 2xx bo'lmasa AxiosError bilan rad etiladi
function respond(config: InternalAxiosRequestConfig, status: number, data: unknown = {}) {
  const response: AxiosResponse = { status, statusText: '', headers: {}, config, data }
  if (status >= 200 && status < 300) return Promise.resolve(response)
  return Promise.reject(new AxiosError('xato', 'ERR_BAD_RESPONSE', config, {}, response))
}

function authHeader(config: InternalAxiosRequestConfig) {
  return AxiosHeaders.from(config.headers).get('Authorization')
}

// Har test uchun yangi instance: interceptor'lar testlar orasida to'planib qolmasligi uchun.
// Adapter tarmoqqa chiqmaydi, javobni o'zimiz beramiz.
function createInstance(handler: AxiosAdapter) {
  const adapter = vi.fn(handler)
  const instance = axios.create({ baseURL: BASE_URL, adapter })
  // client.ts dagi kabi tokenni har so'rovda localStorage'dan qo'shamiz
  instance.interceptors.request.use((config) => {
    const access = getAccessToken()
    if (access) config.headers.Authorization = `Bearer ${access}`
    return config
  })
  setupRefreshInterceptor(instance)
  return { instance, adapter }
}

// Faqat yangi token bilan muvaffaqiyatli javob beradigan backend
const acceptsNewToken: AxiosAdapter = (config) =>
  authHeader(config) === 'Bearer new' ? respond(config, 200, { ok: true }) : respond(config, 401)

const refreshOk = { data: { access: 'new' } } as AxiosResponse

describe('refresh interceptor', () => {
  let postSpy: MockInstance<typeof axios.post>
  let onAuthFailure: Mock<() => void>

  beforeEach(() => {
    localStorage.clear()
    // Refresh so'rovi global axios.post orqali ketadi, uni soxtalashtiramiz
    postSpy = vi.spyOn(axios, 'post')
    // window.location.assign o'rniga soxta handler: jsdom'da sahifa almashmaydi
    onAuthFailure = vi.fn<() => void>()
    setAuthFailureHandler(onAuthFailure)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("401 da token yangilanadi va so'rov qayta yuboriladi", async () => {
    setTokens({ access: 'old', refresh: 'r1' })
    postSpy.mockResolvedValue(refreshOk)
    const { instance, adapter } = createInstance(acceptsNewToken)

    const response = await instance.get('/events/')

    expect(response.data).toEqual({ ok: true })
    expect(postSpy).toHaveBeenCalledWith('/auth/token/refresh/', { refresh: 'r1' }, { baseURL: BASE_URL })
    expect(adapter).toHaveBeenCalledTimes(2)
    expect(getAccessToken()).toBe('new')
    expect(getRefreshToken()).toBe('r1')
  })

  it("parallel so'rovlar uchun refresh faqat bir marta chaqiriladi", async () => {
    setTokens({ access: 'old', refresh: 'r1' })
    // Refresh sekin javob beradi: uchala 401 ham u tugamasdan yetib keladi
    postSpy.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(refreshOk), 10)),
    )
    const { instance } = createInstance(acceptsNewToken)

    const responses = await Promise.all([
      instance.get('/events/1/'),
      instance.get('/events/2/'),
      instance.get('/events/3/'),
    ])

    expect(postSpy).toHaveBeenCalledTimes(1)
    expect(responses.map((r) => r.data)).toEqual([{ ok: true }, { ok: true }, { ok: true }])
  })

  it("refresh xato bersa tokenlar o'chiriladi va login'ga yo'naltiriladi", async () => {
    setTokens({ access: 'old', refresh: 'r1' })
    postSpy.mockRejectedValue(new AxiosError('refresh eskirgan', 'ERR_BAD_REQUEST'))
    const { instance } = createInstance(acceptsNewToken)

    await expect(instance.get('/me/registrations/')).rejects.toMatchObject({
      response: { status: 401 },
    })
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
    expect(onAuthFailure).toHaveBeenCalledTimes(1)
  })

  it("refresh token yo'q bo'lsa refresh so'rovi yuborilmaydi", async () => {
    setAccessToken('old')
    const { instance } = createInstance(acceptsNewToken)

    await expect(instance.get('/auth/me/')).rejects.toMatchObject({ response: { status: 401 } })
    expect(postSpy).not.toHaveBeenCalled()
    expect(onAuthFailure).toHaveBeenCalledTimes(1)
  })

  it("login'dagi 401 (noto'g'ri parol) refresh'ga olib kelmaydi", async () => {
    setTokens({ access: 'old', refresh: 'r1' })
    const { instance } = createInstance((config) => respond(config, 401))

    await expect(
      instance.post('/auth/login/', { email: 'a@b.uz', password: 'x' }),
    ).rejects.toMatchObject({ response: { status: 401 } })
    expect(postSpy).not.toHaveBeenCalled()
    expect(onAuthFailure).not.toHaveBeenCalled()
    expect(getRefreshToken()).toBe('r1')
  })

  it('qayta yuborilgan so‘rov yana 401 olsa cheksiz aylanmaydi', async () => {
    setTokens({ access: 'old', refresh: 'r1' })
    postSpy.mockResolvedValue(refreshOk)
    const { instance, adapter } = createInstance((config) => respond(config, 401))

    await expect(instance.get('/events/')).rejects.toMatchObject({ response: { status: 401 } })
    expect(postSpy).toHaveBeenCalledTimes(1)
    expect(adapter).toHaveBeenCalledTimes(2)
  })

  it("qayta yuborilgan so'rov 403 olsa logout bo'lmaydi", async () => {
    setTokens({ access: 'old', refresh: 'r1' })
    postSpy.mockResolvedValue(refreshOk)
    const { instance } = createInstance((config) =>
      authHeader(config) === 'Bearer new' ? respond(config, 403) : respond(config, 401),
    )

    await expect(instance.post('/events/')).rejects.toMatchObject({ response: { status: 403 } })
    expect(onAuthFailure).not.toHaveBeenCalled()
    expect(getAccessToken()).toBe('new')
    expect(getRefreshToken()).toBe('r1')
  })

  it("401 bo'lmagan xatolarga tegmaydi", async () => {
    setTokens({ access: 'old', refresh: 'r1' })
    const { instance, adapter } = createInstance((config) => respond(config, 500))

    await expect(instance.get('/events/')).rejects.toMatchObject({ response: { status: 500 } })
    expect(postSpy).not.toHaveBeenCalled()
    expect(adapter).toHaveBeenCalledTimes(1)
  })
})
