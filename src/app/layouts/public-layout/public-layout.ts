// src/app/layouts/public-layout/public-layout.component.ts
import {Component, inject, signal} from '@angular/core';
import {RouterLink, RouterOutlet} from '@angular/router';
import {CommonModule} from '@angular/common';
import { Auth } from '../../core/auth/auth';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  templateUrl: './public-layout.html'
})
export class PublicLayoutComponent {

  authService = inject(Auth);
  mobileMenuOpen = false;
  currentYear = new Date().getFullYear();

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

   logout() {
    this.authService.logout();
  }

}
