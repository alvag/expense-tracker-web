import { Routes } from '@angular/router';
import { authGuard, guestGuard } from '@core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadChildren: () => import('./dashboard/dashboard.routes').then(m => m.dashboardRoutes),
  },
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadComponent: () => import('./auth/auth-layout/auth-layout').then(m => m.AuthLayout),
    loadChildren: () => import('./auth/auth.routes').then(m => m.authRoutes),
  },
];
