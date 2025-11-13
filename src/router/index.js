import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import UserProfile from '../views/UserProfile.vue'
import TodoView from '../views/TodoView.vue'
import { getAuthToken } from '../api/axios'

/*
  - Pengaturan rute
  - Membaca token dilakukan lewat `getAuthToken()` agar akses storage dibungkus try/catch.
*/

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: LoginView },
  { path: '/profile', component: UserProfile, meta: { requiresAuth: true } },
  { path: '/todos', component: TodoView, meta: { requiresAuth: true } },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Guard global: jika rute butuh auth tapi token tidak ada -> pergi ke /login
router.beforeEach((to, from, next) => {
  const requiresAuth = !!to.meta?.requiresAuth
  const token = getAuthToken()

  if (requiresAuth && !token) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
