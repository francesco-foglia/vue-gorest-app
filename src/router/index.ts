import { createRouter, createWebHistory, type RouterHistory } from 'vue-router'

export function createAppRouter(history: RouterHistory = createWebHistory()) {
  return createRouter({
    history,
    routes: [
      { path: '/users', name: 'users', component: () => import('@/views/UsersView.vue') },
      { path: '/:pathMatch(.*)*', redirect: '/users' },
    ],
  })
}
