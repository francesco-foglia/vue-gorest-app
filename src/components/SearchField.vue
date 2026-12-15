<script setup lang="ts">
defineProps<{ label: string }>()
const emit = defineEmits<{ search: [] }>()
const searchValue = defineModel<string>({ required: true })

function onInput(value: string | null) {
  searchValue.value = value ?? ''
  emit('search')
}
</script>

<template>
  <v-text-field class="w-full max-w-[500px]" :label="label" :model-value="searchValue" clearable persistent-clear
    clear-icon="close" @update:model-value="onInput" />
</template>
