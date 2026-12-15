import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { vi } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import App from '@/App.vue'
import vuetify from '@/plugins/vuetify'
import { createAppRouter } from '@/router'
import { API_URL } from '@/services/api'
import { isLoggedIn } from '@/services/auth'

export interface ApiCall {
  method: string
  path: string
  params: URLSearchParams
  body: unknown
}

type Handler = (call: ApiCall) => Response | Promise<Response>

export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers })
}

export function mockApi(handler: Handler) {
  const calls: ApiCall[] = []
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = new URL(String(input))
    const call = {
      method: init?.method ?? 'GET',
      path: url.href.slice(API_URL.length + 1).split('?')[0]!,
      params: url.searchParams,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    }
    calls.push(call)
    return handler(call)
  })
  return calls
}

export async function mountApp(path: string, { loggedIn = true } = {}) {
  isLoggedIn.value = loggedIn
  const router = createAppRouter(createMemoryHistory())
  router.push(path)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router, vuetify] }, attachTo: document.body })
  await flushPromises()
  return { wrapper, router }
}

export function field(wrapper: VueWrapper<any>, label: string) {
  const match = wrapper
    .findAllComponents({ name: 'VInput' })
    .find((input) => input.find('label').text() === label)
  if (!match) throw new Error(`Field "${label}" not found`)
  return match.find<HTMLInputElement>('input, textarea')
}

export function select(wrapper: VueWrapper<any>, label: string) {
  const match = wrapper
    .findAllComponents({ name: 'VSelect' })
    .find((component) => component.props('label') === label)
  if (!match) throw new Error(`Select "${label}" not found`)
  return match
}

export function button(wrapper: VueWrapper<any>, name: string) {
  const match = wrapper
    .findAll('button, a, [role="button"]')
    .find((element) => element.attributes('aria-label') === name || element.text() === name)
  if (!match) throw new Error(`Button "${name}" not found`)
  return match
}

export function isSpinnerVisible(wrapper: VueWrapper<any>) {
  return wrapper.find('.v-progress-circular').exists()
}

export function snackbarText() {
  return document.querySelector('.v-snackbar__content')?.textContent?.trim()
}
