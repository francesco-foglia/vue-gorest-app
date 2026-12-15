<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppSpinner from '@/components/AppSpinner.vue'
import { useLoading } from '@/composables/useLoading'
import { ApiError } from '@/services/api'
import { login } from '@/services/auth'
import { required } from '@/utils/validators'

const router = useRouter()
const { isLoading, track } = useLoading()

const token = ref('')
const isTokenHidden = ref(true)
const errorMessage = ref('')

async function onSubmit() {
  if (!token.value.trim() || isLoading.value) return
  try {
    await track(login(token.value.trim()))
    await router.push('/users')
  } catch (error) {
    errorMessage.value =
      error instanceof ApiError && error.status === 401
        ? 'Invalid token. Log in again'
        : 'An error occurred while logging in'
  }
}
</script>

<template>
  <div class="w-full h-screen py-12 px-[5%] flex flex-col relative">

    <div class="w-full m-auto mb-0 flex flex-col justify-center items-center">
      <h1>Vue Gorest App</h1>
      <h2>Login</h2>
      <p>
        Click <a href="https://gorest.co.in/consumer/login" target="_blank" rel="noopener noreferrer nofollow"
          class="text-[#c2185b] hover:underline">here</a> to get your access token
      </p>
      <p v-if="errorMessage && token.trim()" class="text-[#f44336]">
        {{ errorMessage }}
      </p>
    </div>

    <div class="w-full m-auto mt-0 text-center">
      <form @submit.prevent="onSubmit">
        <v-text-field v-model="token" class="w-full max-w-[550px] mx-auto" label="Token *"
          :type="isTokenHidden ? 'password' : 'text'" :rules="[required]" @click:control="errorMessage = ''">
          <template #append-inner>
            <v-btn variant="text" size="small" density="compact" icon :aria-label="isTokenHidden ? 'Show token' : 'Hide token'"
              @click="isTokenHidden = !isTokenHidden">
              <v-icon :icon="isTokenHidden ? 'visibility_off' : 'visibility'" />
            </v-btn>
          </template>
        </v-text-field>
        <v-btn type="submit" color="primary" class="mt-[50px]" :disabled="!token.trim()">Login</v-btn>
      </form>
    </div>

    <AppSpinner :show="isLoading" />

  </div>
</template>

<style scoped>
h1,
h2,
p {
  margin-bottom: 50px;
}
</style>
