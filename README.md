# 🎓 Kelakon.edu V2 & Kelakon HQ

![Kelakon.edu Banner](https://via.placeholder.com/1000x300/1e3a8a/ffffff?text=Kelakon.edu+-+Portal+Akademik+Pintar+%26+Wellbeing+Mahasiswa)

**Kelakon.edu** adalah portal akademik inovatif berarsitektur *serverless* yang dirancang khusus untuk membantu mahasiswa Indonesia mengelola perkuliahan secara terpusat, mengutamakan privasi data (*Zero-Knowledge*), dan memelihara kesehatan mental (*Digital Wellbeing*).

Proyek ini dilengkapi dengan **Kelakon HQ**, sebuah dasbor admin terpusat untuk mengelola pengguna, kurasi kegiatan, dan memantau kesehatan sistem (*API Health*).

---

## ✨ Fitur Unggulan (Core Value Proposition)

### 🔒 1. Privasi Terjamin (Zero-Knowledge Drive)
*   **Google SSO:** Login cepat dan aman tanpa perlu membuat *password* baru.
*   **Isolasi Folder Otomatis:** Saat mahasiswa menambahkan jadwal Mata Kuliah, sistem otomatis membuat struktur folder terorganisir langsung di dalam **Google Drive pribadi mahasiswa**.
*   Kami **tidak menyimpan** satupun file dokumen/tugas mahasiswa di server pusat. 100% menggunakan kuota Drive pengguna.

### 📅 2. Manajemen Tugas & Sinkronisasi Universal
*   **Papan Kanban Interaktif:** Kelola tugas dengan kolom *To-Do*, *In Progress*, dan *Selesai*.
*   **1-Click Calendar Sync:** Seluruh tenggat waktu tugas, jadwal kuliah, dan agenda kampus otomatis tersinkronisasi ke **Google Calendar**, memunculkan pengingat langsung di *smartphone*.

### 🧠 3. Digital Wellbeing & SDG 3 (Kesehatan Mental)
*   **Academic Burnout Meter:** Indikator visual yang menganalisis beban tugas, jadwal, dan *event* secara *real-time* untuk memperingatkan potensi kelelahan (burnout).
*   **Focus & Mindful Timer (Pomodoro):** Timer bawaan (25 menit fokus, 5 menit istirahat mata) lengkap dengan audio harmonis penanda pergantian sesi.
*   **Mood Tracker:** Lacak kondisi emosional harian dengan saran tindakan yang dipersonalisasi.

### 🤖 4. Asisten Belajar AI (Gemini Integration)
*   Tugas terlalu berat? AI bawaan siap membantu memecah tugas kompleks menjadi langkah-langkah kecil (*micro-steps*) atau merangkum catatan panjang.

### 📱 5. Smart Digest WhatsApp
*   Rekap jadwal, peringatan H-1 tugas, dan rekomendasi kegiatan dikirim otomatis ke WhatsApp mahasiswa setiap pagi via integrasi API Fonnte.
*   **Quiet Hours:** Mahasiswa dapat mengatur jam tenang agar tidak terganggu notifikasi akademik di malam hari.

---

## 🏗️ Arsitektur & Tech Stack

Proyek ini dirancang dengan prinsip **Cost-Effective & Serverless**, meminimalisir biaya *server* bulanan tanpa mengorbankan performa.

*   **Frontend (UI/UX):** HTML5, Vanilla JavaScript, Tailwind CSS (CDN/CLI).
*   **API Gateway & Backend Logic:** Google Apps Script (GAS). Menjembatani klien dengan layanan Google.
*   **Database:** Firebase Firestore (NoSQL) untuk menyimpan profil, status *event*, log aplikasi.
*   **3rd Party Integrations:**
    *   Google Identity Services (OAuth2).
    *   Google Drive API & Google Document API.
    *   Google Calendar API.
    *   Google Gemini AI API (Asisten).
    *   Fonnte API (WhatsApp Gateway & Cron Jobs).

---

## 📂 Struktur Direktori

```text
kelakon-edu26/
│
├── frontend/
│   ├── index.html            # Landing Page & Portal Mahasiswa
│   ├── js/
│   │   ├── app.js            # Core logic (SSO, Caching, Offline mode)
│   │   ├── config.js         # Konfigurasi API Keys (Client-Side)
│   │   └── firestore-service.js
│   ├── css/
│   ├── data/
│   │   └── kampus-indonesia.json
│   │
│   └── admin/                # KELAKON HQ (Dasbor Admin)
│       ├── index.html
│       └── js/
│           └── admin.js      # Logika manajemen admin
│
├── gas-backend/              # Source code Google Apps Script (Opsional di-host terpisah)
│   └── Code.gs
│
└── README.md
```

---

## 🚀 Panduan Instalasi & Pengembangan Lokal

Jika Anda ingin berkontribusi atau menjalankan proyek ini di komputer lokal (Localhost):

1. **Clone Repositori:**
   ```bash
   git clone https://github.com/kelakon-edu/kelakon-edu26.git
   cd kelakon-edu26
   ```

2. **Konfigurasi Lingkungan:**
   Pastikan Anda menyesuaikan variabel lingkungan di file `frontend/js/config.js` (Google Client ID, Firebase Config, dll). *Catatan: File konfigurasi sensitif harus disembunyikan/dikelola melalui Environment Variables saat produksi.*

3. **Jalankan via Live Server (VS Code):**
   * Instal ekstensi **Live Server** di Visual Studio Code.
   * Buka `frontend/index.html` dan klik **Go Live** di pojok kanan bawah.
   * Aplikasi akan berjalan di `http://127.0.0.1:5500`.

---

## 🔄 Pembaruan Versi 2.0 (Terbaru)

Pada iterasi terbaru, Kelakon.edu mengimplementasikan beberapa optimasi tingkat lanjut:
*   ⚡ **Client-Side Caching (SessionStorage):** Data yang jarang berubah di-*cache* selama 5 menit di browser, memangkas *loading time* menjadi 0 detik dan menghemat kuota limit harian API Google Apps Script.
*   📶 **Offline State Handling:** Deteksi pintar jika koneksi internet terputus. Sistem akan langsung menghentikan *request* API dan memunculkan *banner* peringatan, mencegah aplikasi *hang* / *loading* tanpa henti.
*   🔄 **Targeted Refresh UI:** Tombol "Segarkan" di Dasbor Mahasiswa dan Admin HQ yang memuat ulang data spesifik tanpa me-*refresh* keseluruhan halaman browser.
*   🌙 **Dark Mode Terintegrasi:** Dukungan tema gelap menyeluruh dari halaman Landing Page hingga Admin HQ.

---

## 📜 Lisensi & Kontak

**Kelakon.edu** © 2026.
Dikembangkan untuk mendukung produktivitas dan kesejahteraan mahasiswa Indonesia.

Jika ada pertanyaan, masukan, atau laporan *bug*, silakan buka *Issue* di repositori ini atau hubungi tim pengembang via admin panel.