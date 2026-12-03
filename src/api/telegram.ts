import type { TelegramLink } from '../types/api'
import { client } from './client'

// /telegram/confirm/ faqat bot uchun (X-Bot-Secret talab qiladi), frontend faqat havola oladi
export async function getTelegramLink(): Promise<TelegramLink> {
  const { data } = await client.post<TelegramLink>('/telegram/link/')
  return data
}
