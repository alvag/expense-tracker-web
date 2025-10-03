import { Injectable, inject, signal, effect } from '@angular/core';
import { AuthService } from './auth.service';

/**
 * Token Refresh Service
 *
 * Manages proactive token refresh to prevent authentication interruptions.
 * Automatically refreshes the access token before it expires.
 *
 * Features:
 * - Monitors token expiration time
 * - Automatically refreshes token 2 minutes before expiry
 * - Runs in background without user interaction
 * - Coordinates with AuthService
 */
@Injectable({
  providedIn: 'root',
})
export class TokenRefreshService {
  private readonly authService = inject(AuthService);

  // Signal to track refresh scheduling
  private readonly refreshScheduled = signal<boolean>(false);

  // Timer reference for cleanup
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  // Threshold: refresh token when it has 2 minutes or less remaining
  private readonly REFRESH_THRESHOLD_MS = 2 * 60 * 1000; // 2 minutes

  constructor() {
    // Effect to monitor authentication state changes
    effect(() => {
      const isAuthenticated = this.authService.isAuthenticated();

      if (isAuthenticated) {
        this.scheduleTokenRefresh();
      } else {
        this.cancelScheduledRefresh();
      }
    });
  }

  /**
   * Schedule automatic token refresh based on expiration time
   */
  scheduleTokenRefresh(): void {
    // Cancel any existing scheduled refresh
    this.cancelScheduledRefresh();

    const token = this.authService.getAccessToken();
    if (!token) return;

    // Check if token is already expired
    if (this.authService.isTokenExpired(token)) {
      console.warn('Token is already expired, triggering immediate refresh');
      this.performRefresh();
      return;
    }

    // Calculate time until token refresh is needed
    const timeUntilRefresh = this.getTimeUntilRefresh(token);

    if (timeUntilRefresh <= 0) {
      // Token expires very soon, refresh immediately
      console.log('Token expires soon, refreshing now');
      this.performRefresh();
      return;
    }

    // Schedule refresh
    console.log(`Scheduling token refresh in ${Math.round(timeUntilRefresh / 1000)} seconds`);
    this.refreshTimer = setTimeout(() => {
      this.performRefresh();
    }, timeUntilRefresh);

    this.refreshScheduled.set(true);
  }

  /**
   * Calculate milliseconds until refresh should be triggered
   */
  private getTimeUntilRefresh(token: string): number {
    const decoded = this.authService.decodeToken(token);
    if (!decoded || typeof decoded.exp !== 'number') {
      return 0;
    }

    const expirationTime = decoded.exp * 1000; // Convert to milliseconds
    const now = Date.now();
    const timeUntilExpiry = expirationTime - now;

    // Refresh REFRESH_THRESHOLD_MS before actual expiration
    return timeUntilExpiry - this.REFRESH_THRESHOLD_MS;
  }

  /**
   * Perform token refresh
   */
  private performRefresh(): void {
    console.log('Proactively refreshing access token');

    this.authService.refreshToken().subscribe({
      next: () => {
        console.log('Token refreshed successfully, scheduling next refresh');
        // Schedule the next refresh after successful refresh
        this.scheduleTokenRefresh();
      },
      error: error => {
        console.error('Failed to refresh token:', error);
        // Don't schedule another refresh if this one failed
        // The auth interceptor will handle authentication failures
      },
    });
  }

  /**
   * Cancel any scheduled token refresh
   */
  private cancelScheduledRefresh(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
      this.refreshScheduled.set(false);
      console.log('Cancelled scheduled token refresh');
    }
  }

  /**
   * Get refresh scheduled status (for debugging/testing)
   */
  isRefreshScheduled(): boolean {
    return this.refreshScheduled();
  }
}
