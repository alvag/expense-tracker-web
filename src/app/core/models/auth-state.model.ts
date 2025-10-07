/**
 * Auth State Model
 *
 * Defines authentication state and token metadata.
 * Does NOT store actual tokens (tokens handled by AuthService for security).
 *
 * @see specs/001-create-store-module/data-model.md
 */

/**
 * Refresh Status Type
 *
 * Tracks the current state of token refresh operations.
 */
export type RefreshStatus = 'idle' | 'refreshing' | 'error';

/**
 * Auth State Interface
 *
 * Manages authentication status and token metadata.
 * Used by UserStore to track auth state without storing sensitive tokens.
 */
export interface AuthState {
  // Authentication Status
  isAuthenticated: boolean; // Derived from user existence

  // Token Metadata (NOT the actual tokens)
  tokenExpiry: number | null; // Unix timestamp (ms), null if no token
  tokenIssuedAt: number | null; // Unix timestamp (ms)

  // Refresh State
  refreshStatus: RefreshStatus; // Default: 'idle'
  lastRefreshAttempt: number | null; // Unix timestamp (ms)
}
