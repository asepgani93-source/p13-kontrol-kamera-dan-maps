import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LaporanPage } from './laporan.page';
import { LaporanPageRoutingModule } from './laporan-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    LaporanPageRoutingModule
  ],
  declarations: [LaporanPage]
})
export class LaporanPageModule {}
