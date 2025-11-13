# vue-demo (Frontend)

Singkat: Aplikasi frontend berbasis Vue 3 + Vite. Ini adalah proyek demo / starter untuk UI yang berkomunikasi dengan backend Express.js (repo backend ada di https://github.com/mkom/expressjs-demo).

Teknis & cepat mulai

- Stack: Vue 3 (SFC, `<script setup>`), Vite, Tailwind CSS, Axios (lihat `src/api/axios.js`).
- Struktur penting: `src/main.js`, `src/views/` (Login, Todo, UserProfile), `src/components/`, `src/api/`.

Persyaratan

- Node.js (LTS) dan npm atau pnpm/yarn.

Instalasi & jalankan (development)

1. Pasang dependency:

	npm install

2. Jalankan dev server:

	npm run dev

Build untuk produksi

	npm run build
	npm run preview   # opsional untuk preview build secara lokal

Konfigurasi backend

- Repo backend: https://github.com/mkom/expressjs-demo
- Asumsi default: backend berjalan di http://localhost:4000. Untuk menghubungkan frontend ke backend, set environment variable Vite:

  - Tambahkan di file `.env` atau `.env.development`:

	 VITE_API_BASE_URL=http://localhost:4000

  - Aplikasi menggunakan `import.meta.env.VITE_API_BASE_URL` (cek `src/api/axios.js`). Jika struktur backend berbeda, ubah variabel ini sesuai host/port backend Anda.

Catatan teknis singkat

- Pastikan CORS diaktifkan di backend (repo di atas menjelaskan konfigurasi Express). Jika mengalami masalah API 401/403/ CORS, cek header CORS dan URL base.
- Jika ada masalah dengan Tailwind, jalankan ulang dev server setelah mengubah konfigurasi `tailwind.config.js`.

Troubleshooting cepat

- Build gagal: periksa versi Node.js dan dependency yang hilang (jalankan `npm install`).
- API tidak responsif: verifikasi backend berjalan dan `VITE_API_BASE_URL` benar.

License

- Projek ini mengikuti lisensi yang tercantum di repo (periksa `LICENSE` jika ada). Jika tidak ada, anggap MIT untuk tujuan demo.

Informasi lebih lanjut

- Backend (Express.js demo): https://github.com/mkom/expressjs-demo
