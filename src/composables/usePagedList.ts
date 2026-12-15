import { computed, reactive, ref, type Ref } from 'vue'
import { api } from '@/services/api'
import { useLoading } from './useLoading'
import { useSnackbar } from './useSnackbar'

export function usePagedList<T>(endpoint: string, filterNames: string[], errorMessage: string) {
  const { isLoading, track } = useLoading()
  const { showSnackbar } = useSnackbar()

  const items = ref([]) as Ref<T[]>
  const filters = reactive<Record<string, string>>({})
  const currentPage = ref(1)
  const resultsPerPage = ref(20)
  const total = ref(0)
  const pages = computed(() => Math.ceil(total.value / resultsPerPage.value))

  clearFilters()

  function clearFilters() {
    for (const name of filterNames) {
      filters[name] = ''
    }
  }

  let latestRequest = 0

  async function load() {
    const request = ++latestRequest
    const params: Record<string, string> = {
      page: String(currentPage.value),
      per_page: String(resultsPerPage.value),
    }
    for (const name of filterNames) {
      params[name] = filters[name]!.trim()
    }

    try {
      const { body, headers } = await track(api.get<T[]>(endpoint, params))
      if (request !== latestRequest) return
      total.value = Number(headers.get('X-Pagination-Total'))
      items.value = body
    } catch {
      if (request === latestRequest) {
        showSnackbar(errorMessage)
      }
    }
  }

  function goToPage(page: number) {
    currentPage.value = page
    return load()
  }

  function setResultsPerPage(value: number) {
    resultsPerPage.value = value
    return goToPage(1)
  }

  function reset() {
    clearFilters()
    return goToPage(1)
  }

  return {
    items,
    filters,
    currentPage,
    resultsPerPage,
    total,
    pages,
    isLoading,
    track,
    load,
    goToPage,
    setResultsPerPage,
    reset,
  }
}
