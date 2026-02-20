import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.geopatrol',
  appName: 'GeoPatrol AI',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    GoogleMaps: {
      apiKey: 'YOUR_GOOGLE_MAPS_API_KEY'
    }
  }
};

export default config;
