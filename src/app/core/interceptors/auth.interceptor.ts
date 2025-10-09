import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError, filter, take, Observable } from 'rxjs';
import { AuthService } from '@core/services/auth.service';
import { AuthStore } from '@core/store';
import { toObservable } from '@angular/core/rxjs-interop';

/**
 * HTTP Interceptor for JWT Authentication
 *
 * Features:
 * - Adds Authorization header with Bearer token to all requests
 * - Automatically refreshes expired access tokens (401 errors)
 * - Prevents race conditions by queueing requests during token refresh
 * - Redirects to login on authentication failures
 *
 * Race Condition Prevention:
 * When multiple requests fail with 401 simultaneously, only the first one
 * triggers a refresh. All subsequent requests wait for the refresh to complete
 * and then retry with the new token.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const authStore = inject(AuthStore);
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
        // Check if a refresh is already in progress
        if (authStore.isRefreshing()) {
          // Wait for the refresh to complete, then retry the request
          return waitForRefreshToComplete(authStore).pipe(
            switchMap(() => {
              // Refresh completed, retry with new token
              const newToken = authService.getAccessToken();
              if (!newToken) {
                // No token available after refresh, redirect to login
                router.navigate(['/auth/login'], {
                  queryParams: { sessionExpired: 'true' },
                });
                return throwError(() => new Error('No token available after refresh'));
              }

              const retryReq = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${newToken}`,
                },
              });
              return next(retryReq);
            })
          );
        }

        // No refresh in progress, initiate one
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
            authStore.setAuthenticated(false);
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

/**
 * Wait for token refresh to complete
 * Returns an observable that emits when isRefreshing becomes false
 */
function waitForRefreshToComplete(authStore: InstanceType<typeof AuthStore>): Observable<boolean> {
  return toObservable(authStore.isRefreshing).pipe(
    filter(isRefreshing => !isRefreshing), // Wait until refresh is done
    take(1) // Complete after first emission
  );
}
