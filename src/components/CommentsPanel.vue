<script setup lang="ts">
import type { Comment } from '@/types'
import AddCommentForm from './AddCommentForm.vue'
import CommentList from './CommentList.vue'

defineProps<{ postId: number; comments: Comment[] }>()
const emit = defineEmits<{ close: []; 'comment-added': [] }>()
</script>

<template>
  <div>
    <div class="flex items-start gap-2 mb-6">
      <div class="w-full lg:w-1/2 flex flex-col gap-4">
        <slot />

        <v-expansion-panels bg-color="surface-light">
          <v-expansion-panel>
            <v-expansion-panel-title>Add Comment</v-expansion-panel-title>
            <v-expansion-panel-text>
              <AddCommentForm :post-id="postId" @added="emit('comment-added')" />
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </div>

      <v-btn icon="close" variant="text" aria-label="Close comments" @click="emit('close')" />
    </div>

    <CommentList :comments="comments" />
  </div>
</template>
