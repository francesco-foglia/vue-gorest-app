<script setup lang="ts">
import type { Comment } from '@/types'

defineProps<{ comments: Comment[] }>()
</script>

<template>
  <h4>Comments ({{ comments.length }})</h4>
  <v-list v-if="comments.length > 0">
    <v-list-item v-for="comment in comments" :key="comment.id" class="px-0" prepend-icon="person">
      <v-list-item-title class="whitespace-normal break-all">{{ comment.name }} - {{ comment.email }}</v-list-item-title>
      <p class="text-sm opacity-70">{{ comment.body }}</p>
    </v-list-item>
  </v-list>
</template>
