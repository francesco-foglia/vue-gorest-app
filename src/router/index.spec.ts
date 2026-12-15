import { beforeEach, describe, expect, it } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import { isLoggedIn } from '@/services/auth'
import { createAppRouter } from '.'

describe('router', () => {
  let router: ReturnType<typeof createAppRouter>

  beforeEach(() => {
    router = createAppRouter(createMemoryHistory())
  })

  it.each(['/users', '/users/1', '/posts', '/', '/unknown'])('sends guests from %s to /login', async (path) => {
    await router.push(path)
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it.each([
    ['/users', '/users'],
    ['/users/1', '/users/1'],
    ['/posts', '/posts'],
    ['/', '/users'],
    ['/unknown/path', '/users'],
    ['/login', '/users'],
  ])('takes a logged in user from %s to %s', async (path, expected) => {
    isLoggedIn.value = true
    await router.push(path)
    expect(router.currentRoute.value.path).toBe(expected)
  })
})
