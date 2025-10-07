/**
 * App State Model
 *
 * Root state interface combining all store domains.
 *
 * @see specs/001-create-store-module/data-model.md
 */

import { AuthState } from './auth-state.model';
import { User } from './user.model';

/**
 * App State Interface
 *
 * Combines user profile and authentication state.
 * This is the root state shape for the UserStore.
 */
export interface AppState {
  // User Domain
  user: User | null; // null = not authenticated

  // Auth Domain
  auth: AuthState;
}
