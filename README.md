<div align="center">

# 🔥 Blue Flame AI Chat

[![Issues](https://img.shields.io/github/issues/nazedev/blue-flame?style=for-the-badge&color=blue)](https://github.com/nazedev/blue-flame/issues)
[![Pull Requests](https://img.shields.io/github/issues-pr/nazedev/blue-flame?style=for-the-badge&color=green)](https://github.com/nazedev/blue-flame/pulls)
[![Stars](https://img.shields.io/github/stars/nazedev/blue-flame?style=for-the-badge&color=gold)](https://github.com/nazedev/blue-flame/stargazers)
[![Forks](https://img.shields.io/github/forks/nazedev/blue-flame?style=for-the-badge&color=orange)](https://github.com/nazedev/blue-flame/network/members)
[![License](https://img.shields.io/github/license/nazedev/blue-flame?style=for-the-badge&color=red)](https://github.com/nazedev/blue-flame/blob/main/LICENSE)
<br>
![Visitors](https://visitor-badge.laobi.icu/badge?page_id=nazedev.blue-flame)

Aplikasi Chatbot AI mutakhir dengan antarmuka yang modern, cepat, dan responsif. Mendukung lebih dari 50+ model AI ternama (termasuk Neosantara, Google, Anthropic, OpenAI, xAI) serta kapabilitas *Image Generation* dan pemrosesan lampiran dokumen/gambar.

</div>

---

## ✨ Fitur Utama

- 💬 **Multi-Model Support:** Terhubung mulus dengan berbagai raksasa model AI terkemuka.
- 🎨 **Image Generation:** Mendukung pembuatan gambar (Imagen 4.0, SDXL, Titan, Grok Imagine).
- 📎 **File & Image Uploads:** Analisis visual gambar dan dokumen secara *real-time*.
- ⚡ **Super Fast UI:** Dibangun dengan React + Vite dan TailwindCSS V4 untuk desain elegan (*glassmorphism*, animasi dinamis).
- 💾 **Local Storage History:** Riwayat obrolan tersimpan otomatis dengan aman di perangkat lokal menggunakan IndexedDB (localForage).
- 🐳 **Docker & HuggingFace Ready:** Arsitektur tangguh siap pasang yang dikemas khusus agar kompatibel 100% dengan infrastruktur HuggingFace Spaces.

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS v4, Lucide Icons, Marked, DOMPurify, Mermaid.
- **Backend:** Node.js, Express.js, Multer (File Handling), OpenAI SDK (Universal AI Wrapper).
- **Deployment:** Docker (Multi-stage build).

---

## 📁 Struktur Folder

```text
blue-flame/
├── frontend/             # ⚛️ Aplikasi Antarmuka (React + Vite)
│   ├── src/              # Kode utama frontend (komponen, hooks, API service)
│   ├── public/           # Aset statis frontend
│   ├── package.json      # Dependencies frontend
│   └── vite.config.js    # Konfigurasi bundler Vite
├── backend/              # ⚙️ Server API (Node.js + Express)
│   ├── routes/           # Pengaturan rute REST API (chat.js)
│   ├── tmp/              # Penyimpanan sementara file upload (Auto-cleaned)
│   ├── package.json      # Dependencies backend
│   └── server.js         # Entry point aplikasi backend
├── .env.example          # 🔑 Template konfigurasi kunci rahasia
├── .gitignore            # Git exclusion rules
├── .dockerignore         # Docker exclusion rules
└── Dockerfile            # 🐳 Orkestrasi wadah utama (HuggingFace Standart)
```

---

## 🔐 Konfigurasi Environment (`.env`)

Sebelum menjalankan aplikasi, pastikan kamu membuat file **`.env`** di folder **root** (paling luar) berdasarkan file `.env.example`.

Isi dari `.env` harus seperti ini:

```env
# Alamat URL tempat backend beroperasi (Gunakan localhost untuk pengembangan)
VITE_API_URL=http://localhost:3000/api/chat

# API Key utama kamu (Wajib diisi agar AI bisa membalas)
NAI_API_KEY=isi_dengan_api_key_neosantara_kamu
```

---

## 🚀 Cara Menjalankan

Kamu bisa menjalankan aplikasi ini dengan 2 metode: **Cara Instan (Docker)** atau **Cara Manual (Terpisah)**.

### Metode 1: Menggunakan Docker (Rekomendasi 1x Run) 🐳

Sangat disarankan jika kamu ingin mensimulasikan lingkungan *production* atau saat ingin mem-*publish* proyek ini.

1. Pastikan **Docker** sudah terinstall dan menyala.
2. Buka terminal di folder root proyek ini.
3. Jalankan perintah untuk merakit (build) dan menyalakan (run) wadahnya:

```bash
# Merakit Docker Image
docker build -t blue-flame-ai .

# Menjalankan Container di latar belakang pada Port 7860
docker run -d -p 7860:7860 --name blue-flame-app blue-flame-ai
```

> **Akses Aplikasi:** Buka browser dan pergi ke `http://localhost:7860`

---

### Metode 2: Cara Manual (Development / Terpisah) 💻

Gunakan cara ini jika kamu ingin mengedit dan melihat perubahan kode secara langsung (*hot-reload*). Kamu perlu menjalankan 2 terminal secara terpisah.

**Terminal 1 (Backend):**
```bash
cd backend
npm install
npm run dev
```
*(Backend akan menyala di Port 3000)*

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
npm run dev
```
*(Frontend akan menyala dan memberikanmu URL lokal seperti `http://localhost:5173`)*

---

## ☁️ Deployment ke HuggingFace Spaces

Aplikasi ini sudah dirancang 100% kompatibel dengan infrastruktur **HuggingFace Docker Space**.

1. Buat **Space** baru di [HuggingFace](https://huggingface.co/spaces).
2. Pilih jenis Space: **Docker** (pilih templat *Blank*).
3. Upload seluruh file dari proyek ini ke repositori Space tersebut.
4. Pergi ke tab **Settings** di Space kamu.
5. Pada bagian **Variables and secrets**, buat *Secret* baru:
   - Nama: `NAI_API_KEY`
   - Nilai: *(API Key kamu)*
6. HuggingFace akan otomatis membangun dan menghidupkan aplikasi dalam beberapa menit!

---

<div align="center">
Made with ❤️ by <a href="https://github.com/nazedev">NazeDev</a>
</div>
