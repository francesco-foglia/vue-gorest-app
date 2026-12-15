import { computed, ref } from 'vue'

export function useLoading() {
  const pending = ref(0)
  const isLoading = computed(() => pending.value > 0)

  async function track<T>(promise: Promise<T>): Promise<T> {
    pending.value++
    try {
      return await promise
    } finally {
      pending.value--
    }
  }

  return { isLoading, track }
}
