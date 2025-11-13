import axios from 'axios'

/*
  - Menyediakan satu instance axios yang dipakai aplikasi agar konfigurasi
    (baseURL, timeout, headers, interceptor) konsisten di seluruh kode.
  - Menyediakan helper untuk menyimpan / menghapus token otentikasi.
  - Penyimpanan token menggunakan localStorage (jika tersedia).
  - Interceptor response hanya membersihkan token saat 401; dan redirect ke login.
*/

const baseURL = import.meta.env.VITE_API_BASE_URL || ''

const api = axios.create({
  baseURL,
  // Timeout default (ms)
  // untuk menghindari request yang menggantung saat backend tidak responsif.
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json;charset=utf-8',
  },
})

// Interceptor request: jika token tersimpan, tambahkan header Authorization.
api.interceptors.request.use(
  config => {
    config.headers = config.headers || {}
    try {
      const token = localStorage.getItem('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (e) {
      console.warn('Gagal mengakses localStorage untuk mengambil token otentikasi.')
    }
    return config
  },
  error => Promise.reject(error)
)

// Interceptor response: jika menerima 401, hapus token tersimpan.
api.interceptors.response.use(
  response => response,
  error => {
    if (error?.response?.status === 401) {
      try {
        localStorage.removeItem('token')
      } catch (e) {
        // Abaikan jika storage tidak dapat diakses.
      }
    }
    return Promise.reject(error)
  }
)

/**
 * Simpan token otentikasi untuk dipakai di request berikutnya.
 * Menyimpan ke localStorage jika tersedia.
 * Dipanggil setelah login sukses.
 */
export function setAuthToken(token) {
  if (token) {
    try {
      localStorage.setItem('token', token)
    } catch (e) {
      // Jika localStorage dibatasi, tetap set header agar sesi sekarang bisa
    }
    api.defaults.headers.Authorization = `Bearer ${token}`
  } else {
    // Jika token falsy, hapus token dari storage dan header default.
    try {
      localStorage.removeItem('token')
    } catch (e) {}
    delete api.defaults.headers.Authorization
  }
}

/**
 * Hapus token dari axios defaults dan persistent storage.
 * Digunakan saat logout atau saat token tidak valid lagi.
 */
export function clearAuthToken() {
  try {
    localStorage.removeItem('token')
  } catch (e) {}
  delete api.defaults.headers.Authorization
}

/**
 * Baca token yang tersimpan. Mengembalikan `null` bila tidak ada
 * token atau akses storage diblokir.
 */
export function getAuthToken() {
  try {
    return localStorage.getItem('token')
  } catch (e) {
    return null
  }
}

export default api
