# GeoPatrol AI - Panduan Cepat

## 🚀 Langkah-langkah Menjalankan Aplikasi

### 1. Install Dependencies
```bash
cd geo-patrol
npm install
```

### 2. Setup Google Maps API Key
Ganti `YOUR_GOOGLE_MAPS_API_KEY` di file:
- `src/index.html`
- `capacitor.config.ts`
- `android/app/src/main/AndroidManifest.xml`
- `src/environments/environment.ts`

### 3. Build Project
```bash
npm run build
```

### 4. Sync Capacitor
```bash
npx cap sync android
```

### 5. Run di Android
```bash
npx cap open android
```
Lalu klik **Run** di Android Studio

---

## 📱 Fitur Aplikasi

### Halaman Login
- Username: `kurir1` / Password: `password123`
- Username: `admin` / Password: `admin123`

### Halaman Patroli (Home)
- ✅ Peta Satellite View
- ✅ Validasi jarak 100m dari target
- ✅ Scan barcode dengan ML Kit
- ✅ Ambil foto bukti

### Halaman Laporan
- ✅ Form pelaporan pengiriman
- ✅ Auto-detect lokasi GPS
- ✅ Foto bukti dari kamera
- ✅ Riwayat laporan

---

## ⚙️ Konfigurasi Target Lokasi

Edit `src/environments/environment.ts`:
```typescript
targetLocation: {
  lat: -6.914744,   // Ganti dengan koordinat kampus
  lng: 107.609810,
  name: 'Kampus Utama'
},
validationRadius: 100  // Radius dalam meter
```

---

## ⚠️ Catatan Penting

- **WAJIB** di-test di device Android fisik
- Google Maps tidak akan tampil di browser (`ionic serve`)
- ML Kit barcode hanya berfungsi di device asli
- Aktifkan GPS dan berikan izin lokasi & kamera

---

## 🔧 Troubleshooting

| Masalah | Solusi |
|---------|--------|
| Maps tidak tampil | Cek API Key, aktifkan Maps SDK for Android |
| GPS tidak akurat | Test di luar ruangan, aktifkan high accuracy |
| Kamera error | Berikan izin kamera, test di device fisik |
| Barcode tidak scan | Pastikan pencahayaan cukup, arahkan tepat |

---

## 📚 Dokumentasi Lengkap

Buka `DOKUMENTASI.html` di browser untuk panduan lengkap.
