import { computed } from '@angular/core';
import { signalStore, withState, withComputed, withMethods, withHooks, patchState } from '@ngrx/signals';

/**
 * AuthStore State Interface
 *
 * Manages operational authentication state (not user data).
 * Focused on authentication workflow and refresh scheduling.
 *
 * Note: Token metadata (expiry, issued at) is stored in UserStore.
 * This store handles only the operational aspects of authentication.
 */
export interface AuthStoreState {
  /**
   * Whether the user is currently authenticated
   * True if valid access token exists
   */
  isAuthenticated: boolean;

  /**
   * Whether a token refresh operation is currently in progress
   */
  isRefreshing: boolean;

  /**
   * Whether a token refresh has been scheduled
   */
  refreshScheduled: boolean;

  /**
   * Timestamp when the next token refresh will occur
   * Null if no refresh is scheduled
   */
  nextRefreshAt: number | null;
}

const initialState: AuthStoreState = {
  isAuthenticated: false,
  isRefreshing: false,
  refreshScheduled: false,
  nextRefreshAt: null,
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(store => ({
    /**
     * Milliseconds until the next scheduled refresh
     * 0 if no refresh is scheduled
     */
    timeUntilRefresh: computed(() => {
      const nextRefresh = store.nextRefreshAt();
      if (!nextRefresh) return 0;
      return Math.max(0, nextRefresh - Date.now());
    }),

    /**
     * Whether the user can attempt actions requiring authentication
     * False if refresh is in progress to prevent concurrent requests
     */
    canAttemptAuthActions: computed(() => {
      return store.isAuthenticated() && !store.isRefreshing();
    }),
  })),
  withMethods(store => ({
    /**
     * Set authentication status
     * Called after successful login/logout
     */
    setAuthenticated(isAuthenticated: boolean): void {
      patchState(store, { isAuthenticated });
    },

    /**
     * Set refresh in progress status
     * Called when starting/completing token refresh
     */
    setRefreshing(isRefreshing: boolean): void {
      patchState(store, { isRefreshing });
    },

    /**
     * Schedule a token refresh
     * @param nextRefreshAt Timestamp when refresh will occur
     */
    scheduleRefresh(nextRefreshAt: number): void {
      patchState(store, {
        refreshScheduled: true,
        nextRefreshAt,
      });
    },

    /**
     * Cancel any scheduled token refresh
     */
    cancelRefresh(): void {
      patchState(store, {
        refreshScheduled: false,
        nextRefreshAt: null,
      });
    },

    /**
     * Clear all authentication state
     * Called during logout
     */
    clearAuth(): void {
      patchState(store, initialState);
    },
  })),
  withHooks({
    onInit() {
      console.log('[AuthStore] Initialized');
    },
  })
);
