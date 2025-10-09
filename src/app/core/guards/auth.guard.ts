import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '@core/store';

/**
 * Auth Guard for protected routes
 *
 * Prevents unauthenticated users from accessing protected routes
 * Redirects to login page if user is not authenticated
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  const isAuthenticated = authStore.isAuthenticated();

  if (!isAuthenticated) {
    // Redirect to login with return URL
    router.navigate(['/auth/login'], {
      queryParams: { returnUrl: state.url },
    });
    return false;
  }

  return true;
};

/**
 * Guest Guard for auth routes (login, register)
 *
 * Prevents authenticated users from accessing auth pages
 * Redirects to app root if user is already authenticated
 */
export const guestGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  const isAuthenticated = authStore.isAuthenticated();

  if (isAuthenticated) {
    // Redirect to app root if already logged in
    router.navigate(['/']);
    return false;
  }

  return true;
};
