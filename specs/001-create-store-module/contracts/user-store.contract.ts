/**
 * User Store Contract
 *
 * This contract defines the public API surface of the UserStore.
 * All methods and computed signals are documented for implementation reference.
 *
 * @feature Global State Management Store
 * @phase Phase 1: Design & Contracts
 */

import { Signal } from '@angular/core';
import { User, AuthState, AppState } from '../../../src/app/core/models';

/**
 * UserStore Public API
 *
 * This interface represents the complete API surface of the UserStore
 * as created by signalStore().
 */
export interface UserStoreContract {
  // ============================================================================
  // STATE SIGNALS (Read-only access to store state)
  // ============================================================================

  /**
   * Returns the current user object or null if not authenticated.
   *
   * @returns Signal<User | null> - Current user state
   * @example
   * const user = store.user(); // Access current user
   * if (user) {
   *   console.log(user.email);
   * }
   */
  user: Signal<User | null>;

  /**
   * Returns the current authentication metadata.
   *
   * @returns Signal<AuthState> - Authentication state including token metadata
   * @example
   * const auth = store.auth();
   * console.log(auth.tokenExpiry);
   */
  auth: Signal<AuthState>;

  // ============================================================================
  // COMPUTED SIGNALS (Derived state)
  // ============================================================================

  /**
   * Returns true if user is authenticated (user is not null).
   *
   * @returns Signal<boolean> - Authentication status
   * @computed Derived from user() !== null
   * @example
   * @if (store.isAuthenticated()) {
   *   <div>Authenticated content</div>
   * }
   */
  isAuthenticated: Signal<boolean>;

  /**
   * Returns the user's full name (firstName + lastName).
   * Returns empty string if user is null.
   *
   * @returns Signal<string> - Full name or empty string
   * @computed Derived from user.firstName and user.lastName
   * @example
   * <h1>Welcome, {{ store.fullName() }}</h1>
   */
  fullName: Signal<string>;

  /**
   * Returns the user's initials (first letter of first and last name).
   * Returns empty string if user is null.
   *
   * @returns Signal<string> - Initials (e.g., "JD") or empty string
   * @computed Derived from user.firstName and user.lastName
   * @example
   * <div class="avatar">{{ store.initials() }}</div>
   */
  initials: Signal<string>;

  /**
   * Returns the user's first name or "Guest" if not authenticated.
   *
   * @returns Signal<string> - Display name
   * @computed Derived from user.firstName
   * @example
   * <span>Hi, {{ store.displayName() }}!</span>
   */
  displayName: Signal<string>;

  /**
   * Returns the current theme, resolving "auto" to system preference.
   *
   * @returns Signal<'light' | 'dark'> - Resolved theme
   * @computed Derived from user.preferences.theme
   * @example
   * <body [class.dark-mode]="store.currentTheme() === 'dark'">
   */
  currentTheme: Signal<'light' | 'dark'>;

  /**
   * Returns milliseconds until token expires.
   * Returns 0 if no token or already expired.
   *
   * @returns Signal<number> - Milliseconds until expiry
   * @computed Derived from auth.tokenExpiry
   * @example
   * const msRemaining = store.tokenExpiresIn();
   * console.log(`Token expires in ${msRemaining}ms`);
   */
  tokenExpiresIn: Signal<number>;

  /**
   * Returns true if token should be proactively refreshed.
   * Triggers when <5min remaining and not already refreshing.
   *
   * @returns Signal<boolean> - Whether refresh is needed
   * @computed Derived from tokenExpiresIn and auth.refreshStatus
   * @example
   * effect(() => {
   *   if (store.shouldRefreshToken()) {
   *     authService.refreshToken();
   *   }
   * });
   */
  shouldRefreshToken: Signal<boolean>;

  // ============================================================================
  // METHODS (State mutations)
  // ============================================================================

  /**
   * Sets the authenticated user and token metadata.
   * Called after successful login or token refresh.
   *
   * @param user - User object from backend
   * @param tokenExpiry - Unix timestamp (ms) when token expires
   * @returns void
   *
   * @example
   * // After successful login
   * const response = await authService.login(email, password);
   * const expiryMs = Date.now() + (15 * 60 * 1000); // 15min
   * store.setUser(response.user, expiryMs);
   *
   * @effects
   * - Sets user to provided value
   * - Sets auth.isAuthenticated to true
   * - Sets auth.tokenExpiry to provided timestamp
   * - Sets auth.tokenIssuedAt to current time
   * - Sets auth.refreshStatus to 'idle'
   * - Persists to localStorage
   */
  setUser(user: User, tokenExpiry: number): void;

  /**
   * Clears user data and resets auth state.
   * Called on logout or session expiration.
   *
   * @returns void
   *
   * @example
   * // On logout
   * await authService.logout();
   * store.clearUser();
   *
   * @effects
   * - Sets user to null
   * - Sets auth.isAuthenticated to false
   * - Clears all auth metadata (tokenExpiry, tokenIssuedAt, etc.)
   * - Sets auth.refreshStatus to 'idle'
   * - Clears localStorage
   */
  clearUser(): void;

  /**
   * Updates user profile data (partial update).
   * Used when user updates preferences or profile in settings.
   *
   * @param updates - Partial user object with fields to update
   * @returns void
   *
   * @example
   * // Update user preferences
   * store.updateUser({
   *   preferences: {
   *     ...store.user()!.preferences,
   *     theme: 'dark'
   *   }
   * });
   *
   * @effects
   * - Merges updates into existing user object
   * - Persists updated user to localStorage
   * - Does NOT affect auth metadata
   *
   * @throws Error if user is null (not authenticated)
   */
  updateUser(updates: Partial<User>): void;

  /**
   * Updates token metadata after successful token refresh.
   * Does NOT update user data.
   *
   * @param tokenExpiry - Unix timestamp (ms) when new token expires
   * @returns void
   *
   * @example
   * // After token refresh
   * const response = await authService.refreshToken();
   * const expiryMs = Date.now() + (15 * 60 * 1000); // 15min
   * store.updateTokenMetadata(expiryMs);
   *
   * @effects
   * - Sets auth.tokenExpiry to new timestamp
   * - Sets auth.tokenIssuedAt to current time
   * - Sets auth.refreshStatus to 'idle'
   * - Persists to localStorage
   */
  updateTokenMetadata(tokenExpiry: number): void;

  /**
   * Updates the token refresh status.
   * Used to track refresh operation state.
   *
   * @param status - Current refresh status
   * @returns void
   *
   * @example
   * // Start refresh
   * store.setRefreshStatus('refreshing');
   *
   * // On error
   * store.setRefreshStatus('error');
   *
   * // On success
   * store.setRefreshStatus('idle');
   *
   * @effects
   * - Sets auth.refreshStatus to provided value
   * - Sets auth.lastRefreshAttempt to current time
   * - Does NOT persist (transient state)
   */
  setRefreshStatus(status: 'idle' | 'refreshing' | 'error'): void;

  /**
   * Updates user preferences (convenience method).
   * Wrapper around updateUser for preference updates.
   *
   * @param preferences - Partial preferences object
   * @returns void
   *
   * @example
   * // Update theme preference
   * store.updatePreferences({ theme: 'dark' });
   *
   * @effects
   * - Merges preferences into user.preferences
   * - Persists to localStorage
   *
   * @throws Error if user is null (not authenticated)
   */
  updatePreferences(preferences: Partial<User['preferences']>): void;

  /**
   * Updates user settings (convenience method).
   * Wrapper around updateUser for settings updates.
   *
   * @param settings - Partial settings object
   * @returns void
   *
   * @example
   * // Enable 2FA
   * store.updateSettings({ twoFactorEnabled: true });
   *
   * @effects
   * - Merges settings into user.settings
   * - Persists to localStorage
   *
   * @throws Error if user is null (not authenticated)
   */
  updateSettings(settings: Partial<User['settings']>): void;
}

/**
 * Store Creation Options
 *
 * Configuration passed to signalStore() when creating the UserStore.
 */
export interface UserStoreOptions {
  /**
   * Provide the store globally at root level.
   * Makes store available throughout the application.
   */
  providedIn: 'root';
}

/**
 * Expected Store Behavior Tests
 *
 * These test scenarios should be implemented to validate the store contract.
 */
export const UserStoreTestScenarios = {
  /**
   * Initial State Tests
   */
  initialization: [
    'should initialize with user as null',
    'should initialize with isAuthenticated as false',
    'should initialize auth.refreshStatus as idle',
    'should initialize computed values correctly for null user'
  ],

  /**
   * setUser() Tests
   */
  setUser: [
    'should set user and mark as authenticated',
    'should set token metadata correctly',
    'should compute fullName from firstName and lastName',
    'should compute initials correctly',
    'should persist user to localStorage'
  ],

  /**
   * clearUser() Tests
   */
  clearUser: [
    'should clear user and set to null',
    'should mark as not authenticated',
    'should reset all auth metadata',
    'should clear localStorage'
  ],

  /**
   * updateUser() Tests
   */
  updateUser: [
    'should merge partial updates into existing user',
    'should persist updates to localStorage',
    'should throw error if user is null',
    'should not affect auth metadata'
  ],

  /**
   * updateTokenMetadata() Tests
   */
  updateTokenMetadata: [
    'should update token expiry timestamp',
    'should update token issued at timestamp',
    'should reset refresh status to idle',
    'should persist metadata to localStorage'
  ],

  /**
   * setRefreshStatus() Tests
   */
  setRefreshStatus: [
    'should update refresh status',
    'should update last refresh attempt timestamp',
    'should not persist (transient state)'
  ],

  /**
   * Computed Signals Tests
   */
  computedSignals: [
    'fullName should return "FirstName LastName"',
    'fullName should return "" when user is null',
    'initials should return "FL" (uppercase)',
    'initials should return "" when user is null',
    'displayName should return firstName when authenticated',
    'displayName should return "Guest" when not authenticated',
    'currentTheme should resolve "auto" to system preference',
    'tokenExpiresIn should return milliseconds remaining',
    'tokenExpiresIn should return 0 when token expired',
    'shouldRefreshToken should be true when <5min remaining',
    'shouldRefreshToken should be false when refreshing'
  ],

  /**
   * Persistence Tests
   */
  persistence: [
    'should persist user and auth metadata to localStorage',
    'should exclude refreshStatus from persistence',
    'should exclude lastRefreshAttempt from persistence',
    'should hydrate state from localStorage on init',
    'should handle localStorage errors gracefully'
  ],

  /**
   * Integration Tests
   */
  integration: [
    'should work with AuthService.login()',
    'should work with AuthService.logout()',
    'should work with AuthService.refreshToken()',
    'should inject correctly into components',
    'should reactive updates propagate to templates'
  ]
} as const;

/**
 * Type export for test scenario keys
 */
export type UserStoreTestCategory = keyof typeof UserStoreTestScenarios;
