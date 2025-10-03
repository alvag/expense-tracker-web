import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard),
  },
  {
    path: 'auth',
    loadComponent: () => import('./auth/auth-layout/auth-layout').then(m => m.AuthLayout),
    loadChildren: () => import('./auth/auth.routes').then(m => m.authRoutes),
  },
];
