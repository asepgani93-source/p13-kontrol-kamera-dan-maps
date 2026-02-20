export const environment = {
  production: false,
  googleMapsApiKey: 'YOUR_GOOGLE_MAPS_API_KEY',
  // Koordinat target (Kampus) - Hardcoded untuk validasi jarak
  targetLocation: {
    lat: -6.914744,  // Contoh: Koordinat Bandung
    lng: 107.609810,
    name: 'Kampus Utama'
  },
  // Radius validasi dalam meter
  validationRadius: 100
};
