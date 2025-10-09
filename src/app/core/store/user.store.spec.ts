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
});
