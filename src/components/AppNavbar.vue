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
  <header class="w-full fixed top-0 left-0 z-[4] bg-[#202124]">
    <div class="2xl:container mx-auto">
      <nav class="py-3 px-[calc(5%-15px)]">
        <ul class="flex flex-wrap justify-start items-center">
          <li v-for="link in links" :key="link.path" class="mr-3">
            <v-btn :to="link.path" :active="false" variant="text" class="tracking-[1px]"
              :class="{ 'current-link': route.path.startsWith(link.path) }">{{ link.title }}</v-btn>
          </li>
          <li>
            <v-btn variant="text" class="tracking-[1px]" @click="onLogout">Logout</v-btn>
          </li>
        </ul>
      </nav>
    </div>
  </header>

  <AppSpinner :show="isLoading" />
</template>

<style scoped>
header {
  box-shadow: 0 1px 1px rgba(255, 255, 255, 0.15);
}

.current-link {
  text-decoration: underline;
  text-decoration-color: #c2185b;
  text-decoration-thickness: 3px;
  text-underline-offset: 5px;
}
</style>
