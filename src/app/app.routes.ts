// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
  // Public routes with PublicLayout
  {
    path: '',
    loadComponent: () => import('./layouts/public-layout/public-layout')
      .then(m => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home')
          .then(m => m.Home),
        title: 'Home - SDMS'
      },
      {
        path: 'about',
        loadComponent: () => import('./features/about/about')
          .then(m => m.About),
        title: 'About Us - SDMS'
      },
      {
        path: 'contact',
        loadComponent: () => import('./features/contact/contact')
          .then(m => m.Contact),
        title: 'Contact - SDMS'
      },
      {
        path: 'tracking',
        loadComponent: () => import('./features/tracking/tracking')
          .then(m => m.TrackingComponent),
        title: 'Suivi de colis - SDMS'
      },
      {
        path: 'login',
        loadComponent: () => import('./auth/login/login')
          .then(m => m.Login),
        title: 'Login - SDMS'
      },
      {
        path: 'register',
        loadComponent: () => import('./auth/register/register')
          .then(m => m.RegisterComponent),
        title: 'Inscription - SDMS'
      }
    ]
  },

  // Dashboard routes with DashboardLayout (Protected)
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/dashboard-layout/dashboard-layout')
      .then(m => m.DashboardLayoutComponent),
    children: [
      // Dashboard Home
      {
        path: '',
        loadComponent: () => import('./features/dashboard/dashboard')
          .then(m => m.Dashboard),
        title: 'Dashboard'
      },

      // Admin Routes
      {
        path: 'admin',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        children: [
          {
            path: '',
            loadComponent: () => import('./features/admin/dashboard/admin-dashboard')
              .then(m => m.AdminDashboard)
          },
          {
            path: 'users',
            loadComponent: () => import('./features/admin/users/users/users')
              .then(m => m.Users)
          },
          {
            path: 'settings',
            loadComponent: () => import('./features/admin/settings/settings')
              .then(m => m.Settings)
          }
        ]
      },

      // Manager Routes
      {
        path: 'manager',
        canActivate: [roleGuard],
        data: { roles: ['manager','admin'] },
        children: [
          {
            path: 'clients',
            loadComponent: () => import('./features/manager/clients/clients.component')
              .then(m => m.ClientsComponent)
          },
          {
            path: 'colis',
            loadComponent: () => import('./features/manager/colis/colis')
              .then(m => m.ColisComponent)
          },
          {
            path: 'zones',
            loadComponent: () => import('./features/manager/zones/zones')
              .then(m => m.ZonesComponent)
          },
          {
            path: 'drivers',
            loadComponent: () => import('./features/manager/drivers/drivers.component')
              .then(m => m.DriversComponent)
          }
        ]
      },

      // Client Routes
      // {
      //   path: 'client',
      //   canActivate: [roleGuard],
      //   data: { roles: ['client'] },
      //   children: [
      //     {
      //       path: '',
      //       loadComponent: () => import('./features/client/client-zone.component')
      //         .then(m => m.ClientZoneComponent)
      //     },
      //     {
      //       path: 'my-courses',
      //       loadComponent: () => import('./features/client/my-courses/my-courses.component')
      //         .then(m => m.MyCoursesComponent)
      //     },
      //     {
      //       path: 'profile',
      //       loadComponent: () => import('./features/client/profile/profile')
      //         .then(m => m.ProfileComponent)
      //     }
      //   ]
      // },

      // Common authenticated routes
      // {
      //   path: 'profile',
      //   loadComponent: () => import('./features/profile/profile')
      //     .then(m => m.ProfileComponent)
      // }
    ]
  },
  {
    path: "unauthorized",
    loadComponent: () => import("./shared/unauthorized/unauthorized")
      .then(m => m.Unauthorized),
    title: "Page inaccessible"
  },

  // 404 - with PublicLayout
  {
    path: '**',
    loadComponent: () => import('./shared/not-found/not-found')
      .then(m => m.NotFound),
    title: 'Page Not Found'
  }
];
