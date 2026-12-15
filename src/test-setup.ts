import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, beforeEach, vi } from 'vitest'
import { useSnackbar } from '@/composables/useSnackbar'

// jsdom does not implement these browser APIs used by Vuetify
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub)
vi.stubGlobal('visualViewport', new EventTarget())
// Reduced motion skips the label animation, which takes minutes in jsdom because of getComputedStyle
vi.stubGlobal('matchMedia', (query: string) =>
  Object.assign(new EventTarget(), { media: query, matches: query.includes('prefers-reduced-motion') }),
)

enableAutoUnmount(afterEach)

beforeEach(() => {
  sessionStorage.clear()
  useSnackbar().isVisible.value = false
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})
