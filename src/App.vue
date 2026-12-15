<script setup lang="ts">
import { useSnackbar } from '@/composables/useSnackbar'

const { message, isVisible } = useSnackbar()
</script>

<template>
  <v-app>
    <main>
      <h1>Vue Gorest App</h1>
    </main>

    <v-snackbar v-model="isVisible" :timeout="-1" color="surface">
      {{ message }}
      <template #actions>
        <v-btn size="small" aria-label="Close message" @click="isVisible = false">❌</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>
