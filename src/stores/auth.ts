import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'
import { api } from '../api'
import { clearToken, getToken, setToken } from '../api/client'
import type { LoginResult, SocialProvider, User } from '../types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  let restored = false

  function applyLogin(result: LoginResult, remember: boolean) {
    setToken(result.token, remember)
    user.value = result.user
    restored = true
  }

  async function login(username: string, password: string, remember: boolean) {
    applyLogin(await api.login(username, password), remember)
  }

  async function socialLogin(provider: SocialProvider, remember: boolean) {
    applyLogin(await api.socialLogin(provider), remember)
  }

  async function restore() {
    if (restored) return
    if (!getToken()) {
      restored = true
      return
    }
    try {
      user.value = await api.me()
      restored = true
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        clearToken()
        restored = true
        return
      }
      throw error
    }
  }

  function logout() {
    clearToken()
    user.value = null
    restored = true
  }

  return { user, login, socialLogin, restore, logout }
})
