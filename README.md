# TaskFlow — Mobile & Web Task Manager

Aplikasi manajemen tugas bergaya playful editorial (berdasarkan desain Figma Make **TaskFlow**) yang dibangun dengan **React Native (Expo)**, **TypeScript**, dan **Supabase**.

## Fitur Utama

- **Autentikasi Supabase**: Login, Register, Forgot Password, dan ubah password.
- **10 Layar Lengkap**:
  1. **Welcome** — Layar pembuka dengan ilustrasi stiker & animasi blob.
  2. **Auth** — Login, Register, dan Reset Password dengan validasi inline.
  3. **Dashboard / Home** — Progress ring harian, grid statistik 2x2, kartu tugas hari ini bertumpuk, dan daftar tenggat terdekat.
  4. **Task List** — Pencarian, filter status (*Todo*, *In Progress*, *Done*), filter prioritas, dan urutkan berdasarkan deadline.
  5. **Task Detail** — Header warna kategori, kontrol status, riwayat aktivitas tugas (`tf_task_history`), edit, dan hapus.
  6. **Create / Edit Task** — Form terpadu untuk membuat atau mengubah tugas.
  7. **Calendar** — Pemilih hari mingguan (`MO–SU`), jadwal harian, dan grafik garis putus-putus mingguan.
  8. **Category Management** — Tambah, edit, dan hapus kategori dengan 7 warna pastel & pilihan ikon.
  9. **Profile** — Edit nama, pilih 6 avatar ilustrasi atau unggah foto, serta ringkasan statistik.
  10. **Settings** — Tema **Light**, **Dark**, atau **System**, ubah password, dan Logout.
- **Dukungan Mobile & Web**: Berjalan di Android, iOS (Expo Go), dan Web (`npx expo start --web`).

---

## Prasyarat

- **Node.js** versi 18 atau lebih baru (disarankan LTS)
- **npm** (bawaan Node.js)
- **Expo Go** di HP Android / iOS (untuk mencoba langsung di perangkat)
- Akun & project **Supabase**

---

## 1. Instalasi Dependensi

Masuk ke folder project lalu install semua package:

```bash
npm install
```

Jika menjalankan di **Web** untuk pertama kali dan belum ada package web, pastikan dependensi web terpasang:

```bash
npx expo install react-dom react-native-web @expo/metro-runtime
```

---

## 2. Konfigurasi Supabase

1. Salin file contoh environment menjadi `.env` (lewati jika `.env` sudah tersedia):

   ```bash
   cp .env.example .env
   ```

2. Isi `.env` dengan URL dan Publishable/Anon Key project Supabase kamu:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
   ```

3. Buka **Supabase Dashboard → SQL Editor**, lalu jalankan seluruh isi file:

   ```text
   supabase/schema.sql
   ```

   Script ini akan membuat tabel `tf_profiles`, `tf_categories`, `tf_tasks`, `tf_task_history`, mengaktifkan Row Level Security (RLS), dan menyiapkan trigger otomatis untuk membuat profil + 4 kategori awal saat user mendaftar.

---

## 3. Menjalankan Aplikasi

### Mode Development (pilih platform dari terminal)

```bash
npx expo start -c
```

- **HP Android / iOS**: Scan QR code yang muncul menggunakan aplikasi **Expo Go**.
- **Web (Browser)**: Tekan tombol **`w`** di terminal, atau jalankan langsung:

  ```bash
  npx expo start --web
  ```

- **Android Emulator**: Tekan **`a`** (atau `npm run android`).
- **iOS Simulator** (macOS): Tekan **`i`** (atau `npm run ios`).

---

## 4. Verifikasi Build & TypeScript

Cek tipe TypeScript:

```bash
npx tsc --noEmit
```

Export bundle Web / Android:

```bash
npx expo export --platform web
npx expo export --platform android
```

---

## Struktur Folder

```text
├── App.tsx                     # Entry point, font loader, providers, web frame
├── .env                        # Konfigurasi Supabase (tidak di-commit)
├── .env.example                # Template variabel environment
├── supabase/
│   └── schema.sql              # Skema tabel, RLS, dan trigger Supabase
└── src/
    ├── components/             # Aset SVG, Charts, Pills, CommonUI, FloatingTabBar
    ├── context/                # AppContext (Supabase), ThemeContext, ToastContext
    ├── lib/                    # Inisialisasi Supabase client
    ├── navigation/             # Stack & Bottom Tab Navigator
    ├── screens/                # 10 layar aplikasi TaskFlow
    ├── theme/                  # Warna pastel, Light/Dark theme, font & radius tokens
    └── types/                  # Tipe TypeScript global
```
