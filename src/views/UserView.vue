<script setup lang="ts">
import { ref, watch } from 'vue'
import AddPostForm from '@/components/AddPostForm.vue'
import AppNavbar from '@/components/AppNavbar.vue'
import AppSpinner from '@/components/AppSpinner.vue'
import CommentsPanel from '@/components/CommentsPanel.vue'
import { useComments } from '@/composables/useComments'
import { useLoading } from '@/composables/useLoading'
import { useSnackbar } from '@/composables/useSnackbar'
import { api } from '@/services/api'
import type { Post, User } from '@/types'

const props = defineProps<{ id: string }>()

const userFields = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'gender', label: 'Gender' },
  { key: 'status', label: 'Status' },
] as const

const { isLoading, track } = useLoading()
const { showSnackbar } = useSnackbar()
const { comments, openPostId, loadComments, closeComments } = useComments(track)

const user = ref<User | null>(null)
const posts = ref<Post[] | null>(null)

async function loadUser() {
  try {
    const { body } = await track(api.get<User>(`users/${props.id}`))
    user.value = body
  } catch {
    showSnackbar('Error getting user')
  }
}

async function loadPosts() {
  try {
    const { body } = await track(api.get<Post[]>(`users/${props.id}/posts`))
    posts.value = body
  } catch {
    showSnackbar('Error getting posts')
  }
}

watch(
  () => props.id,
  () => {
    loadUser()
    loadPosts()
  },
  { immediate: true },
)
</script>

<template>
  <AppNavbar />

  <div class="2xl:container mx-auto">
    <div class="w-full py-10 px-[5%]">

      <h1>User</h1>

      <template v-if="user">
        <div class="mt-8 grid lg:grid-cols-2 items-start gap-4">
          <v-card>
            <v-list>
              <v-list-item v-for="{ key, label } in userFields" :key="key">
                <v-list-item-subtitle>{{ label }}</v-list-item-subtitle>
                <v-list-item-title class="whitespace-normal break-all">{{ user[key] }}</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-card>

          <v-card title="Add Post">
            <v-card-text>
              <AddPostForm :user-id="user.id" @added="loadPosts" />
            </v-card-text>
          </v-card>
        </div>

        <p v-if="posts?.length === 0 && !isLoading" class="mt-8">There are no posts published by this user</p>

        <template v-if="posts?.length">
          <h2 class="mt-8">Posts ({{ posts.length }})</h2>

          <v-card v-for="post in posts" :key="post.id" class="mt-4">
            <v-card-title tag="h3" class="whitespace-normal">{{ post.title }}</v-card-title>
            <v-card-text>{{ post.body }}</v-card-text>
            <v-card-actions>
              <v-btn color="primary" prepend-icon="comment" aria-label="Show comments" :disabled="openPostId !== null"
                @click="loadComments(post.id)">Comments</v-btn>
            </v-card-actions>

            <CommentsPanel v-if="openPostId === post.id" class="p-4" :post-id="post.id" :comments="comments"
              @close="closeComments" @comment-added="loadComments(post.id)" />
          </v-card>
        </template>
      </template>

      <AppSpinner :show="isLoading" />

    </div>
  </div>
</template>
