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
    <div class="w-full min-h-[calc(100vh-60px)] mt-[60px] pt-12 pb-9 px-[5%] relative">

      <h1>Posts</h1>

      <div class="flex flex-wrap justify-start items-start">
        <div class="w-full lg:w-1/2 max-w-[580px] py-4 pr-8">
          <SearchField v-model="filters.title!" label="Search for the post by title" @search="goToPage(1)" />
          <SearchField v-model="filters.body!" label="Search for the post by text" @search="goToPage(1)" />
        </div>

        <div class="w-full lg:w-1/2 max-w-[580px] py-4">
          <PaginationBar :is-empty="posts.length === 0" :is-loading="isLoading" :current-page="currentPage"
            :pages="pages" :results-per-page="resultsPerPage" :total="total" @change-page="goToPage"
            @change-results-per-page="setResultsPerPage" />
        </div>
      </div>

      <div v-if="posts.length > 0" class="mt-10">
        <ul>
          <li v-for="post in posts" :key="post.id">
            <v-divider />
            <article class="my-6">
              <h2>{{ post.title }}</h2>
              <p>{{ post.body }}</p>
            </article>

            <div class="my-6">
              <v-btn color="primary" aria-label="Show comments" :disabled="openPostId !== null"
                @click="loadComments(post.id)">
                <v-icon icon="comment" />
              </v-btn>
            </div>

            <CommentsPanel v-if="openPostId === post.id" class="my-10" :post-id="post.id" :comments="comments"
              @close="closeComments" @comment-added="loadComments(post.id)">
              <v-expansion-panels>
                <v-expansion-panel>
                  <v-expansion-panel-title hide-actions>Add Post</v-expansion-panel-title>
                  <v-expansion-panel-text>
                    <AddPostForm :user-id="post.user_id" @added="reset" />
                  </v-expansion-panel-text>
                </v-expansion-panel>
              </v-expansion-panels>

              <v-divider />
            </CommentsPanel>
          </li>
        </ul>
      </div>

      <AppSpinner :show="isLoading" />

    </div>
  </div>
</template>
