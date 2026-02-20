import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { Geolocation } from '@capacitor/geolocation';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Preferences } from '@capacitor/preferences';

interface LaporanData {
  id: string;
  namaKurir: string;
  noResi: string;
  fotoPaket: string;
  latitude: number;
  longitude: number;
  alamat: string;
  status: string;
  timestamp: string;
  catatan?: string;
}

@Component({
  selector: 'app-laporan',
  templateUrl: './laporan.page.html',
  styleUrls: ['./laporan.page.scss'],
})
export class LaporanPage implements OnInit {
  laporanForm: FormGroup;
  capturedImage: string | undefined;
  latitude: number = 0;
  longitude: number = 0;
  isGettingLocation: boolean = false;
  isTakingPhoto: boolean = false;
  laporanList: LaporanData[] = [];
  currentUser: string = '';

  constructor(
    private fb: FormBuilder,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {
    this.laporanForm = this.fb.group({
      namaKurir: ['', [Validators.required]],
      noResi: ['', [Validators.required]],
      alamat: ['', [Validators.required]],
      catatan: [''],
      status: ['Terkirim', [Validators.required]]
    });
  }

  async ngOnInit() {
    await this.loadUserData();
    await this.loadLaporanHistory();
  }

  // Load user data from preferences
  async loadUserData() {
    const { value } = await Preferences.get({ key: 'currentUser' });
    if (value) {
      this.currentUser = value;
      this.laporanForm.patchValue({ namaKurir: this.currentUser });
    }
  }

  // Load laporan history from preferences
  async loadLaporanHistory() {
    const { value } = await Preferences.get({ key: 'laporanHistory' });
    if (value) {
      this.laporanList = JSON.parse(value);
    }
  }

  // Get current location
  async getLocation() {
    this.isGettingLocation = true;
    
    const loading = await this.loadingController.create({
      message: 'Mengambil lokasi...',
      spinner: 'circles'
    });
    await loading.present();

    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000
      });

      this.latitude = position.coords.latitude;
      this.longitude = position.coords.longitude;

      await loading.dismiss();
      this.isGettingLocation = false;
      
      this.showToast(`Lokasi berhasil diambil: ${this.latitude.toFixed(6)}, ${this.longitude.toFixed(6)}`, 'success');

      // Get address from coordinates (reverse geocoding)
      await this.getAddressFromCoordinates();

    } catch (error) {
      await loading.dismiss();
      this.isGettingLocation = false;
      console.error('Location error:', error);
      this.showToast('Gagal mengambil lokasi. Pastikan GPS aktif.', 'danger');
    }
  }

  // Get address from coordinates using Google Geocoding API
  async getAddressFromCoordinates() {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${this.latitude},${this.longitude}&key=YOUR_GOOGLE_MAPS_API_KEY`
      );
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const address = data.results[0].formatted_address;
        this.laporanForm.patchValue({ alamat: address });
      }
    } catch (error) {
      console.log('Geocoding error:', error);
    }
  }

  // Take photo using camera
  async takePhoto() {
    this.isTakingPhoto = true;
    
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera, // Force camera, not gallery
        saveToGallery: true
      });

      this.capturedImage = image.webPath;
      this.isTakingPhoto = false;
      this.showToast('Foto berhasil diambil', 'success');

    } catch (error) {
      this.isTakingPhoto = false;
      console.error('Camera error:', error);
      this.showToast('Gagal mengambil foto', 'danger');
    }
  }

  // Submit laporan
  async submitLaporan() {
    if (this.laporanForm.invalid) {
      this.showToast('Mohon lengkapi semua field yang wajib diisi', 'warning');
      return;
    }

    if (this.latitude === 0 || this.longitude === 0) {
      this.showToast('Mohon ambil lokasi terlebih dahulu', 'warning');
      return;
    }

    if (!this.capturedImage) {
      this.showToast('Mohon ambil foto bukti terlebih dahulu', 'warning');
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Menyimpan laporan...'
    });
    await loading.present();

    try {
      const laporanData: LaporanData = {
        id: Date.now().toString(),
        namaKurir: this.laporanForm.value.namaKurir,
        noResi: this.laporanForm.value.noResi,
        fotoPaket: this.capturedImage,
        latitude: this.latitude,
        longitude: this.longitude,
        alamat: this.laporanForm.value.alamat,
        status: this.laporanForm.value.status,
        timestamp: new Date().toISOString(),
        catatan: this.laporanForm.value.catatan
      };

      // Save to local storage (Preferences)
      this.laporanList.unshift(laporanData);
      await Preferences.set({
        key: 'laporanHistory',
        value: JSON.stringify(this.laporanList)
      });

      // Save current user
      await Preferences.set({
        key: 'currentUser',
        value: this.laporanForm.value.namaKurir
      });

      await loading.dismiss();
      
      // Show success alert
      const alert = await this.alertController.create({
        header: 'Laporan Berhasil!',
        message: `Pengiriman paket dengan resi ${laporanData.noResi} telah tercatat.\n\nKoordinat: ${this.latitude.toFixed(6)}, ${this.longitude.toFixed(6)}`,
        buttons: [
          {
            text: 'OK',
            handler: () => {
              this.resetForm();
            }
          }
        ]
      });
      await alert.present();

    } catch (error) {
      await loading.dismiss();
      console.error('Submit error:', error);
      this.showToast('Gagal menyimpan laporan', 'danger');
    }
  }

  // Reset form
  resetForm() {
    this.laporanForm.reset({
      namaKurir: this.currentUser,
      status: 'Terkirim'
    });
    this.capturedImage = undefined;
    this.latitude = 0;
    this.longitude = 0;
  }

  // Delete laporan
  async deleteLaporan(id: string) {
    const alert = await this.alertController.create({
      header: 'Konfirmasi',
      message: 'Apakah Anda yakin ingin menghapus laporan ini?',
      buttons: [
        {
          text: 'Batal',
          role: 'cancel'
        },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: async () => {
            this.laporanList = this.laporanList.filter(item => item.id !== id);
            await Preferences.set({
              key: 'laporanHistory',
              value: JSON.stringify(this.laporanList)
            });
            this.showToast('Laporan dihapus', 'success');
          }
        }
      ]
    });
    await alert.present();
  }

  // View laporan detail
  async viewDetail(laporan: LaporanData) {
    const alert = await this.alertController.create({
      header: 'Detail Laporan',
      message: `
        <div style="text-align: left;">
          <p><strong>No Resi:</strong> ${laporan.noResi}</p>
          <p><strong>Kurir:</strong> ${laporan.namaKurir}</p>
          <p><strong>Status:</strong> ${laporan.status}</p>
          <p><strong>Alamat:</strong> ${laporan.alamat}</p>
          <p><strong>Koordinat:</strong> ${laporan.latitude.toFixed(6)}, ${laporan.longitude.toFixed(6)}</p>
          <p><strong>Waktu:</strong> ${new Date(laporan.timestamp).toLocaleString('id-ID')}</p>
          ${laporan.catatan ? `<p><strong>Catatan:</strong> ${laporan.catatan}</p>` : ''}
        </div>
      `,
      buttons: ['OK']
    });
    await alert.present();
  }

  // Format date
  formatDate(timestamp: string): string {
    return new Date(timestamp).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Show toast
  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'bottom',
      color
    });
    await toast.present();
  }
}
