import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { Geolocation } from '@capacitor/geolocation';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { environment } from '../../environments/environment';

declare const google: any;

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements OnInit {
  @ViewChild('mapContainer', { static: false }) mapElement!: ElementRef;
  
  map: any;
  marker: any;
  latitude: number = 0;
  longitude: number = 0;
  barcodeResult: string = '-';
  capturedImage: string | undefined;
  isWithinRange: boolean = false;
  distance: number = 0;
  mapType: string = 'satellite'; // Default: Satellite View (TUGAS INDIVIDU)
  
  // Target location dari environment (hardcoded koordinat kampus)
  targetLocation = environment.targetLocation;
  validationRadius = environment.validationRadius;

  constructor(
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {}

  async ngOnInit() {
    await this.requestPermissions();
  }

  async ionViewDidEnter() {
    await this.initializeMap();
  }

  // Request permissions untuk kamera dan lokasi
  async requestPermissions() {
    try {
      await Geolocation.requestPermissions();
    } catch (error) {
      console.log('Geolocation permission error:', error);
    }
  }

  // Inisialisasi Google Maps dengan Satellite View
  async initializeMap() {
    const loading = await this.loadingController.create({
      message: 'Memuat peta...',
      spinner: 'circles'
    });
    await loading.present();

    try {
      // Get current position
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000
      });

      this.latitude = position.coords.latitude;
      this.longitude = position.coords.longitude;

      // Calculate distance from target
      this.calculateDistance();

      // Initialize map
      const mapOptions = {
        center: { lat: this.latitude, lng: this.longitude },
        zoom: 16,
        mapTypeId: this.mapType, // Satellite view (TUGAS INDIVIDU)
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: false,
        zoomControl: true,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      };

      this.map = new google.maps.Map(this.mapElement.nativeElement, mapOptions);

      // Add marker for current position
      this.marker = new google.maps.Marker({
        position: { lat: this.latitude, lng: this.longitude },
        map: this.map,
        title: 'Posisi Petugas',
        animation: google.maps.Animation.DROP,
        icon: {
          url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
        }
      });

      // Add marker for target location
      const targetMarker = new google.maps.Marker({
        position: { lat: this.targetLocation.lat, lng: this.targetLocation.lng },
        map: this.map,
        title: this.targetLocation.name,
        animation: google.maps.Animation.DROP,
        icon: {
          url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png'
        }
      });

      // Add circle for validation radius
      const circle = new google.maps.Circle({
        strokeColor: '#FF0000',
        strokeOpacity: 0.8,
        strokeWeight: 2,
        fillColor: '#FF0000',
        fillOpacity: 0.15,
        map: this.map,
        center: { lat: this.targetLocation.lat, lng: this.targetLocation.lng },
        radius: this.validationRadius
      });

      // Info window for target
      const infoWindow = new google.maps.InfoWindow({
        content: `<b>${this.targetLocation.name}</b><br>Radius: ${this.validationRadius}m`
      });

      targetMarker.addListener('click', () => {
        infoWindow.open(this.map, targetMarker);
      });

      await loading.dismiss();

      // Check if within range and show alert if not
      this.checkRangeAndAlert();

    } catch (error) {
      await loading.dismiss();
      console.error('Error initializing map:', error);
      this.showToast('Gagal memuat peta. Pastikan GPS aktif.', 'danger');
    }
  }

  // Calculate distance using Haversine formula
  calculateDistance() {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = this.latitude * Math.PI / 180;
    const φ2 = this.targetLocation.lat * Math.PI / 180;
    const Δφ = (this.targetLocation.lat - this.latitude) * Math.PI / 180;
    const Δλ = (this.targetLocation.lng - this.longitude) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    this.distance = R * c;
    this.isWithinRange = this.distance <= this.validationRadius;
  }

  // Check range and show alert (TUGAS INDIVIDU)
  async checkRangeAndAlert() {
    if (!this.isWithinRange) {
      const alert = await this.alertController.create({
        header: 'Peringatan!',
        message: `Anda berada di luar jangkauan patroli!\n\nJarak Anda dari ${this.targetLocation.name}: ${Math.round(this.distance)}m\nRadius maksimal: ${this.validationRadius}m`,
        buttons: [
          {
            text: 'Mengerti',
            role: 'cancel'
          },
          {
            text: 'Refresh Lokasi',
            handler: () => {
              this.refreshLocation();
            }
          }
        ],
        cssClass: 'custom-alert'
      });
      await alert.present();
    } else {
      this.showToast(`✓ Anda berada dalam radius patroli (${Math.round(this.distance)}m)`, 'success');
    }
  }

  // Refresh location
  async refreshLocation() {
    const loading = await this.loadingController.create({
      message: 'Memperbarui lokasi...'
    });
    await loading.present();

    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true
      });

      this.latitude = position.coords.latitude;
      this.longitude = position.coords.longitude;

      // Update marker position
      if (this.marker) {
        this.marker.setPosition({ lat: this.latitude, lng: this.longitude });
      }

      // Center map
      this.map.setCenter({ lat: this.latitude, lng: this.longitude });

      // Recalculate distance
      this.calculateDistance();

      await loading.dismiss();
      this.checkRangeAndAlert();

    } catch (error) {
      await loading.dismiss();
      this.showToast('Gagal memperbarui lokasi', 'danger');
    }
  }

  // Main function: Scan Barcode -> Take Photo
  async mulaiPatroli() {
    // First check if within range
    this.calculateDistance();
    
    if (!this.isWithinRange) {
      const alert = await this.alertController.create({
        header: 'Tidak Dapat Melanjutkan',
        message: `Anda berada di luar jangkauan patroli!\nJarak: ${Math.round(this.distance)}m dari ${this.targetLocation.name}`,
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    try {
      // Step 1: Scan Barcode
      await this.scanBarcode();
    } catch (error) {
      console.error('Patroli error:', error);
      this.showToast('Terjadi kesalahan saat patroli', 'danger');
    }
  }

  // Scan Barcode using ML Kit
  async scanBarcode() {
    try {
      // Check permission
      const { camera } = await BarcodeScanner.requestPermissions();
      
      if (camera !== 'granted') {
        this.showToast('Izin kamera diperlukan untuk scan barcode', 'warning');
        return;
      }

      const { barcodes } = await BarcodeScanner.scan();
      
      if (barcodes.length > 0) {
        this.barcodeResult = barcodes[0].rawValue || barcodes[0].displayValue || 'Unknown';
        this.showToast(`Barcode terdeteksi: ${this.barcodeResult}`, 'success');
        
        // Step 2: Take photo after successful scan
        await this.ambilFotoBukti();
      } else {
        this.showToast('Tidak ada barcode terdeteksi', 'warning');
      }
    } catch (error) {
      console.error('Barcode scan error:', error);
      this.showToast('Gagal memindai barcode', 'danger');
    }
  }

  // Take photo using Camera
  async ambilFotoBukti() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera, // Force camera, not gallery
        saveToGallery: true
      });

      this.capturedImage = image.webPath;
      this.showToast('Foto berhasil diambil', 'success');

      // Show confirmation alert
      const alert = await this.alertController.create({
        header: 'Patroli Berhasil',
        message: `Lokasi: ${this.barcodeResult}<br>Koordinat: ${this.latitude.toFixed(6)}, ${this.longitude.toFixed(6)}<br>Jarak: ${Math.round(this.distance)}m`,
        buttons: [
          {
            text: 'Simpan',
            handler: () => {
              this.simpanDataPatroli();
            }
          },
          {
            text: 'Ulangi',
            role: 'cancel'
          }
        ]
      });
      await alert.present();

    } catch (error) {
      console.error('Camera error:', error);
      this.showToast('Gagal mengambil foto', 'danger');
    }
  }

  // Save patrol data
  async simpanDataPatroli() {
    // Here you would typically save to database
    const data = {
      barcode: this.barcodeResult,
      latitude: this.latitude,
      longitude: this.longitude,
      timestamp: new Date().toISOString(),
      foto: this.capturedImage,
      distance: this.distance
    };

    console.log('Data patroli disimpan:', data);
    this.showToast('Data patroli berhasil disimpan!', 'success');
  }

  // Toggle map type (Satellite/Normal)
  toggleMapType() {
    this.mapType = this.mapType === 'satellite' ? 'roadmap' : 'satellite';
    this.map.setMapTypeId(this.mapType);
    this.showToast(`Tipe peta: ${this.mapType === 'satellite' ? 'Satelit' : 'Normal'}`, 'primary');
  }

  // Show toast message
  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'bottom',
      color,
      buttons: ['OK']
    });
    await toast.present();
  }
}
