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
  <template v-if="!isEmpty">
    <div class="flex flex-col sm:flex-row justify-start items-start">
      <div class="w-[180px] mr-8 mb-4">
        <v-select label="Items per page:" :items="[20, 40, 60, 80, 100]"
          @update:model-value="emit('change-results-per-page', $event)" />
      </div>

      <div class="mr-4 mb-4">
        <p><span class="text-[#c2185b]">Page:</span> {{ currentPage }} of {{ pages }}</p>
        <div class="mb-2"></div>
        <p><span class="text-[#c2185b]">Results:</span> {{ results }}</p>
      </div>
    </div>

    <div class="flex flex-wrap justify-start items-start">
      <div class="w-[180px] mr-8 mb-4">
        <v-btn color="primary" aria-label="First page" :disabled="currentPage === 1" @click="emit('change-page', 1)">
          <v-icon icon="first_page" />
        </v-btn>
        <span class="mr-4"></span>
        <v-btn color="primary" aria-label="Last page" :disabled="currentPage === pages"
          @click="emit('change-page', pages)">
          <v-icon icon="last_page" />
        </v-btn>
      </div>

      <div class="mr-4 mb-4">
        <v-btn color="primary" aria-label="Previous page" :disabled="currentPage === 1"
          @click="emit('change-page', currentPage - 1)">
          <v-icon icon="arrow_back" />
        </v-btn>
        <span class="mr-4"></span>
        <v-btn color="primary" aria-label="Next page" :disabled="currentPage === pages"
          @click="emit('change-page', currentPage + 1)">
          <v-icon icon="arrow_forward" />
        </v-btn>
      </div>
    </div>
  </template>

  <div v-else-if="!isLoading" class="mt-5">
    <p>No results found</p>
  </div>
</template>
