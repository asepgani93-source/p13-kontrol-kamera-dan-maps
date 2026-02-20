# GeoPatrol AI - Sistem Absensi Lapangan Berbasis Lokasi

Aplikasi mobile untuk sistem absensi lapangan yang mengintegrasikan **Google Maps**, **GPS Geolocation**, **Kamera**, dan **Barcode Scanner (ML Kit)**.

## Fitur Utama

### Tugas Individu
- ✅ **Google Maps Satellite View** - Tampilan peta satelit
- ✅ **Validasi Jarak 100m** - Alert jika di luar radius patroli
- ✅ **GPS Tracking** - Mendapatkan koordinat real-time
- ✅ **Barcode Scanning** - Menggunakan Google ML Kit
- ✅ **Camera Integration** - Mengambil foto bukti

### Tugas Kelompok (Aplikasi Pelaporan)
- ✅ **Autentikasi** - Sistem login sederhana
- ✅ **Geo-Tagging** - Otomatis mencatat koordinat GPS
- ✅ **Bukti Visual** - Foto dari kamera (bukan galeri)
- ✅ **Visualisasi Peta** - Google Maps dengan marker
- ✅ **Penyimpanan Lokal** - Menggunakan Capacitor Preferences

## Teknologi

- **Framework**: Ionic 7 + Angular 17
- **Native**: Capacitor 5
- **Plugins**:
  - `@capacitor/camera` - Akses kamera
  - `@capacitor/geolocation` - GPS tracking
  - `@capacitor/google-maps` - Google Maps SDK
  - `@capacitor-mlkit/barcode-scanning` - Barcode scanner
  - `@capacitor/preferences` - Penyimpanan lokal

## Instalasi

### 1. Clone Repository
```bash
cd geo-patrol
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Install Capacitor Plugins
```bash
# Kamera
npm install @capacitor/camera

# Lokasi (GPS)
npm install @capacitor/geolocation

# Google Maps
npm install @capacitor/google-maps

# Barcode Scanner (ML Kit)
npm install @capacitor-mlkit/barcode-scanning

# Preferences (Storage)
npm install @capacitor/preferences
```

### 4. Setup Google Maps API Key

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau gunakan yang existing
3. Aktifkan **Maps SDK for Android**
4. Buat API Key
5. Tambahkan API Key ke file:
   - `src/index.html` - Ganti `YOUR_GOOGLE_MAPS_API_KEY`
   - `capacitor.config.ts` - Ganti `YOUR_GOOGLE_MAPS_API_KEY`
   - `android/app/src/main/AndroidManifest.xml` - Ganti `YOUR_GOOGLE_MAPS_API_KEY`
   - `src/environments/environment.ts` - Ganti `YOUR_GOOGLE_MAPS_API_KEY`

### 5. Build dan Sync
```bash
# Build Angular app
npm run build

# Sync dengan Capacitor
npx cap sync android
```

### 6. Run di Android
```bash
# Buka di Android Studio
npx cap open android

# Atau langsung run
npx cap run android
```

## Konfigurasi Target Lokasi

Untuk mengubah koordinat target (kampus), edit file:
```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  googleMapsApiKey: 'YOUR_API_KEY',
  targetLocation: {
    lat: -6.914744,  // Latitude target
    lng: 107.609810, // Longitude target
    name: 'Kampus Utama'
  },
  validationRadius: 100 // Radius dalam meter
};
```

## Struktur Project

```
geo-patrol/
├── src/
│   ├── app/
│   │   ├── home/           # Halaman utama (Patroli)
│   │   ├── laporan/        # Halaman laporan (Tugas Kelompok)
│   │   ├── login/          # Halaman login
│   │   ├── services/       # Services (opsional)
│   │   ├── models/         # Models (opsional)
│   │   ├── app.component.ts
│   │   ├── app.module.ts
│   │   └── app-routing.module.ts
│   ├── environments/       # Environment variables
│   ├── assets/            # Static assets
│   ├── index.html
│   ├── main.ts
│   └── global.scss
├── android/               # Platform Android
├── capacitor.config.ts
├── ionic.config.json
├── package.json
└── README.md
```

## Fitur Aplikasi

### Halaman Patroli (Home)
- Menampilkan peta Google Maps dengan tipe **Satellite**
- Marker posisi pengguna (biru) dan target (merah)
- Lingkaran radius 100m di sekitar target
- Validasi jarak dengan alert otomatis
- FAB button untuk scan barcode dan ambil foto

### Halaman Laporan
- Form input data pengiriman
- Auto-detect lokasi GPS
- Foto bukti dari kamera
- Riwayat laporan tersimpan
- Detail laporan dengan koordinat

### Halaman Login
- Autentikasi sederhana
- Remember me functionality
- Demo accounts untuk testing

## Troubleshooting

### Google Maps tidak tampil
- Pastikan API Key valid dan Maps SDK for Android aktif
- Cek billing account Google Cloud
- Gunakan Leaflet.js sebagai alternatif (gratis)

### GPS tidak akurat
- Pastikan lokasi HP aktif
- Gunakan `enableHighAccuracy: true`
- Test di luar ruangan untuk sinyal GPS lebih baik

### Kamera tidak berfungsi
- Berikan izin kamera saat diminta
- Test di device fisik (tidak berfungsi di emulator)
- Cek permission di AndroidManifest.xml

### Barcode tidak terdeteksi
- Pastikan pencahayaan cukup
- Arahkan kamera tepat ke barcode
- Gunakan Google ML Kit yang mendukung berbagai format

## Catatan Penting

⚠️ **WAJIB di-test di device Android fisik** karena:
- Google Maps Native memerlukan device asli
- ML Kit Barcode Scanner tidak berjalan di browser
- GPS lebih akurat di device fisik

## Demo Accounts

| Username | Password | Role |
|----------|----------|------|
| kurir1 | password123 | Kurir |
| kurir2 | password123 | Kurir |
| admin | admin123 | Admin |

## Lisensi

Project ini dibuat untuk tugas Pemrograman Bergerak (Ionic).

## Author

Rosidin, S.Kom., M.Kom.
