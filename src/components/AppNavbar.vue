<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useLoading } from '@/composables/useLoading'
import { logout } from '@/services/auth'
import AppSpinner from './AppSpinner.vue'

const route = useRoute()
const router = useRouter()
const { isLoading, track } = useLoading()

const links = [
  { path: '/users', title: 'Users' },
  { path: '/posts', title: 'Posts' },
]

async function onLogout() {
  await track(new Promise((resolve) => setTimeout(resolve, 500)))
  logout()
  await router.push('/login')
}
</script>

<template>
  <v-app-bar>
    <nav class="2xl:container mx-auto w-full px-[calc(5%-16px)] flex items-center gap-2">
      <v-btn v-for="link in links" :key="link.path" :to="link.path" :active="route.path.startsWith(link.path)"
        color="primary" variant="text">{{ link.title }}</v-btn>
      <v-spacer />
      <v-btn variant="text" @click="onLogout">Logout</v-btn>
    </nav>
  </v-app-bar>

  <AppSpinner :show="isLoading" />
</template>
