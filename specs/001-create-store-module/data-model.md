# Data Model: User Store State

**Feature**: Global State Management Store
**Date**: 2025-10-07
**Phase**: Design (Phase 1)

---

## State Structure Overview

The user store manages two primary domains:
1. **User Profile**: User information and preferences
2. **Auth Metadata**: Authentication state and token information

---

## Entity Definitions

### User Interface

Aligns with backend User entity (see `../expense-tracker-api/docs/schemas/README.md`).

```typescript
export interface User {
  // Identity
  id: string;                    // UUID v4
  email: string;
  firstName: string;
  lastName: string;

  // Profile
  role: 'admin' | 'user';
  avatar?: string;
  isActive: boolean;
  isEmailVerified: boolean;

  // Localization
  locale: string;                // Default: 'en'
  timezone: string;              // IANA timezone

  // Preferences (JSONB)
  preferences: UserPreferences;

  // Settings (JSONB)
  settings: UserSettings;

  // Timestamps
  createdAt: string;             // ISO 8601 string
  updatedAt: string;
  lastLoginAt?: string;
}
```

### UserPreferences Interface

Nested within User, manages UI/UX preferences.

```typescript
export interface UserPreferences {
  // Display
  theme: 'light' | 'dark' | 'auto';    // Default: 'auto'
  language: string;                      // ISO 639-1 code, default: 'en'

  // Formatting
  currency: string;                      // ISO 4217 code, default: 'USD'
  dateFormat: string;                    // Default: 'MM/DD/YYYY'
  numberFormat: string;                  // Locale identifier, default: 'en-US'

  // Notifications
  notifications: {
    email: boolean;                      // Default: true
    push: boolean;                       // Default: true
    budgetAlerts: boolean;               // Default: true
    transactionReminders: boolean;       // Default: true
    weeklyReports: boolean;              // Default: false
    monthlyReports: boolean;             // Default: true
  };

  // Privacy
  privacy: {
    profileVisibility: 'public' | 'private';  // Default: 'private'
    shareAnalytics: boolean;                   // Default: false
  };
}
```

### UserSettings Interface

Nested within User, manages security and account settings.

```typescript
export interface UserSettings {
  // Security
  twoFactorEnabled: boolean;             // Default: false
  sessionTimeout: number;                // Seconds, default: 86400 (24h)
  autoLogout: boolean;                   // Default: true

  // Backup
  backupFrequency: 'daily' | 'weekly' | 'monthly' | 'never';  // Default: 'weekly'
  dataRetention: number;                 // Days, default: 2555 (~7 years)
}
```

### AuthState Interface

Manages authentication status and token metadata. **Does NOT store actual tokens** (tokens handled by AuthService for security).

```typescript
export interface AuthState {
  // Authentication Status
  isAuthenticated: boolean;              // Derived from user existence

  // Token Metadata
  tokenExpiry: number | null;            // Unix timestamp (ms), null if no token
  tokenIssuedAt: number | null;          // Unix timestamp (ms)

  // Refresh State
  refreshStatus: 'idle' | 'refreshing' | 'error';  // Default: 'idle'
  lastRefreshAttempt: number | null;     // Unix timestamp (ms)
}
```

### AppState Interface

Root state interface combining all store domains.

```typescript
export interface AppState {
  // User Domain
  user: User | null;                     // null = not authenticated

  // Auth Domain
  auth: AuthState;
}
```

---

## Initial State

State before user authentication or on fresh app load.

```typescript
const initialState: AppState = {
  user: null,
  auth: {
    isAuthenticated: false,
    tokenExpiry: null,
    tokenIssuedAt: null,
    refreshStatus: 'idle',
    lastRefreshAttempt: null
  }
};
```

---

## State Transitions

### 1. User Login (Successful)
**Trigger**: `AuthService.login()` succeeds
**Action**: `userStore.setUser(user, tokenExpiry)`
**Changes**:
```typescript
{
  user: {
    // Full user object from backend
    id: "uuid-v4",
    email: "user@example.com",
    firstName: "John",
    lastName: "Doe",
    // ... rest of user data
  },
  auth: {
    isAuthenticated: true,
    tokenExpiry: Date.now() + (15 * 60 * 1000),  // 15min from now
    tokenIssuedAt: Date.now(),
    refreshStatus: 'idle',
    lastRefreshAttempt: null
  }
}
```

### 2. Token Refresh (Start)
**Trigger**: `AuthInterceptor` detects expiring token
**Action**: `userStore.setRefreshStatus('refreshing')`
**Changes**:
```typescript
{
  user: { /* unchanged */ },
  auth: {
    isAuthenticated: true,
    tokenExpiry: /* unchanged */,
    tokenIssuedAt: /* unchanged */,
    refreshStatus: 'refreshing',  // Changed
    lastRefreshAttempt: Date.now()  // Changed
  }
}
```

### 3. Token Refresh (Success)
**Trigger**: `AuthService.refreshToken()` succeeds
**Action**: `userStore.updateTokenMetadata(newTokenExpiry)`
**Changes**:
```typescript
{
  user: { /* unchanged */ },
  auth: {
    isAuthenticated: true,
    tokenExpiry: Date.now() + (15 * 60 * 1000),  // Updated
    tokenIssuedAt: Date.now(),  // Updated
    refreshStatus: 'idle',  // Reset
    lastRefreshAttempt: /* unchanged */
  }
}
```

### 4. Token Refresh (Error)
**Trigger**: `AuthService.refreshToken()` fails
**Action**: `userStore.setRefreshStatus('error')`
**Changes**:
```typescript
{
  user: { /* unchanged */ },
  auth: {
    isAuthenticated: true,
    tokenExpiry: /* unchanged */,
    tokenIssuedAt: /* unchanged */,
    refreshStatus: 'error',  // Changed
    lastRefreshAttempt: /* unchanged */
  }
}
```

### 5. User Logout
**Trigger**: `AuthService.logout()`
**Action**: `userStore.clearUser()`
**Changes**:
```typescript
{
  user: null,  // Cleared
  auth: {
    isAuthenticated: false,  // Reset
    tokenExpiry: null,  // Cleared
    tokenIssuedAt: null,  // Cleared
    refreshStatus: 'idle',  // Reset
    lastRefreshAttempt: null  // Cleared
  }
}
```

### 6. User Profile Update
**Trigger**: User updates profile/preferences in settings
**Action**: `userStore.updateUser(partialUser)`
**Changes**:
```typescript
{
  user: {
    // Only updated fields change
    firstName: "Jane",  // Changed
    preferences: {
      theme: "dark",  // Changed
      // ... rest unchanged
    },
    updatedAt: new Date().toISOString()  // Backend timestamp
  },
  auth: { /* unchanged */ }
}
```

---

## Computed Values

Derived state calculated from base state.

### isAuthenticated
```typescript
computed(() => store.user() !== null)
```

### fullName
```typescript
computed(() => {
  const user = store.user();
  return user ? `${user.firstName} ${user.lastName}` : '';
})
```

### initials
```typescript
computed(() => {
  const user = store.user();
  if (!user) return '';
  return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
})
```

### displayName
```typescript
computed(() => {
  const user = store.user();
  return user ? user.firstName : 'Guest';
})
```

### currentTheme
```typescript
computed(() => {
  const user = store.user();
  if (!user) return 'auto';

  const theme = user.preferences.theme;
  if (theme === 'auto') {
    // Detect system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return theme;
})
```

### tokenExpiresIn
```typescript
computed(() => {
  const expiry = store.auth().tokenExpiry;
  if (!expiry) return 0;
  return Math.max(0, expiry - Date.now());
})
```

### shouldRefreshToken
```typescript
computed(() => {
  const expiresIn = store.tokenExpiresIn();
  const refreshStatus = store.auth().refreshStatus;

  // Refresh if <5min remaining and not already refreshing
  return expiresIn > 0 && expiresIn < (5 * 60 * 1000) && refreshStatus === 'idle';
})
```

---

## Validation Rules

### User Validation
- `id`: Must be valid UUID v4
- `email`: Must match RFC 5322 email format
- `firstName`: 1-100 characters, non-empty
- `lastName`: 1-100 characters, non-empty
- `role`: Must be 'admin' or 'user'
- `locale`: Must be valid locale string
- `timezone`: Must be valid IANA timezone

### Preferences Validation
- `theme`: Must be 'light', 'dark', or 'auto'
- `currency`: Must be valid ISO 4217 code (3 letters)
- `language`: Must be valid ISO 639-1 code (2 letters)

### Token Metadata Validation
- `tokenExpiry`: Must be future timestamp or null
- `tokenIssuedAt`: Must be past timestamp or null
- `refreshStatus`: Must be 'idle', 'refreshing', or 'error'

---

## Persistence Strategy

### Persisted Fields
Stored in `localStorage` under key `userStore`:
- `user`: Full user object (except sensitive data)
- `auth.tokenExpiry`: For proactive refresh detection
- `auth.tokenIssuedAt`: For debugging

### Excluded Fields (Not Persisted)
- `auth.refreshStatus`: Transient state, always starts as 'idle'
- `auth.lastRefreshAttempt`: Debugging data, not needed after refresh

### Serialization
```typescript
// Before saving to localStorage
const serialized = JSON.stringify({
  user: state.user,
  auth: {
    tokenExpiry: state.auth.tokenExpiry,
    tokenIssuedAt: state.auth.tokenIssuedAt
  }
});
```

### Deserialization
```typescript
// After loading from localStorage
const parsed = JSON.parse(serialized);
const rehydrated: AppState = {
  user: parsed.user,
  auth: {
    isAuthenticated: parsed.user !== null,
    tokenExpiry: parsed.auth.tokenExpiry,
    tokenIssuedAt: parsed.auth.tokenIssuedAt,
    refreshStatus: 'idle',  // Always reset
    lastRefreshAttempt: null  // Always reset
  }
};
```

---

## Type Guards

### isUser
```typescript
export function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'email' in value &&
    'firstName' in value &&
    'lastName' in value
  );
}
```

### isAuthState
```typescript
export function isAuthState(value: unknown): value is AuthState {
  return (
    typeof value === 'object' &&
    value !== null &&
    'isAuthenticated' in value &&
    'refreshStatus' in value
  );
}
```

---

## Notes for Implementation

1. **Type Safety**: All interfaces exported from `@core/models/index.ts` barrel file
2. **Immutability**: All state updates via `patchState()` maintain immutability
3. **Backend Sync**: User model matches backend DTO structure exactly
4. **Security**: Never persist tokens or passwords in store
5. **Defaults**: Use backend defaults for preferences/settings when not provided
6. **Timezone Awareness**: Store ISO strings, convert using user's timezone when displaying

---

**Status**: ✅ COMPLETE
**Next Step**: Generate API contracts for store methods
