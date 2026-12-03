import { useState } from 'react'
import { parseApiError } from '../api/errors'
import * as telegramApi from '../api/telegram'
import { useToast } from '../hooks/useToast'
import { Button } from './ui/Button'
import { ErrorMessage } from './ui/ErrorMessage'

export function TelegramLinkCard() {
  const toast = useToast()
  const [link, setLink] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleConnect() {
    setError(null)
    setIsLoading(true)
    try {
      const result = await telegramApi.getTelegramLink()
      setLink(result.link)
      // Asinxron so'rovdan keyin ba'zi brauzerlar popup'ni bloklashi mumkin, shuning uchun havola pastda ham chiqadi
      window.open(result.link, '_blank', 'noopener,noreferrer')
      toast.success('Telegram bog‘lash havolasi yaratildi.')
    } catch (err) {
      const message = parseApiError(err).message
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleCopy() {
    if (!link || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(link)
      toast.success('Havola nusxalandi.')
    } catch {
      toast.error('Havolani nusxalab bo‘lmadi.')
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <h2 className="text-lg font-semibold text-slate-900">Telegram xabarnomalar</h2>
      <p className="mt-1 text-sm text-slate-600">
        Tadbirga yozilish tasdig‘i va tadbir boshlanishidan oldin eslatmalar olish uchun Telegram hisobingizni
        bog‘lang. Agar avval bog‘lagan bo‘lsangiz, qayta bog‘lash ham mumkin.
      </p>

      {error && <ErrorMessage message={error} className="mt-4" />}

      <div className="mt-4">
        <Button isLoading={isLoading} onClick={() => void handleConnect()}>
          {link ? 'Yangi havola olish' : 'Telegram bog‘lash'}
        </Button>
      </div>

      {link && (
        <div className="mt-4 space-y-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-sm text-slate-700">
          <ol className="list-inside list-decimal space-y-1">
            <li>Quyidagi tugma orqali Telegram botni oching (yangi oynada ochilmagan bo‘lsa).</li>
            <li>
              Botda <span className="font-semibold">Start</span> tugmasini bosing — hisobingiz avtomatik bog‘lanadi.
            </li>
          </ol>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Telegram botni ochish →
            </a>
            <Button variant="secondary" size="sm" onClick={() => void handleCopy()}>
              Havolani nusxalash
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
