import { createRouter, createWebHistory, type RouterHistory } from 'vue-router'
import { isLoggedIn } from '@/services/auth'

export function createAppRouter(history: RouterHistory = createWebHistory()) {
  const router = createRouter({
    history,
    routes: [
      { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue') },
      { path: '/users', name: 'users', component: () => import('@/views/UsersView.vue') },
      { path: '/users/:id', name: 'user', component: () => import('@/views/UserView.vue'), props: true },
      { path: '/posts', name: 'posts', component: () => import('@/views/PostsView.vue') },
      { path: '/:pathMatch(.*)*', redirect: '/users' },
    ],
  })

  router.beforeEach((to) => {
    if (!isLoggedIn.value && to.name !== 'login') return { name: 'login' }
    if (isLoggedIn.value && to.name === 'login') return { name: 'users' }
  })

  return router
}
