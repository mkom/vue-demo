<template>
    <div class="max-w-md mx-auto mt-8">
        <div class="bg-white rounded-xl shadow p-6">
            <div class="flex items-center justify-between gap-4 mb-4">
                <h1 class="text-2xl font-bold ">User Profile</h1>
                <div>
                    <router-link to="/todos" class="text-blue-600 hover:underline">Todo</router-link>
                    <button @click="logout" class="text-sm text-gray-600 hover:underline">Logout</button>
                </div>
            </div>
            <form @submit.prevent>
                <div class="mb-4">
                    <label class="block mb-1">Name</label>
                    <input v-model="profile.name" @input="onInput" class="border rounded w-full p-2" type="text" />
                </div>
                <div class="mb-4">
                    <label class="block mb-1">Email</label>
                    <input v-model="profile.email" @input="onInput" class="border rounded w-full p-2" type="email" />
                </div>
                <div class="mb-4">
                    <label class="block mb-1">Profile Picture</label>
                    <input v-model="profile.profilePicture" @input="onInput" class="border rounded w-full p-2" type="text" placeholder="URL" />
                    <img v-if="profile.profilePicture" :src="profile.profilePicture" alt="Profile" class="mt-2 w-24 h-24 object-cover rounded-full" />
                </div>
            </form>
            <div v-if="saving" class="text-blue-500">Saving...</div>
            <div v-else-if="saved" class="text-green-500">Saved!</div>
            <div v-if="error" class="text-red-500 mt-2">{{ error }}</div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import api, { getAuthToken, clearAuthToken } from '../api/axios'
import { useRouter } from 'vue-router'

// State profile.
const profile = reactive({ name: '', email: '', profilePicture: '' })
const saving = ref(false)
const saved = ref(false)
const error = ref('')
let saveTimeout = null
let savedTimeout = null

const router = useRouter()

async function fetchProfile() {
  try {
    const token = getAuthToken()
    if (!token) {
      error.value = 'Tidak terautentikasi. Silakan login.'
      return
    }

  // Tidak menambahkan header manual — axios sudah menambahkan Authorization
  // bila token tersedia (lihat interceptor di api/axios).
  const { data } = await api.get('/profile')
  profile.name = data.name || ''
  profile.email = data.email || ''
  profile.profilePicture = data.profilePicture || ''
  } catch (e) {
    // Detail error bisa dilihat di console.
    error.value = 'Gagal mengambil data profile'
  }
}

function onInput() {
  // Saat user mengetik: tunjukkan indikator Saving... untuk feedback.
  // Permintaan disederhanakan/debounce (2s) agar tidak mengirim request tiap tombol.
  saved.value = false
  saving.value = true
  if (saveTimeout) clearTimeout(saveTimeout)
  saveTimeout = setTimeout(() => {
    saveProfile()
  }, 2000)
}

async function saveProfile() {
  saving.value = true
  error.value = ''
  try {
    const token = getAuthToken()
    if (!token) {
      // Jika tidak ada token.
      error.value = 'Tidak terautentikasi. Silakan login.'
      return
    }

    // Kirim PATCH ke server; axios menambahkan header Authorization.
    await api.patch('/profile', profile)
    saved.value = true
    // Tampilkan pesan 'Saved!' sebentar lalu hilangkan.
    if (savedTimeout) clearTimeout(savedTimeout)
    savedTimeout = setTimeout(() => {
      saved.value = false
      savedTimeout = null
    }, 2000)
  } catch (e) {
    error.value = 'Gagal menyimpan data profile'
  } finally {
    saving.value = false
  }
}

// Gunakan lifecycle hook agar perilaku konsisten saat mount; juga memudahkan testing.
onMounted(fetchProfile)

// Logout: hapus token dan arahkan ke login. Router akan mencegah akses.
function logout() {
  try {
    clearAuthToken()
  } finally {
    router.push('/login')
  }
}

onBeforeUnmount(() => {
  if (saveTimeout) clearTimeout(saveTimeout)
  if (savedTimeout) clearTimeout(savedTimeout)
})
</script>
