import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'auth',
    loadComponent: () => import('./auth/auth-layout/auth-layout').then(m => m.AuthLayout),
    loadChildren: () => import('./auth/auth.routes').then(m => m.authRoutes),
  },
  {
    path: '',
    redirectTo: '/auth',
    pathMatch: 'full',
  },
];
