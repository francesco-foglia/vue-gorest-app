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
  <div class="min-h-screen py-12 px-[5%] flex justify-center items-center">
    <v-card class="w-full max-w-[550px] p-4">
      <v-card-title tag="h1">Vue Gorest App</v-card-title>
      <v-card-subtitle>Login</v-card-subtitle>

      <v-card-text>
        <p class="mb-6">
          Click <a href="https://gorest.co.in/consumer/login" target="_blank" rel="noopener noreferrer nofollow"
            class="text-primary hover:underline">here</a> to get your access token
        </p>

        <v-alert v-if="errorMessage && token.trim()" class="mb-6" type="error" variant="tonal" icon="error"
          :text="errorMessage" />

        <form @submit.prevent="onSubmit">
          <v-text-field v-model="token" class="mb-2" label="Token *" :type="isTokenHidden ? 'password' : 'text'"
            :rules="[required]" @click:control="errorMessage = ''">
            <template #append-inner>
              <v-btn variant="text" size="small" density="compact" icon
                :aria-label="isTokenHidden ? 'Show token' : 'Hide token'" @click="isTokenHidden = !isTokenHidden">
                <v-icon :icon="isTokenHidden ? 'visibility_off' : 'visibility'" />
              </v-btn>
            </template>
          </v-text-field>
          <v-btn type="submit" color="primary" block :disabled="!token.trim()">Login</v-btn>
        </form>
      </v-card-text>
    </v-card>

    <AppSpinner :show="isLoading" />
  </div>
</template>
