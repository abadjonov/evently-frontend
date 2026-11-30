import type {
  LoginPayload,
  Me,
  MeUpdate,
  RegisterPayload,
  RegisterResponse,
  TokenPair,
} from '../types/api'
import { client } from './client'

// Bu funksiyalar faqat so'rov yuboradi; tokenlarni saqlash AuthProvider'ning ishi

export async function login(payload: LoginPayload): Promise<TokenPair> {
  const { data } = await client.post<TokenPair>('/auth/login/', payload)
  return data
}

export async function register(payload: RegisterPayload): Promise<RegisterResponse> {
  const { data } = await client.post<RegisterResponse>('/auth/register/', payload)
  return data
}

export async function getMe(): Promise<Me> {
  const { data } = await client.get<Me>('/auth/me/')
  return data
}

// email va role read-only, shuning uchun faqat ism, familiya va telefon yuboriladi
export async function updateMe(payload: MeUpdate): Promise<Me> {
  const { data } = await client.patch<Me>('/auth/me/', payload)
  return data
}
