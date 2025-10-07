import { computed } from '@angular/core';
import { signalStore, withState, withComputed, withMethods, withHooks, patchState } from '@ngrx/signals';
import { withStorage } from '@larscom/ngrx-signals-storage';
import { User, AppState } from '@core/models';

const initialState: AppState = {
  user: null,
  auth: {
    isAuthenticated: false,
    tokenExpiry: null,
    tokenIssuedAt: null,
    refreshStatus: 'idle',
    lastRefreshAttempt: null,
  },
};

export const UserStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(store => ({
    isAuthenticated: computed(() => store.user() !== null),

    fullName: computed(() => {
      const user = store.user();
      return user ? `${user.firstName} ${user.lastName}` : '';
    }),

    initials: computed(() => {
      const user = store.user();
      if (!user) return '';
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }),

    displayName: computed(() => {
      const user = store.user();
      return user ? user.firstName : 'Guest';
    }),

    currentTheme: computed(() => {
      const user = store.user();
      if (!user) return 'light' as const;

      const theme = user.preferences.theme;
      if (theme === 'auto') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? ('dark' as const) : ('light' as const);
      }
      return theme;
    }),

    tokenExpiresIn: computed(() => {
      const expiry = store.auth().tokenExpiry;
      if (!expiry) return 0;
      return Math.max(0, expiry - Date.now());
    }),

    shouldRefreshToken: computed(() => {
      const expiry = store.auth().tokenExpiry;
      if (!expiry) return false;

      const expiresIn = Math.max(0, expiry - Date.now());
      const refreshStatus = store.auth().refreshStatus;

      return expiresIn > 0 && expiresIn < 5 * 60 * 1000 && refreshStatus === 'idle';
    }),
  })),
  withMethods(store => ({
    setUser(user: User, tokenExpiry: number): void {
      patchState(store, {
        user,
        auth: {
          isAuthenticated: true,
          tokenExpiry,
          tokenIssuedAt: Date.now(),
          refreshStatus: 'idle',
          lastRefreshAttempt: null,
        },
      });
    },

    clearUser(): void {
      patchState(store, {
        user: null,
        auth: {
          isAuthenticated: false,
          tokenExpiry: null,
          tokenIssuedAt: null,
          refreshStatus: 'idle',
          lastRefreshAttempt: null,
        },
      });
    },

    updateUser(updates: Partial<User>): void {
      const currentUser = store.user();
      if (!currentUser) {
        throw new Error('Cannot update user: user is null (not authenticated)');
      }

      patchState(store, {
        user: { ...currentUser, ...updates },
      });
    },

    updateTokenMetadata(tokenExpiry: number): void {
      patchState(store, {
        auth: {
          ...store.auth(),
          tokenExpiry,
          tokenIssuedAt: Date.now(),
          refreshStatus: 'idle',
        },
      });
    },

    setRefreshStatus(status: 'idle' | 'refreshing' | 'error'): void {
      patchState(store, {
        auth: {
          ...store.auth(),
          refreshStatus: status,
          lastRefreshAttempt: Date.now(),
        },
      });
    },

    updatePreferences(preferences: Partial<User['preferences']>): void {
      const currentUser = store.user();
      if (!currentUser) {
        throw new Error('Cannot update preferences: user is null (not authenticated)');
      }

      patchState(store, {
        user: {
          ...currentUser,
          preferences: {
            ...currentUser.preferences,
            ...preferences,
          },
        },
      });
    },

    updateSettings(settings: Partial<User['settings']>): void {
      const currentUser = store.user();
      if (!currentUser) {
        throw new Error('Cannot update settings: user is null (not authenticated)');
      }

      patchState(store, {
        user: {
          ...currentUser,
          settings: {
            ...currentUser.settings,
            ...settings,
          },
        },
      });
    },
  })),
  withStorage('userStore', () => localStorage),
  withHooks({
    onInit() {
      console.log('[UserStore] Initialized');
    },
  })
);
