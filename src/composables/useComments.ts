import { ref } from 'vue'
import { api } from '@/services/api'
import type { Comment } from '@/types'
import type { useLoading } from './useLoading'
import { useSnackbar } from './useSnackbar'

export function useComments(track: ReturnType<typeof useLoading>['track']) {
  const { showSnackbar } = useSnackbar()

  const comments = ref<Comment[]>([])
  const openPostId = ref<number | null>(null)

  async function loadComments(postId: number) {
    try {
      const { body } = await track(api.get<Comment[]>(`posts/${postId}/comments`))
      comments.value = body
      openPostId.value = postId
    } catch {
      showSnackbar('Error getting comments')
    }
  }

  async function closeComments() {
    await track(new Promise((resolve) => setTimeout(resolve, 300)))
    openPostId.value = null
  }

  return { comments, openPostId, loadComments, closeComments }
}
