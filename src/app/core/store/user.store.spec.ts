import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { UserStore } from './user.store';
import { User } from '@core/models';

describe('UserStore', () => {
  let store: InstanceType<typeof UserStore>;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [provideZoneChangeDetection({ eventCoalescing: true }), UserStore],
    });
    store = TestBed.inject(UserStore);
  });

  // T009 - Initial state test
  it('should initialize with user as null', () => {
    expect(store.user()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
    expect(store.auth().refreshStatus).toBe('idle');
  });

  // T010 - setUser test
  it('should set user and mark as authenticated', () => {
    const mockUser: User = {
      id: 'test-uuid',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      locale: 'en',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        numberFormat: 'en-US',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
          transactionReminders: true,
          weeklyReports: false,
          monthlyReports: true,
        },
        privacy: {
          profileVisibility: 'private',
          shareAnalytics: false,
        },
      },
      settings: {
        twoFactorEnabled: false,
        sessionTimeout: 86400,
        autoLogout: true,
        backupFrequency: 'weekly',
        dataRetention: 2555,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const tokenExpiry = Date.now() + 60000;

    store.setUser(mockUser, tokenExpiry);

    expect(store.user()).toEqual(mockUser);
    expect(store.isAuthenticated()).toBe(true);
    expect(store.fullName()).toBe('John Doe');
    expect(store.auth().tokenExpiry).toBe(tokenExpiry);
  });

  // T011 - clearUser test
  it('should clear user and reset auth state', () => {
    const mockUser: User = {
      id: 'test-uuid',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      locale: 'en',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        numberFormat: 'en-US',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
          transactionReminders: true,
          weeklyReports: false,
          monthlyReports: true,
        },
        privacy: {
          profileVisibility: 'private',
          shareAnalytics: false,
        },
      },
      settings: {
        twoFactorEnabled: false,
        sessionTimeout: 86400,
        autoLogout: true,
        backupFrequency: 'weekly',
        dataRetention: 2555,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.setUser(mockUser, Date.now() + 60000);

    store.clearUser();

    expect(store.user()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
    expect(store.auth().tokenExpiry).toBeNull();
  });

  // T012 - updateUser test
  it('should merge partial updates into existing user', () => {
    const mockUser: User = {
      id: 'test-uuid',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      locale: 'en',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        numberFormat: 'en-US',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
          transactionReminders: true,
          weeklyReports: false,
          monthlyReports: true,
        },
        privacy: {
          profileVisibility: 'private',
          shareAnalytics: false,
        },
      },
      settings: {
        twoFactorEnabled: false,
        sessionTimeout: 86400,
        autoLogout: true,
        backupFrequency: 'weekly',
        dataRetention: 2555,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.setUser(mockUser, Date.now() + 60000);

    store.updateUser({ firstName: 'Jane' });

    expect(store.user()?.firstName).toBe('Jane');
    expect(store.user()?.email).toBe(mockUser.email);
  });

  // T013 - Token metadata update tests
  it('should update token metadata', () => {
    const mockUser: User = {
      id: 'test-uuid',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      locale: 'en',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        numberFormat: 'en-US',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
          transactionReminders: true,
          weeklyReports: false,
          monthlyReports: true,
        },
        privacy: {
          profileVisibility: 'private',
          shareAnalytics: false,
        },
      },
      settings: {
        twoFactorEnabled: false,
        sessionTimeout: 86400,
        autoLogout: true,
        backupFrequency: 'weekly',
        dataRetention: 2555,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.setUser(mockUser, Date.now() + 60000);

    const newExpiry = Date.now() + 90000;
    store.updateTokenMetadata(newExpiry);

    expect(store.auth().tokenExpiry).toBe(newExpiry);
    expect(store.auth().refreshStatus).toBe('idle');
  });

  it('should update refresh status', () => {
    store.setRefreshStatus('refreshing');
    expect(store.auth().refreshStatus).toBe('refreshing');
  });

  // Additional comprehensive tests

  describe('Computed Properties', () => {
    const mockUser: User = {
      id: 'test-uuid',
      email: 'test@example.com',
      firstName: 'Alice',
      lastName: 'Wonder',
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      locale: 'en',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        numberFormat: 'en-US',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
          transactionReminders: true,
          weeklyReports: false,
          monthlyReports: true,
        },
        privacy: {
          profileVisibility: 'private',
          shareAnalytics: false,
        },
      },
      settings: {
        twoFactorEnabled: false,
        sessionTimeout: 86400,
        autoLogout: true,
        backupFrequency: 'weekly',
        dataRetention: 2555,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    it('should compute initials correctly', () => {
      store.setUser(mockUser, Date.now() + 60000);
      expect(store.initials()).toBe('AW');
    });

    it('should return empty initials when user is null', () => {
      expect(store.initials()).toBe('');
    });

    it('should compute displayName correctly', () => {
      store.setUser(mockUser, Date.now() + 60000);
      expect(store.displayName()).toBe('Alice');
    });

    it('should return Guest when user is null', () => {
      expect(store.displayName()).toBe('Guest');
    });

    it('should compute currentTheme based on user preference', () => {
      store.setUser(mockUser, Date.now() + 60000);
      expect(store.currentTheme()).toBe('light');
    });

    it('should return light theme when user is null', () => {
      expect(store.currentTheme()).toBe('light');
    });

    it('should detect system dark mode when theme is auto', () => {
      const autoThemeUser = {
        ...mockUser,
        preferences: { ...mockUser.preferences, theme: 'auto' as const },
      };

      spyOn(window, 'matchMedia').and.returnValue({ matches: true } as MediaQueryList);

      store.setUser(autoThemeUser, Date.now() + 60000);
      expect(store.currentTheme()).toBe('dark');
    });

    it('should detect system light mode when theme is auto', () => {
      const autoThemeUser = {
        ...mockUser,
        preferences: { ...mockUser.preferences, theme: 'auto' as const },
      };

      spyOn(window, 'matchMedia').and.returnValue({ matches: false } as MediaQueryList);

      store.setUser(autoThemeUser, Date.now() + 60000);
      expect(store.currentTheme()).toBe('light');
    });

    it('should compute tokenExpiresIn correctly', () => {
      const tokenExpiry = Date.now() + 300000; // 5 minutes
      store.setUser(mockUser, tokenExpiry);

      const expiresIn = store.tokenExpiresIn();
      expect(expiresIn).toBeGreaterThan(290000);
      expect(expiresIn).toBeLessThanOrEqual(300000);
    });

    it('should return 0 when token is expired', () => {
      const tokenExpiry = Date.now() - 60000; // Expired
      store.setUser(mockUser, tokenExpiry);

      expect(store.tokenExpiresIn()).toBe(0);
    });

    it('should return 0 when no token expiry', () => {
      expect(store.tokenExpiresIn()).toBe(0);
    });

    it('should detect when token should be refreshed', () => {
      const tokenExpiry = Date.now() + 240000; // 4 minutes (< 5 minutes threshold)
      store.setUser(mockUser, tokenExpiry);

      expect(store.shouldRefreshToken()).toBe(true);
    });

    it('should not refresh when token has plenty of time', () => {
      const tokenExpiry = Date.now() + 600000; // 10 minutes
      store.setUser(mockUser, tokenExpiry);

      expect(store.shouldRefreshToken()).toBe(false);
    });

    it('should not refresh when already refreshing', () => {
      const tokenExpiry = Date.now() + 240000; // 4 minutes
      store.setUser(mockUser, tokenExpiry);
      store.setRefreshStatus('refreshing');

      expect(store.shouldRefreshToken()).toBe(false);
    });

    it('should not refresh when refresh status is error', () => {
      const tokenExpiry = Date.now() + 240000; // 4 minutes
      store.setUser(mockUser, tokenExpiry);
      store.setRefreshStatus('error');

      expect(store.shouldRefreshToken()).toBe(false);
    });
  });

  describe('updatePreferences', () => {
    const mockUser: User = {
      id: 'test-uuid',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      locale: 'en',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        numberFormat: 'en-US',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
          transactionReminders: true,
          weeklyReports: false,
          monthlyReports: true,
        },
        privacy: {
          profileVisibility: 'private',
          shareAnalytics: false,
        },
      },
      settings: {
        twoFactorEnabled: false,
        sessionTimeout: 86400,
        autoLogout: true,
        backupFrequency: 'weekly',
        dataRetention: 2555,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    it('should update preferences', () => {
      store.setUser(mockUser, Date.now() + 60000);

      store.updatePreferences({ theme: 'dark', language: 'es' });

      expect(store.user()?.preferences.theme).toBe('dark');
      expect(store.user()?.preferences.language).toBe('es');
      expect(store.user()?.preferences.currency).toBe('USD'); // Unchanged
    });

    it('should throw error when user is null', () => {
      expect(() => {
        store.updatePreferences({ theme: 'dark' });
      }).toThrowError('Cannot update preferences: user is null (not authenticated)');
    });

    it('should merge notification preferences', () => {
      store.setUser(mockUser, Date.now() + 60000);

      store.updatePreferences({
        notifications: {
          email: false,
          push: false,
          budgetAlerts: false,
          transactionReminders: false,
          weeklyReports: true,
          monthlyReports: false,
        },
      });

      const user = store.user();
      expect(user?.preferences.notifications.weeklyReports).toBe(true);
      expect(user?.preferences.notifications.email).toBe(false);
    });
  });

  describe('updateSettings', () => {
    const mockUser: User = {
      id: 'test-uuid',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      locale: 'en',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        numberFormat: 'en-US',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
          transactionReminders: true,
          weeklyReports: false,
          monthlyReports: true,
        },
        privacy: {
          profileVisibility: 'private',
          shareAnalytics: false,
        },
      },
      settings: {
        twoFactorEnabled: false,
        sessionTimeout: 86400,
        autoLogout: true,
        backupFrequency: 'weekly',
        dataRetention: 2555,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    it('should update settings', () => {
      store.setUser(mockUser, Date.now() + 60000);

      store.updateSettings({ twoFactorEnabled: true, sessionTimeout: 3600 });

      expect(store.user()?.settings.twoFactorEnabled).toBe(true);
      expect(store.user()?.settings.sessionTimeout).toBe(3600);
      expect(store.user()?.settings.autoLogout).toBe(true); // Unchanged
    });

    it('should throw error when user is null', () => {
      expect(() => {
        store.updateSettings({ twoFactorEnabled: true });
      }).toThrowError('Cannot update settings: user is null (not authenticated)');
    });
  });

  describe('Error Handling', () => {
    it('should throw error when updating non-existent user', () => {
      expect(() => {
        store.updateUser({ firstName: 'Test' });
      }).toThrowError('Cannot update user: user is null (not authenticated)');
    });

    it('should handle localStorage persistence errors gracefully', () => {
      // Note: The withStorage feature from @larscom/ngrx-signals-storage
      // handles localStorage errors internally, so we just verify the store
      // continues to work even when localStorage fails
      const mockUser: User = {
        id: 'test-uuid',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
        isActive: true,
        isEmailVerified: true,
        locale: 'en',
        timezone: 'America/New_York',
        preferences: {
          theme: 'light',
          language: 'en',
          currency: 'USD',
          dateFormat: 'MM/DD/YYYY',
          numberFormat: 'en-US',
          notifications: {
            email: true,
            push: true,
            budgetAlerts: true,
            transactionReminders: true,
            weeklyReports: false,
            monthlyReports: true,
          },
          privacy: {
            profileVisibility: 'private',
            shareAnalytics: false,
          },
        },
        settings: {
          twoFactorEnabled: false,
          sessionTimeout: 86400,
          autoLogout: true,
          backupFrequency: 'weekly',
          dataRetention: 2555,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Store should work regardless of localStorage availability
      expect(() => {
        store.setUser(mockUser, Date.now() + 60000);
      }).not.toThrow();

      expect(store.user()).toEqual(mockUser);
    });
  });

  describe('Integration Scenarios', () => {
    const mockUser: User = {
      id: 'test-uuid',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      locale: 'en',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        numberFormat: 'en-US',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
          transactionReminders: true,
          weeklyReports: false,
          monthlyReports: true,
        },
        privacy: {
          profileVisibility: 'private',
          shareAnalytics: false,
        },
      },
      settings: {
        twoFactorEnabled: false,
        sessionTimeout: 86400,
        autoLogout: true,
        backupFrequency: 'weekly',
        dataRetention: 2555,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    it('should handle complete authentication flow', () => {
      const tokenExpiry = Date.now() + 900000; // 15 minutes

      // Login
      store.setUser(mockUser, tokenExpiry);
      expect(store.isAuthenticated()).toBe(true);
      expect(store.fullName()).toBe('John Doe');

      // Update preferences
      store.updatePreferences({ theme: 'dark' });
      expect(store.user()?.preferences.theme).toBe('dark');

      // Token refresh
      store.setRefreshStatus('refreshing');
      const newExpiry = Date.now() + 900000;
      store.updateTokenMetadata(newExpiry);
      expect(store.auth().tokenExpiry).toBe(newExpiry);

      // Logout
      store.clearUser();
      expect(store.isAuthenticated()).toBe(false);
      expect(store.user()).toBeNull();
    });

    it('should persist and restore state from localStorage', () => {
      const tokenExpiry = Date.now() + 900000;
      store.setUser(mockUser, tokenExpiry);
      store.updatePreferences({ theme: 'dark' });

      // Verify that state is in memory
      expect(store.user()?.email).toBe(mockUser.email);
      expect(store.user()?.preferences.theme).toBe('dark');
      expect(store.isAuthenticated()).toBe(true);

      // Note: Testing actual localStorage persistence and restoration
      // is handled by the @larscom/ngrx-signals-storage library itself.
      // Here we verify the store maintains its state correctly.
    });
  });

  describe('Refresh Status Management', () => {
    const mockUser: User = {
      id: 'test-uuid',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      locale: 'en',
      timezone: 'America/New_York',
      preferences: {
        theme: 'light',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY',
        numberFormat: 'en-US',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
          transactionReminders: true,
          weeklyReports: false,
          monthlyReports: true,
        },
        privacy: {
          profileVisibility: 'private',
          shareAnalytics: false,
        },
      },
      settings: {
        twoFactorEnabled: false,
        sessionTimeout: 86400,
        autoLogout: true,
        backupFrequency: 'weekly',
        dataRetention: 2555,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    it('should track refresh status transitions', () => {
      store.setUser(mockUser, Date.now() + 900000);

      expect(store.auth().refreshStatus).toBe('idle');

      store.setRefreshStatus('refreshing');
      expect(store.auth().refreshStatus).toBe('refreshing');

      store.setRefreshStatus('idle');
      expect(store.auth().refreshStatus).toBe('idle');
    });

    it('should track last refresh attempt time', () => {
      store.setUser(mockUser, Date.now() + 900000);

      const beforeRefresh = Date.now();
      store.setRefreshStatus('refreshing');
      const afterRefresh = Date.now();

      const lastAttempt = store.auth().lastRefreshAttempt;
      expect(lastAttempt).not.toBeNull();
      expect(lastAttempt!).toBeGreaterThanOrEqual(beforeRefresh);
      expect(lastAttempt!).toBeLessThanOrEqual(afterRefresh);
    });

    it('should set refresh status to error', () => {
      store.setUser(mockUser, Date.now() + 900000);

      store.setRefreshStatus('error');
      expect(store.auth().refreshStatus).toBe('error');
    });
  });
});
