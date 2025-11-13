<template>
  <div class="max-w-md mx-auto mt-8">
    <div class="bg-white rounded-xl shadow p-6">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-2xl font-bold">Todos</h1>
        <router-link to="/profile" class="text-blue-600 hover:underline">Profile</router-link>
      </div>

      <form @submit.prevent="addTodo" class="mb-4 flex gap-2">
        <input v-model="newTodo" type="text" placeholder="Add a todo" class="flex-1 border rounded p-2" />
        <button type="submit" class="bg-blue-600 text-white px-4 rounded">Add</button>
      </form>

      <div v-if="loading" class="text-gray-500 mb-2">Loading...</div>
      <div v-if="error" class="text-red-500 mb-2">{{ error }}</div>

      <ul>
        <li v-for="item in todos" :key="item.id || item._raw?._id" class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-3 w-full">
            <!-- Display text when not editing; show input when editing -->
            <div class="flex-1">
              <span v-if="editingId !== (item.id || item._raw?._id)" class="break-words">{{ item.text || '—' }}</span>
              <input
                v-else
                v-model="item.editText"
                @keyup.enter="saveEdit(item)"
                @keyup.esc="cancelEdit(item)"
                class="w-full border-b focus:outline-none"
              />
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button v-if="editingId !== (item.id || item._raw?._id)" @click="startEdit(item)" class="text-sm text-blue-600">Edit</button>
            <button v-else @click="saveEdit(item)" class="text-sm text-green-600">Save</button>
            <button v-if="editingId === (item.id || item._raw?._id)" @click="cancelEdit(item)" class="text-sm text-gray-600">Cancel</button>
            <button @click="deleteTodo(item)" class="text-red-500">Delete</button>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api/axios'

const todos = ref([])
const newTodo = ref('')
const loading = ref(false)
const error = ref('')

// id todo yang sedang diedit (dalam bentuk id yang dinormalisasi)
const editingId = ref(null)

 async function fetchTodos() {
  // Ambil daftar todo dari server dan normalisasi field untuk UI.
  loading.value = true
  error.value = ''
  try {
    const { data } = await api.get('/todos')
    // Jika server mengembalikan null/undefined, fallback ke array kosong.
    todos.value = (data || []).map(item => ({
      id: item.id || item._id,
      text: item.text ?? item.title ?? item.name ?? '',
      completed: !!item.completed,
      _raw: item,
    }))
  } catch (e) {
    // Pesan error sederhana untuk tampilan; detail error ada di console saat debugging.
    error.value = 'Gagal memuat todos'
  } finally {
    loading.value = false
  }
 }

async function addTodo() {
  // Tambah todo baru; cegah input kosong atau hanya spasi.
  const text = newTodo.value && newTodo.value.trim()
  if (!text) return
  try {
    const { data } = await api.post('/todos', { title: text, completed: false })
    const item = {
      id: data.id || data._id,
      text: data.text ?? data.title ?? data.name ?? text,
      completed: !!data.completed,
      _raw: data,
    }
    // Taruh di awal agar item terbaru terlihat tanpa scroll.
    todos.value.unshift(item)
    newTodo.value = ''
  } catch (e) {
    error.value = 'Gagal menambah todo'
  }
}

let saveInProgress = false
async function updateTodo(item) {
  // Simpan perubahan todo ke server (PATCH).
  // Mutex sederhana (`saveInProgress`) untuk mencegah PATCH paralel.
  if (saveInProgress) return
  saveInProgress = true
  try {
    const id = item.id || item._raw?.id || item._raw?._id
    if (!id) throw new Error('Missing id')
    await api.patch(`/todos/${id}`, { title: item.text, completed: item.completed })
  } catch (e) {
    error.value = 'Gagal menyimpan perubahan'
  } finally {
    saveInProgress = false
  }
}

async function deleteTodo(item) {
  try {
    const id = item.id || item._raw?.id || item._raw?._id
    if (!id) throw new Error('Missing id')
    await api.delete(`/todos/${id}`)
    todos.value = todos.value.filter(t => (t.id || t._raw?.id || t._raw?._id) !== id)
  } catch (e) {
    error.value = 'Gagal menghapus todo'
  }
}

function startEdit(item) {
  // Masuk mode edit: simpan id yang sedang diedit dan buffer teks di `editText`.
  // Ini memungkinkan Cancel mengembalikan teks lama tanpa memanggil API.
  const id = item.id || item._raw?.id || item._raw?._id
  editingId.value = id
  item.editText = item.text
}

function cancelEdit(item) {
  // Batalkan edit: kembalikan buffer edit ke nilai asli dan keluar dari mode edit.
  if (item.editText !== undefined) {
    item.editText = item.text
  }
  editingId.value = null
}

async function saveEdit(item) {
  // Terapkan perubahan dari buffer dan simpan ke server.
  // Validasi : tidak boleh menyimpan string kosong.
  const newText = (item.editText || '').toString().trim()
  if (!newText) {
    error.value = 'Isi tidak boleh kosong'
    return
  }
  item.text = newText
  await updateTodo(item)
  editingId.value = null
}

onMounted(fetchTodos)

</script>
