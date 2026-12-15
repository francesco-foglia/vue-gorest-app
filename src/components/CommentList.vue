<script setup lang="ts">
import type { Comment } from '@/types'

defineProps<{ comments: Comment[] }>()
</script>

<template>
  <h4 class="px-6">Comments ({{ comments.length }})</h4>
  <div v-if="comments.length > 0" class="px-6">
    <div v-for="comment in comments" :key="comment.id" class="mt-7 flex justify-start items-start">
      <div>
        <v-icon icon="person" />&nbsp;
      </div>
      <div>
        <div class="mb-1">
          <small class="bg-[#202124] break-all p-1 rounded">
            {{ comment.name }} - {{ comment.email }}
          </small>
        </div>
        <p>{{ comment.body }}</p>
      </div>
    </div>
  </div>
</template>
