import { Component } from '@angular/core';
import { Platform } from '@ionic/angular';
import { StatusBar } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  constructor(private platform: Platform) {
    this.initializeApp();
  }

  async initializeApp() {
    await this.platform.ready();
    
    if (this.platform.is('hybrid')) {
      await StatusBar.setBackgroundColor({ color: '#3880ff' });
      await StatusBar.setStyle({ style: 'DARK' });
      await SplashScreen.hide();
    }
  }
}
