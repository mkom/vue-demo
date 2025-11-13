<template>
  <div class="max-w-md mx-auto bg-white p-6 rounded-xl shadow">
    <h1 class="text-2xl font-bold mb-4">Login</h1>
    <form @submit.prevent="login">
      <div>
         <input v-model="email" type="email" placeholder="Email" class="input mb-1" />
        <p class="mb-3 text-sm/6 text-gray-600">user@example.com</p>
      </div>
      <div>
        <input v-model="password" type="password" placeholder="Password" class="input mb-1" />
        <p class="mb-3 text-sm/6 text-gray-600">password123</p>
      </div>
      <button type="submit" class="btn w-full" :disabled="loading">
        {{ loading ? 'Loading...' : 'Login' }}
      </button>
    </form>
    <p v-if="error" class="text-red-500 mt-2">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api, { setAuthToken } from '../api/axios'
import { useRouter, useRoute } from 'vue-router'

// - Fungsi `login` memanggil POST /auth/login dan mengharapkan respons
//   yang berisi { token }.
// - Jika token tidak dikembalikan, dianggap gagal.
// - `setAuthToken(token)` menyimpan token (localStorage jika tersedia)
//   dan mengatur header default axios agar request berikutnya memakai token.

const router = useRouter()
const route = useRoute()
const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function login() {
  loading.value = true
  error.value = ''
  try {
    // Panggil endpoint login
    const { data } = await api.post('/auth/login', {
      email: email.value,
      password: password.value,
    })

    // Backend wajib mengembalikan token pada login sukses.
    if (!data || !data.token) {
      throw new Error('Token tidak dikembalikan oleh endpoint login')
    }

    // Simpan token dan set header Authorization untuk request berikutnya.
    setAuthToken(data.token)

    // Penuhi redirect bila ada, atau fallback ke profile.
    const redirectTo = route.query?.redirect ? String(route.query.redirect) : '/profile'
    router.push(redirectTo)
  } catch (e) {
    // Tampilkan pesan untuk pengguna.
    error.value = 'Login gagal, periksa email/password'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.input {
  @apply w-full border rounded-lg px-3 py-2;
}
.btn {
  @apply bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700;
}
</style>
