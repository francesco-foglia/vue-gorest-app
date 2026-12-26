<script setup lang="ts">
import { watch } from 'vue'
import AddPostForm from '@/components/AddPostForm.vue'
import AppNavbar from '@/components/AppNavbar.vue'
import AppSpinner from '@/components/AppSpinner.vue'
import CommentsPanel from '@/components/CommentsPanel.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import SearchField from '@/components/SearchField.vue'
import { useComments } from '@/composables/useComments'
import { usePagedList } from '@/composables/usePagedList'
import type { Post } from '@/types'

const {
  items: posts, filters, currentPage, resultsPerPage, total, pages, isLoading, track,
  load, goToPage, setResultsPerPage, reset,
} = usePagedList<Post>('posts', ['title', 'body'], 'Error getting posts')
const { comments, openPostId, loadComments, closeComments } = useComments(track)

watch(posts, () => {
  openPostId.value = null
})

load()
</script>

<template>
  <AppNavbar />

  <div class="2xl:container mx-auto">
    <div class="w-full py-10 px-[5%]">

      <h1>Posts</h1>

      <div class="mt-8 flex flex-wrap items-start gap-y-4">
        <div class="w-full lg:w-1/2 max-w-[580px] lg:pr-8 flex flex-col gap-2">
          <SearchField v-model="filters.title!" label="Search for the post by title" @search="goToPage(1)" />
          <SearchField v-model="filters.body!" label="Search for the post by text" @search="goToPage(1)" />
        </div>

        <div class="w-full lg:w-1/2 max-w-[580px]">
          <PaginationBar :is-empty="posts.length === 0" :is-loading="isLoading" :current-page="currentPage"
            :pages="pages" :results-per-page="resultsPerPage" :total="total" @change-page="goToPage"
            @change-results-per-page="setResultsPerPage" />
        </div>
      </div>

      <ul v-if="posts.length > 0" class="mt-8 flex flex-col gap-4">
        <li v-for="post in posts" :key="post.id">
          <v-card>
            <v-card-title tag="h2" class="whitespace-normal">{{ post.title }}</v-card-title>
            <v-card-text>{{ post.body }}</v-card-text>
            <v-card-actions>
              <v-btn color="primary" prepend-icon="comment" aria-label="Show comments" :disabled="openPostId !== null"
                @click="loadComments(post.id)">Comments</v-btn>
            </v-card-actions>

            <CommentsPanel v-if="openPostId === post.id" class="p-4" :post-id="post.id" :comments="comments"
              @close="closeComments" @comment-added="loadComments(post.id)">
              <v-expansion-panels bg-color="surface-light">
                <v-expansion-panel>
                  <v-expansion-panel-title>Add Post</v-expansion-panel-title>
                  <v-expansion-panel-text>
                    <AddPostForm :user-id="post.user_id" @added="reset" />
                  </v-expansion-panel-text>
                </v-expansion-panel>
              </v-expansion-panels>
            </CommentsPanel>
          </v-card>
        </li>
      </ul>

      <AppSpinner :show="isLoading" />

    </div>
  </div>
</template>
