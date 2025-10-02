import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '@core/services/auth.service';

/**
 * HTTP Interceptor for JWT Authentication
 *
 * Features:
 * - Adds Authorization header with Bearer token to all requests
 * - Automatically refreshes expired access tokens (401 errors)
 * - Redirects to login on authentication failures
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Skip auth header for auth endpoints (login, register, refresh)
  const isAuthEndpoint =
    req.url.includes('/auth/login') ||
    req.url.includes('/auth/register') ||
    req.url.includes('/auth/verify-email') ||
    req.url.includes('/auth/refresh');

  // Clone request and add Authorization header if token exists
  let authReq = req;
  if (!isAuthEndpoint) {
    const token = authService.getAccessToken();
    if (token) {
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }
  }

  // Handle the request and catch errors
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Handle 401 Unauthorized errors (token expired)
      if (error.status === 401 && !isAuthEndpoint && !req.url.includes('/auth/refresh')) {
        // Try to refresh the token
        return authService.refreshToken().pipe(
          switchMap(response => {
            // Token refreshed successfully, retry the original request
            const newToken = response.data.accessToken;
            const retryReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${newToken}`,
              },
            });
            return next(retryReq);
          }),
          catchError(refreshError => {
            // Refresh failed, clear tokens and redirect to login
            authService.clearTokens();
            authService.isAuthenticated.set(false);
            router.navigate(['/auth/login'], {
              queryParams: { sessionExpired: 'true' },
            });
            return throwError(() => refreshError);
          })
        );
      }

      // For other errors, just pass them through
      return throwError(() => error);
    })
  );
};
