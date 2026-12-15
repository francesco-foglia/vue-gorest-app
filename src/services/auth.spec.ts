import { describe, expect, it, vi } from 'vitest'
import { json, mockApi } from '@/test-utils'
import { isLoggedIn, login, logout } from './auth'

describe('auth', () => {
  it.each([
    ['true', true],
    ['false', false],
  ])('restores the session when isLoggedIn is stored as "%s"', async (stored, expected) => {
    sessionStorage.setItem('isLoggedIn', stored)
    vi.resetModules()
    const auth = await import('./auth')
    expect(auth.isLoggedIn.value).toBe(expected)
  })

  it('stores the session without putting the token in the URL', async () => {
    const calls = mockApi(() => json([]))

    await login('secret')

    expect(isLoggedIn.value).toBe(true)
    expect(sessionStorage.getItem('isLoggedIn')).toBe('true')
    expect(sessionStorage.getItem('token')).toBe('secret')
    expect(calls).toHaveLength(1)
    expect([...calls[0]!.params]).toEqual([])
  })

  it('discards the token when it is rejected', async () => {
    mockApi(() => json({ message: 'Invalid token' }, 401))

    await expect(login('wrong')).rejects.toMatchObject({ status: 401 })

    expect(isLoggedIn.value).toBe(false)
    expect(sessionStorage.getItem('token')).toBeNull()
    expect(sessionStorage.getItem('isLoggedIn')).toBeNull()
  })

  it('clears the session on logout', async () => {
    mockApi(() => json([]))
    await login('secret')

    logout()

    expect(isLoggedIn.value).toBe(false)
    expect(sessionStorage.getItem('token')).toBeNull()
    expect(sessionStorage.getItem('isLoggedIn')).toBeNull()
  })
})
