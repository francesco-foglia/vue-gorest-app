<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useSnackbar } from '@/composables/useSnackbar'

const { message, isVisible } = useSnackbar()
</script>

<template>
  <v-app>
    <main>
      <RouterView />
    </main>

    <v-snackbar v-model="isVisible" :timeout="-1" color="surface">
      {{ message }}
      <template #actions>
        <v-btn size="small" aria-label="Close message" @click="isVisible = false">❌</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>
