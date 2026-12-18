# Kelakon.edu V2 & Kelakon HQ

**Kelakon.edu** adalah portal akademik berbasis web berarsitektur *serverless* yang dirancang untuk membantu mahasiswa Indonesia mengelola perkuliahan secara terpusat, menjaga privasi data lewat penyimpanan **Google Drive pribadi**, serta mendukung kesehatan mental mahasiswa (**Digital Wellbeing / SDG 3**).

Proyek ini dilengkapi dengan **Kelakon HQ** (`/admin/`), dasbor pengelola untuk memantau statistik pengguna lintas provinsi, mengelola akun dan peran (*role*), menerbitkan pengumuman global, mengkurasi info kegiatan, serta memeriksa status koneksi layanan AI & WhatsApp.

| Tautan | Alamat |
| :--- | :--- |
| **Aplikasi Web (Live)** | https://kelakon-edu2026.netlify.app/ |
| **Video Demo** | https://drive.google.com/file/d/1QwAwQC4THF2u9-17Op0wI9bUqi-MNP9R/view?usp=sharing |
| **Repositori GitHub** | https://github.com/kelakon-edu/kelakon-edu26 |

---

## Panduan Akses & Pengujian (Untuk Dewan Juri)

### 1. Portal Mahasiswa
Kelakon.edu menggunakan autentikasi **Google OAuth 2.0 (SSO)** sehingga tidak menyimpan kata sandi pengguna. Tersedia dua cara pengujian:

* **Opsi A — Coba Akun Demo (Direkomendasikan)**
  Klik tombol **"Coba Akun Demo"** pada halaman utama untuk langsung masuk tanpa login Google dan tanpa memberikan izin akses akun apa pun.
  * Profil simulasi: **Nadia Putri Rahmawati (Demo)** (`nadia.demo@kelakon.edu`)
  * **PIN Kunci Layar Demo:** `123456`
  * Fitur yang tersedia dalam simulasi: Dashboard & Burnout Meter, 4 Mata Kuliah & contoh file folder, Papan Kanban Tugas (tambah, geser status, hapus), Jadwal Harian, Penunjang Kuliah, Kalender Akademik, Cek Kuota Drive, Profil, serta simulasi respons Asisten Belajar AI.

* **Opsi B — Login Akun Google Pribadi**
  Klik **"Masuk"** atau **"Daftar Akun"**, lalu pilih akun Google. Jika muncul jendela persetujuan izin Google untuk akses **Google Drive** dan **Google Calendar**, silakan centang izin yang diminta agar pembuatan folder mata kuliah, unggah file, dan sinkronisasi kalender dapat berjalan penuh.

### 2. Panel Pengelola — Kelakon HQ (`/admin/`)
Halaman pengelola dilindungi **Role-Based Access Control (RBAC)** berbasis Cloud Firestore (`role == 'ADMIN'`). Karena menggunakan autentikasi Google OAuth (bukan *password* statis), kredensial akun pemilik tidak dipublikasikan di repositori publik ini demi keamanan.

* Seluruh alur fitur **Kelakon HQ** (manajemen pengguna, pengumuman global, info kegiatan, cek status API Gemini & Fonnte, serta uji kirim pesan WhatsApp) ditampilkan lengkap pada **Video Demo** di tautan atas.
* Apabila Dewan Juri memerlukan akses uji langsung ke halaman `/admin/`, silakan hubungi tim melalui kontak di bagian bawah untuk pengaktifan sementara peran `ADMIN` pada akun Google penguji.

---

## Fitur Utama

### 1. Ruang Kerja Akademik & Privasi Google Drive Pribadi
* **Google SSO & Isolasi Penyimpanan:** Setiap mata kuliah terhubung langsung ke folder khusus di **Google Drive pribadi pengguna**, bukan di server pengembang.
* **Manajemen File Langsung:** Membuat dokumen Google Docs catatan baru langsung dari detail mata kuliah, mengunggah file tugas/materi hingga **50 MB** (atau menyimpan tautan Drive), serta memantau **kuota Google Drive** dengan indikator warna otomatis (biru, oranye ≥75%, merah ≥90%, atau hijau untuk akun *unlimited*).
* **Multi-Semester:** Perpindahan data mata kuliah, jadwal, tugas, dan kalender berdasarkan semester aktif (`localStorage`).

### 2. Manajemen Tugas, Jadwal & Sinkronisasi Google Calendar
* **Papan Kanban Tugas:** Mengelompokkan tugas ke dalam kolom *To-Do*, *In Progress*, dan *Selesai*, dilengkapi penanda tenggat otomatis (`Terlewat`, `Hari ini!`, `H-X`) dan operasi CRUD penuh.
* **Jadwal Kuliah Harian:** Menampilkan jadwal per hari yang terurut otomatis berdasarkan jam mulai, lengkap dengan informasi ruangan.
* **Penunjang Kuliah (Events):** Mengelola agenda seminar, lomba, dan organisasi pribadi maupun rekomendasi global dari Kelakon HQ, termasuk *preview* pamflet/PDF di dalam modal.
* **Kalender Akademik & Sinkronisasi Google Calendar:** Mencatat agenda penting per semester serta menyinkronkan tenggat tugas, agenda penunjang kuliah, dan kalender akademik ke Google Calendar pengguna.

### 3. Digital Wellbeing & SDG 3
* **Academic Burnout Meter:** Indikator beban akademik *real-time* yang dihitung dari jumlah tugas mendesak, kelas hari ini, total tugas aktif, dan agenda terdekat dengan tiga status: *Seimbang*, *Padat Terkendali*, dan *Waspada Burnout*.
* **Focus & Mindful Timer (Pomodoro):** Sesi fokus 25 menit dan jeda istirahat mata 5 menit (aturan 20-20-20), dilengkapi dentang bel harmonis 5x melalui **Web Audio API** dan dukungan notifikasi browser.
* **Daily Mood Check-in:** Pencatatan kondisi harian (*Tenang*, *Fokus*, *Lelah*, *Kewalahan*) yang tersimpan secara lokal per hari dengan saran tindakan singkat.

### 4. Asisten Belajar AI (Gemini)
* Membantu mahasiswa memahami materi, merangkum catatan, atau memecah tugas berat menjadi langkah-langkah kecil sesuai konteks mata kuliah yang dipilih, dengan tombol salin cepat ke *clipboard*.

### 5. Notifikasi WhatsApp (Fonnte)
* Mahasiswa dapat mengatur preferensi *Smart Digest* (status aktif, jam kirim, dan *Quiet Hours*) dari halaman Profil.
* Pengujian pengiriman pesan WhatsApp dan pengecekan konektivitas API Fonnte terintegrasi di panel **Kelakon HQ**.

### 6. Halaman Utama Interaktif & Kemudahan Penggunaan
* **Peta Sebaran 38 Provinsi Indonesia:** Visualisasi SVG interaktif pada *landing page* (mendukung mode terang/gelap dan *tooltip*) yang membaca data agregasi publik (`publik/sebaran`) dari Cloud Firestore.
* **Pencarian Kampus Cerdas:** Dataset `kampus-indonesia.json` yang mendukung pencarian berdasarkan provinsi maupun lintas provinsi, singkatan, multi-kata, akronim otomatis, serta opsi input manual.
* **Mode Gelap & Banner Pengumuman:** Dukungan *Dark Mode* menyeluruh dan tampilan pengumuman global dari Kelakon HQ.
* **Kunci Layar PIN 6 Digit:** Fitur kunci sementara tampilan aplikasi di browser menggunakan PIN pengguna (dapat diubah dari halaman Profil).

### 7. Kelakon HQ (`/admin/`)
* Manajemen daftar pengguna (termasuk perubahan status dan peran `ADMIN`).
* Penerbitan pengumuman global ke dashboard mahasiswa dan kurasi info kegiatan rekomendasi.
* Pemantauan koneksi API layanan (**Gemini AI** & **WhatsApp Fonnte**) serta fitur **Uji Kirim WhatsApp**.

---

## Arsitektur & Teknologi

Kelakon.edu V2 dirancang dengan arsitektur *serverless* hemat biaya:

* **Frontend:** HTML5, Vanilla JavaScript, Tailwind CSS.
* **Autentikasi & Basis Data Klien:** Google Identity Services (OAuth 2.0), Firebase Authentication, dan **Cloud Firestore** untuk data profil, mata kuliah, tugas, jadwal, kegiatan, kalender, pengumuman, statistik publik, dan verifikasi peran admin.
* **Integrasi API Langsung (Sisi Klien):** Google Drive REST API (manajemen folder, dokumen, unggahan, dan kuota) serta Google Calendar REST API (sinkronisasi agenda).
* **Backend Gateway:** **Google Apps Script** (`backend-gas/Code.gs`) untuk pemanggilan **Google Gemini AI API**, pemeriksaan kesehatan API, pengujian pengiriman pesan **Fonnte WhatsApp API**, dan verifikasi sesi admin ke Firestore.

### Keamanan & Ketahanan Sistem
* **Sanitasi Input & Anti-XSS:** Utilitas `escapeHtml_`, `escapeJsAttr_`, dan `sanitizeUrl_` diterapkan saat merender data ke DOM serta memblokir skema URL berbahaya (`javascript:`, `data:`, `vbscript:`).
* **Pemisahan Kunci Rahasia:** Token backend sensitif (`GEMINI_API_KEY`, `FONNTE_TOKEN`, `FIREBASE_API_KEY`) disimpan di **Script Properties** Google Apps Script — tidak ditulis di kode repositori publik. File `frontend/js/config.js` hanya memuat konfigurasi publik sisi klien.
* **Penanganan Sesi & Jaringan:** Token akses Google memiliki batas waktu lokal 55 menit, deteksi *offline/online* otomatis menampilkan *banner* peringatan saat internet terputus, dan tombol *Segarkan* memuat ulang data halaman aktif tanpa me-*refresh* seluruh browser.
* **Notifikasi Terpadu:** Seluruh dialog `window.alert()` dialihkan ke komponen *Toast* yang lebih rapi.

---

## Struktur Direktori

```text
kelakon-edu26/
│
├── backend-gas/
│   └── Code.gs                  # Google Apps Script (Gemini AI, Fonnte WA, verifikasi admin)
│
├── frontend/
│   ├── index.html               # Landing Page & Portal Mahasiswa
│   ├── css/                     # Stylesheet aplikasi
│   ├── data/
│   │   └── kampus-indonesia.json # Dataset perguruan tinggi Indonesia
│   ├── js/
│   │   ├── app.js               # Logika UI, OAuth, Demo Mode, Wellbeing, Peta 38 Provinsi
│   │   ├── config.js            # Konfigurasi publik klien (Client ID, Firebase, URL Gateway)
│   │   └── firestore-service.js # Layanan Cloud Firestore, Drive API & Calendar API
│   └── admin/
│       ├── index.html           # Dasbor Kelakon HQ
│       └── js/
│           └── admin.js         # Logika pengelolaan admin & cek status API
│
├── scripts/                     # Skrip utilitas pendukung
└── README.md
```

---

## Panduan Instalasi & Konfigurasi Lokal

### 1. Clone Repositori
```bash
git clone [https://github.com/kelakon-edu/kelakon-edu26.git](https://github.com/kelakon-edu/kelakon-edu26.git)
cd kelakon-edu26
```

### 2. Konfigurasi Frontend
1. Buat proyek di [Firebase Console](https://console.firebase.google.com/), aktifkan **Firebase Authentication** (provider Google) dan **Cloud Firestore**.
2. Buat OAuth 2.0 Client ID di [Google Cloud Console](https://console.cloud.google.com/) serta aktifkan **Google Drive API** dan **Google Calendar API**. Tambahkan origin lokal (misal `http://127.0.0.1:5500`) pada *Authorized JavaScript origins*.
3. Sesuaikan nilai konfigurasi publik di `frontend/js/config.js` (`GOOGLE_CLIENT_ID`, `FIREBASE_CONFIG`, dan `GATEWAY_API_URL`).

### 3. Konfigurasi Backend (`backend-gas/Code.gs`)
1. Buat proyek baru di [Google Apps Script](https://script.google.com/), lalu salin isi `backend-gas/Code.gs`.
2. Buka **Setelan Proyek → Properti Skrip**, lalu tambahkan:
   * `FIREBASE_API_KEY` — Web API Key proyek Firebase.
   * `GEMINI_API_KEY` — API Key Google Gemini.
   * `FONNTE_TOKEN` — Token perangkat WhatsApp Fonnte.
3. Klik **Terapkan (Deploy) → Deployment baru → Aplikasi Web**, atur akses ke **Siapa saja**, lalu tempel URL `/exec` ke `GATEWAY_API_URL` di `frontend/js/config.js`.

### 4. Jalankan Secara Lokal
* Gunakan ekstensi **Live Server** di VS Code.
* Buka `frontend/index.html` → klik **Go Live** (umumnya berjalan di `http://127.0.0.1:5500`).

---

## Tim Pengembang, Lisensi & Kontak

**Kelakon.edu** © 2026 — Dikembangkan untuk mendukung produktivitas dan kesejahteraan digital mahasiswa Indonesia.

* **Nama Tim:** `Kelakon Edu Team`
* **Anggota & Institusi:** `Afif Abdurro'uf, Adhitia Aria Sanjaya, Ghea Asha Permata Indotama - Universitas Negeri Yogyakarta`
