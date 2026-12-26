<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useSnackbar } from '@/composables/useSnackbar'
import { api } from '@/services/api'
import { email, required } from '@/utils/validators'

const props = defineProps<{ postId: number }>()
const emit = defineEmits<{ added: [] }>()

const { showSnackbar } = useSnackbar()

const form = reactive({ name: '', email: '', body: '' })
const formKey = ref(0)
const isSubmitting = ref(false)
const isValid = computed(() => required(form.name) && email(form.email) && required(form.body))

async function onSubmit() {
  if (!isValid.value || isSubmitting.value) return
  isSubmitting.value = true
  try {
    await api.post(`posts/${props.postId}/comments`, form)
    showSnackbar('Comment added successfully')
    Object.assign(form, { name: '', email: '', body: '' })
    formKey.value++
    emit('added')
  } catch {
    showSnackbar('Error adding comment')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <form :key="formKey" class="pt-2 flex flex-col items-start gap-2" @submit.prevent="onSubmit">
    <div class="w-full flex flex-wrap gap-x-4 gap-y-2">
      <v-text-field v-model="form.name" class="w-full max-w-[242px]" label="Name *" :rules="[required]" />
      <v-text-field v-model="form.email" class="w-full max-w-[242px]" label="Email *" type="email" :rules="[email]" />
    </div>
    <v-textarea v-model="form.body" class="w-full max-w-[500px]" label="Comment *" rows="4" no-resize
      :rules="[required]" />
    <v-btn type="submit" color="primary" prepend-icon="add" aria-label="Add comment"
      :disabled="!isValid || isSubmitting">Add</v-btn>
  </form>
</template>
