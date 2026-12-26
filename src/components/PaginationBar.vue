<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  isEmpty: boolean
  isLoading: boolean
  currentPage: number
  pages: number
  resultsPerPage: number
  total: number
}>()

const emit = defineEmits<{
  'change-page': [page: number]
  'change-results-per-page': [resultsPerPage: number]
}>()

const results = computed(() => {
  const first = (props.currentPage - 1) * props.resultsPerPage + 1
  const last = props.currentPage === props.pages ? props.total : props.currentPage * props.resultsPerPage
  return `${first} - ${last} of ${props.total}`
})
</script>

<template>
  <div v-if="!isEmpty" class="flex flex-wrap items-start gap-x-8 gap-y-2">
    <v-select class="w-[180px] max-w-[180px]" label="Items per page:" :items="[20, 40, 60, 80, 100]"
      @update:model-value="emit('change-results-per-page', $event)" />

    <div>
      <p><span class="text-primary">Page:</span> {{ currentPage }} of {{ pages }}</p>
      <p class="mt-2"><span class="text-primary">Results:</span> {{ results }}</p>
    </div>

    <div class="w-full flex gap-2">
      <v-btn icon="first_page" variant="tonal" color="primary" aria-label="First page" :disabled="currentPage === 1"
        @click="emit('change-page', 1)" />
      <v-btn icon="chevron_left" variant="tonal" color="primary" aria-label="Previous page"
        :disabled="currentPage === 1" @click="emit('change-page', currentPage - 1)" />
      <v-btn icon="chevron_right" variant="tonal" color="primary" aria-label="Next page"
        :disabled="currentPage === pages" @click="emit('change-page', currentPage + 1)" />
      <v-btn icon="last_page" variant="tonal" color="primary" aria-label="Last page" :disabled="currentPage === pages"
        @click="emit('change-page', pages)" />
    </div>
  </div>

  <p v-else-if="!isLoading">No results found</p>
</template>
