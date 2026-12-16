import axios from 'axios'
import { mockAdapter } from '../mock/adapter'
import type { ApiResponse } from '../types'

export const TOKEN_KEY = 'erp-demo-token'

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string, remember: boolean) {
  sessionStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(TOKEN_KEY)
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(TOKEN_KEY)
}

export const client = axios.create({
  adapter: mockAdapter,
  timeout: 10000,
})

client.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

export async function request<T>(method: 'get' | 'post' | 'put' | 'delete', url: string, data?: unknown): Promise<T> {
  const response = await client.request<ApiResponse<T>>({ method, url, data })
  return response.data.data
}

export function errorCode(error: unknown): string {
  if (axios.isAxiosError<ApiResponse<unknown>>(error) && typeof error.response?.data?.code === 'string') {
    return error.response.data.code
  }
  return 'unknown'
}
