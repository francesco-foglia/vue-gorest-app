<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import AppNavbar from '@/components/AppNavbar.vue'
import AppSpinner from '@/components/AppSpinner.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import SearchField from '@/components/SearchField.vue'
import { usePagedList } from '@/composables/usePagedList'
import { useSnackbar } from '@/composables/useSnackbar'
import { api, ApiError } from '@/services/api'
import type { User } from '@/types'
import { email, required } from '@/utils/validators'

const EMAIL_TAKEN = 'has already been taken'

const { showSnackbar } = useSnackbar()
const {
  items: users, filters, currentPage, resultsPerPage, total, pages, isLoading,
  load, goToPage, setResultsPerPage, reset,
} = usePagedList<User>('users', ['name', 'email'], 'Error getting users')

const emptyForm = { name: '', email: '', gender: null as string | null, status: null as string | null }
const form = reactive({ ...emptyForm })
const formKey = ref(0)
const isSubmitting = ref(false)
const isDeleting = ref(false)
const isValid = computed(
  () => required(form.name) && email(form.email) && required(form.gender) && required(form.status),
)

async function addUser() {
  if (!isValid.value || isSubmitting.value) return
  isSubmitting.value = true
  try {
    await api.post('users', form)
    showSnackbar('User added successfully')
    Object.assign(form, emptyForm)
    formKey.value++
    reset()
  } catch (error) {
    showSnackbar(isEmailTaken(error) ? `User Email ${EMAIL_TAKEN}` : 'Error adding user')
  } finally {
    isSubmitting.value = false
  }
}

function isEmailTaken(error: unknown) {
  return error instanceof ApiError && Array.isArray(error.body) && error.body[0]?.message === EMAIL_TAKEN
}

async function deleteUser(userId: number) {
  if (!confirm('Are you sure you want to delete this user?')) return
  isDeleting.value = true
  try {
    await api.delete(`users/${userId}`)
    showSnackbar('User deleted successfully')
    goToPage(1)
  } catch {
    showSnackbar('Error deleting user')
  } finally {
    isDeleting.value = false
  }
}

load()
</script>

<template>
  <AppNavbar />

  <div class="2xl:container mx-auto">
    <div class="w-full min-h-[calc(100vh-60px)] mt-[60px] pt-12 pb-6 px-[5%] relative">

      <h1>Users</h1>

      <div class="my-10 max-w-[1000px]">
        <small>Add User</small>
        <form :key="formKey" class="flex flex-wrap items-center" @submit.prevent="addUser">
          <v-text-field v-model="form.name" class="w-full max-w-[250px]" label="Name *" :rules="[required]" />
          <v-text-field v-model="form.email" class="w-full max-w-[250px]" label="Email *" type="email"
            :rules="[email]" />
          <v-select v-model="form.gender" class="w-[180px] max-w-[180px]" label="Gender *" clearable clear-icon="close"
            :items="[{ title: 'Male', value: 'male' }, { title: 'Female', value: 'female' }]" :rules="[required]" />
          <v-select v-model="form.status" class="w-[180px] max-w-[180px]" label="Status *" clearable clear-icon="close"
            :items="[{ title: 'Active', value: 'active' }, { title: 'Inactive', value: 'inactive' }]"
            :rules="[required]" />
          <span class="mr-4"></span>
          <v-btn type="submit" color="primary" aria-label="Add user" :disabled="!isValid || isSubmitting">
            <v-icon icon="add" />
          </v-btn>
        </form>
      </div>

      <div class="flex flex-wrap justify-start items-start">
        <div class="w-full lg:w-1/2 max-w-[580px] py-4 pr-8">
          <SearchField v-model="filters.name!" label="Search for the user by name" @search="goToPage(1)" />
          <SearchField v-model="filters.email!" label="Search for the user by email" @search="goToPage(1)" />
        </div>

        <div class="w-full lg:w-1/2 max-w-[580px] py-4">
          <PaginationBar :is-empty="users.length === 0" :is-loading="isLoading" :current-page="currentPage"
            :pages="pages" :results-per-page="resultsPerPage" :total="total" @change-page="goToPage"
            @change-results-per-page="setResultsPerPage" />
        </div>
      </div>

      <div v-if="users.length > 0" class="mt-10">
        <ul>
          <li v-for="user in users" :key="user.id" class="mb-6 flex justify-start items-center">
            <div class="flex">
              <div class="m-auto mr-4 mb-[12px]">
                <v-btn :aria-label="`Delete ${user.name}`" :disabled="isDeleting" @click="deleteUser(user.id)">
                  <v-icon icon="delete" />
                </v-btn>
              </div>
            </div>
            <div class="whitespace-break-spaces">
              <RouterLink :to="`/users/${user.id}`" class="flex flex-wrap hover:underline underline-offset-2">
                <p class="flex">
                  <span class="text-[#c2185b]">Name: </span>
                  <span class="break-all">{{ user.name }} &nbsp; &nbsp;</span>
                </p>
                <p class="flex">
                  <span class="text-[#c2185b]">Email: </span>
                  <span class="break-all">{{ user.email }}</span>
                </p>
              </RouterLink>
            </div>
          </li>
        </ul>
      </div>

      <AppSpinner :show="isLoading" />

    </div>
  </div>
</template>
