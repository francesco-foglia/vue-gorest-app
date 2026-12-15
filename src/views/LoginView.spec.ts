import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { button, field, isSpinnerVisible, json, mockApi, mountApp } from '@/test-utils'

async function submitToken(token: string) {
  const mounted = await mountApp('/login', { loggedIn: false })
  await field(mounted.wrapper, 'Token *').setValue(token)
  await mounted.wrapper.find('form').trigger('submit')
  await flushPromises()
  return mounted
}

describe('LoginView', () => {
  it('disables the button until a token is typed', async () => {
    const { wrapper } = await mountApp('/login', { loggedIn: false })
    expect(button(wrapper, 'Login').attributes('disabled')).toBeDefined()

    await field(wrapper, 'Token *').setValue('abc')
    expect(button(wrapper, 'Login').attributes('disabled')).toBeUndefined()
  })

  it('opens the user list with a valid token', async () => {
    mockApi(() => json([]))
    const { router } = await submitToken(' abc ')

    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/users'), 10_000)
    expect(sessionStorage.getItem('token')).toBe('abc')
  })

  it.each([
    [401, 'Invalid token. Log in again'],
    [500, 'An error occurred while logging in'],
  ])('explains a %i error, then clears the message on click', async (status, message) => {
    mockApi(() => json({}, status))
    const { wrapper, router } = await submitToken('abc')

    expect(wrapper.text()).toContain(message)
    expect(isSpinnerVisible(wrapper)).toBe(false)
    expect(router.currentRoute.value.path).toBe('/login')

    await field(wrapper, 'Token *').trigger('click')
    expect(wrapper.text()).not.toContain(message)
  })

  it('toggles the token visibility', async () => {
    const { wrapper } = await mountApp('/login', { loggedIn: false })
    expect(field(wrapper, 'Token *').attributes('type')).toBe('password')

    await button(wrapper, 'Show token').trigger('click')
    expect(field(wrapper, 'Token *').attributes('type')).toBe('text')
  })
})
