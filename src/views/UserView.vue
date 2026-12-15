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
    <div class="w-full min-h-[calc(100vh-60px)] mt-[60px] pt-12 pb-6 px-[5%] relative">

      <h1>User</h1>

      <div v-if="user" class="mt-10 mb-9">

        <div class="flex flex-wrap justify-center items-start">
          <div class="w-full lg:w-1/2 my-3">
            <p class="flex justify-start items-start">
              <span class="text-[#c2185b] break-all mr-1">ID: &nbsp;</span>
              <span class="break-all">{{ user.id }}</span>
            </p>
            <p class="flex justify-start items-start">
              <span class="text-[#c2185b] break-all mr-1">Name: &nbsp;</span>
              <span class="break-all">{{ user.name }}</span>
            </p>
            <p class="flex justify-start items-start">
              <span class="text-[#c2185b] break-all mr-1">Email: &nbsp;</span>
              <span class="break-all">{{ user.email }}</span>
            </p>
            <p class="flex justify-start items-start">
              <span class="text-[#c2185b] break-all mr-1">Gender: &nbsp;</span>
              <span class="break-all">{{ user.gender }}</span>
            </p>
            <p class="flex justify-start items-start">
              <span class="text-[#c2185b] break-all mr-1">Status: &nbsp;</span>
              <span class="break-all">{{ user.status }}</span>
            </p>
          </div>

          <div class="w-full lg:w-1/2 my-3">
            <small>Add Post</small>
            <AddPostForm :user-id="user.id" @added="loadPosts" />
          </div>
        </div>

        <div v-if="posts?.length === 0 && !isLoading" class="mt-10">
          <p>There are no posts published by this user</p>
        </div>

        <div v-if="posts?.length" class="mt-10">

          <h2>Posts <span>({{ posts.length }})</span></h2>

          <div v-for="post in posts" :key="post.id" class="my-6">
            <v-divider />

            <article class="my-6">
              <h3>{{ post.title }}</h3>
              <p>{{ post.body }}</p>
            </article>

            <v-btn color="primary" aria-label="Show comments" :disabled="openPostId !== null"
              @click="loadComments(post.id)">
              <v-icon icon="comment" />
            </v-btn>

            <CommentsPanel v-if="openPostId === post.id" class="mt-10" :post-id="post.id" :comments="comments"
              @close="closeComments" @comment-added="loadComments(post.id)" />
          </div>

        </div>

      </div>

      <AppSpinner :show="isLoading" />

    </div>
  </div>
</template>
