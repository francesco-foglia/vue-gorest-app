import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { isLoggedIn } from '@/services/auth'
import { button, isSpinnerVisible, json, mockApi, mountApp } from '@/test-utils'

describe('AppNavbar', () => {
  it.each([
    ['/users', 'Users'],
    ['/users/1', 'Users'],
    ['/posts', 'Posts'],
  ])('highlights the current section on %s', async (path, title) => {
    mockApi((call) => json(call.path === 'users/1' ? { id: 1 } : []))
    const { wrapper } = await mountApp(path)

    expect(wrapper.findAll('.v-btn--active').map((link) => link.text())).toEqual([title])
  })

  it('logs out after a short delay', async () => {
    mockApi(() => json([]))
    const { wrapper, router } = await mountApp('/users')
    sessionStorage.setItem('token', 'abc')
    vi.useFakeTimers()

    await button(wrapper, 'Logout').trigger('click')
    expect(isSpinnerVisible(wrapper)).toBe(true)
    expect(isLoggedIn.value).toBe(true)

    await vi.advanceTimersByTimeAsync(500)
    vi.useRealTimers()
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/login'), 10_000)
    await flushPromises()

    expect(isLoggedIn.value).toBe(false)
    expect(sessionStorage.getItem('token')).toBeNull()
    expect(isSpinnerVisible(wrapper)).toBe(false)
  })
})
