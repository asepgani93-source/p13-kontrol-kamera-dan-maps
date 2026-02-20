import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { Preferences } from '@capacitor/preferences';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  loginForm: FormGroup;
  isPasswordVisible: boolean = false;

  // Dummy users for demo
  private users = [
    { username: 'kurir1', password: 'password123', name: 'Ahmad Kurir' },
    { username: 'kurir2', password: 'password123', name: 'Budi Santoso' },
    { username: 'admin', password: 'admin123', name: 'Administrator' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  async ionViewWillEnter() {
    // Check if already logged in
    const { value } = await Preferences.get({ key: 'isLoggedIn' });
    if (value === 'true') {
      this.router.navigate(['/home']);
    }

    // Load saved username if remember me was checked
    const { value: savedUsername } = await Preferences.get({ key: 'savedUsername' });
    if (savedUsername) {
      this.loginForm.patchValue({ username: savedUsername, rememberMe: true });
    }
  }

  async login() {
    if (this.loginForm.invalid) {
      this.showToast('Mohon lengkapi username dan password', 'warning');
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Masuk...',
      spinner: 'circles'
    });
    await loading.present();

    const { username, password, rememberMe } = this.loginForm.value;

    // Simulate API call delay
    setTimeout(async () => {
      const user = this.users.find(u => u.username === username && u.password === password);

      if (user) {
        // Save login state
        await Preferences.set({ key: 'isLoggedIn', value: 'true' });
        await Preferences.set({ key: 'currentUser', value: user.name });
        await Preferences.set({ key: 'currentUsername', value: user.username });

        if (rememberMe) {
          await Preferences.set({ key: 'savedUsername', value: username });
        } else {
          await Preferences.remove({ key: 'savedUsername' });
        }

        await loading.dismiss();
        this.showToast(`Selamat datang, ${user.name}!`, 'success');
        this.router.navigate(['/home']);
      } else {
        await loading.dismiss();
        this.showToast('Username atau password salah', 'danger');
      }
    }, 1500);
  }

  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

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
