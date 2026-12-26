<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useSnackbar } from '@/composables/useSnackbar'
import { api } from '@/services/api'
import { required } from '@/utils/validators'

const props = defineProps<{ userId: number }>()
const emit = defineEmits<{ added: [] }>()

const { showSnackbar } = useSnackbar()

const form = reactive({ title: '', body: '' })
const formKey = ref(0)
const isSubmitting = ref(false)
const isValid = computed(() => required(form.title) && required(form.body))

async function onSubmit() {
  if (!isValid.value || isSubmitting.value) return
  isSubmitting.value = true
  try {
    await api.post(`users/${props.userId}/posts`, form)
    showSnackbar('Post added successfully')
    Object.assign(form, { title: '', body: '' })
    formKey.value++
    emit('added')
  } catch {
    showSnackbar('Error adding post')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <form :key="formKey" class="pt-2 flex flex-col items-start gap-2" @submit.prevent="onSubmit">
    <v-text-field v-model="form.title" class="w-full max-w-[500px]" label="Title *" :rules="[required]" />
    <v-textarea v-model="form.body" class="w-full max-w-[500px]" label="Text *" rows="4" no-resize
      :rules="[required]" />
    <v-btn type="submit" color="primary" prepend-icon="add" aria-label="Add post"
      :disabled="!isValid || isSubmitting">Add</v-btn>
  </form>
</template>
