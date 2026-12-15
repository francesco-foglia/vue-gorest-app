import { ref } from 'vue'

const message = ref('')
const isVisible = ref(false)

export function useSnackbar() {
  function showSnackbar(text: string) {
    message.value = text
    isVisible.value = true
  }

  return { message, isVisible, showSnackbar }
}
