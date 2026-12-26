<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useSnackbar } from '@/composables/useSnackbar'

const { message, isVisible } = useSnackbar()
</script>

<template>
  <v-app>
    <v-main>
      <RouterView />
    </v-main>

    <v-snackbar v-model="isVisible" :timeout="-1">
      {{ message }}
      <template #actions>
        <v-btn icon="close" size="small" aria-label="Close message" @click="isVisible = false" />
      </template>
    </v-snackbar>
  </v-app>
</template>
