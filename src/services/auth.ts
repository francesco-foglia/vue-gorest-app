import { ref } from 'vue'
import { api } from './api'

export const isLoggedIn = ref(sessionStorage.getItem('isLoggedIn') === 'true')

export async function login(token: string) {
  sessionStorage.setItem('token', token)
  try {
    await api.get('users')
  } catch (error) {
    sessionStorage.removeItem('token')
    throw error
  }
  sessionStorage.setItem('isLoggedIn', 'true')
  isLoggedIn.value = true
}

export function logout() {
  sessionStorage.removeItem('isLoggedIn')
  sessionStorage.removeItem('token')
  isLoggedIn.value = false
}
