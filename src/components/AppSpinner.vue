<script setup lang="ts">
defineProps<{ show: boolean }>()
</script>

<template>
  <div v-if="show" class="fixed top-0 left-0 z-[3] w-full h-screen flex justify-center items-center">
    <v-progress-circular indeterminate color="primary" :size="100" :width="10" />
  </div>
</template>
