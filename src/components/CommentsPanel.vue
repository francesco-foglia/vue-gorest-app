<script setup lang="ts">
import type { Comment } from '@/types'
import AddCommentForm from './AddCommentForm.vue'
import CommentList from './CommentList.vue'

defineProps<{ postId: number; comments: Comment[] }>()
const emit = defineEmits<{ close: []; 'comment-added': [] }>()
</script>

<template>
  <div class="relative">
    <div class="absolute top-[12px] left-[calc(100%-48px)] lg:left-[calc(50%-48px)] z-[2]">
      <v-icon icon="close" class="bg-[#c2185b] text-white rounded cursor-pointer" aria-label="Close comments"
        @click="emit('close')" />
    </div>

    <div class="w-full lg:w-1/2 mb-10">
      <slot />

      <v-expansion-panels>
        <v-expansion-panel>
          <v-expansion-panel-title hide-actions>Add Comment</v-expansion-panel-title>
          <v-expansion-panel-text>
            <AddCommentForm :post-id="postId" @added="emit('comment-added')" />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </div>

    <CommentList :comments="comments" />
  </div>
</template>
