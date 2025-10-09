import { TestBed } from '@angular/core/testing';
import { AuthStore } from './auth.store';

describe('AuthStore', () => {
  let store: InstanceType<typeof AuthStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(AuthStore);
  });

  describe('Initial State', () => {
    it('should initialize with default state', () => {
      expect(store.isAuthenticated()).toBe(false);
      expect(store.isRefreshing()).toBe(false);
      expect(store.refreshScheduled()).toBe(false);
      expect(store.nextRefreshAt()).toBeNull();
    });

    it('should initialize computed values correctly', () => {
      expect(store.timeUntilRefresh()).toBe(0);
      expect(store.canAttemptAuthActions()).toBe(false);
    });
  });

  describe('setAuthenticated', () => {
    it('should set authentication status to true', () => {
      store.setAuthenticated(true);
      expect(store.isAuthenticated()).toBe(true);
    });

    it('should set authentication status to false', () => {
      store.setAuthenticated(true);
      store.setAuthenticated(false);
      expect(store.isAuthenticated()).toBe(false);
    });

    it('should update canAttemptAuthActions computed when authenticated', () => {
      store.setAuthenticated(true);
      expect(store.canAttemptAuthActions()).toBe(true);
    });
  });

  describe('setRefreshing', () => {
    it('should set refreshing status to true', () => {
      store.setRefreshing(true);
      expect(store.isRefreshing()).toBe(true);
    });

    it('should set refreshing status to false', () => {
      store.setRefreshing(true);
      store.setRefreshing(false);
      expect(store.isRefreshing()).toBe(false);
    });

    it('should update canAttemptAuthActions when refreshing', () => {
      store.setAuthenticated(true);
      expect(store.canAttemptAuthActions()).toBe(true);

      store.setRefreshing(true);
      expect(store.canAttemptAuthActions()).toBe(false);
    });
  });

  describe('scheduleRefresh', () => {
    it('should schedule a refresh with timestamp', () => {
      const futureTime = Date.now() + 5000;
      store.scheduleRefresh(futureTime);

      expect(store.refreshScheduled()).toBe(true);
      expect(store.nextRefreshAt()).toBe(futureTime);
    });

    it('should update timeUntilRefresh computed', () => {
      const futureTime = Date.now() + 5000;
      store.scheduleRefresh(futureTime);

      const timeUntil = store.timeUntilRefresh();
      expect(timeUntil).toBeGreaterThan(0);
      expect(timeUntil).toBeLessThanOrEqual(5000);
    });

    it('should allow scheduling multiple times', () => {
      const firstTime = Date.now() + 3000;
      const secondTime = Date.now() + 6000;

      store.scheduleRefresh(firstTime);
      expect(store.nextRefreshAt()).toBe(firstTime);

      store.scheduleRefresh(secondTime);
      expect(store.nextRefreshAt()).toBe(secondTime);
    });
  });

  describe('cancelRefresh', () => {
    it('should cancel scheduled refresh', () => {
      const futureTime = Date.now() + 5000;
      store.scheduleRefresh(futureTime);

      store.cancelRefresh();

      expect(store.refreshScheduled()).toBe(false);
      expect(store.nextRefreshAt()).toBeNull();
      expect(store.timeUntilRefresh()).toBe(0);
    });

    it('should be safe to call when no refresh is scheduled', () => {
      expect(() => store.cancelRefresh()).not.toThrow();
      expect(store.refreshScheduled()).toBe(false);
    });
  });

  describe('clearAuth', () => {
    it('should reset all state to initial values', () => {
      // Set up some state
      store.setAuthenticated(true);
      store.setRefreshing(true);
      store.scheduleRefresh(Date.now() + 5000);

      // Clear everything
      store.clearAuth();

      expect(store.isAuthenticated()).toBe(false);
      expect(store.isRefreshing()).toBe(false);
      expect(store.refreshScheduled()).toBe(false);
      expect(store.nextRefreshAt()).toBeNull();
    });

    it('should reset computed values', () => {
      store.setAuthenticated(true);
      store.scheduleRefresh(Date.now() + 5000);

      store.clearAuth();

      expect(store.timeUntilRefresh()).toBe(0);
      expect(store.canAttemptAuthActions()).toBe(false);
    });
  });

  describe('Computed: timeUntilRefresh', () => {
    it('should return 0 when no refresh is scheduled', () => {
      expect(store.timeUntilRefresh()).toBe(0);
    });

    it('should return time remaining until refresh', () => {
      const futureTime = Date.now() + 10000;
      store.scheduleRefresh(futureTime);

      const timeUntil = store.timeUntilRefresh();
      expect(timeUntil).toBeGreaterThan(9000);
      expect(timeUntil).toBeLessThanOrEqual(10000);
    });

    it('should return 0 for past timestamps', () => {
      const pastTime = Date.now() - 5000;
      store.scheduleRefresh(pastTime);

      expect(store.timeUntilRefresh()).toBe(0);
    });

    it('should handle timestamps at current time', () => {
      const currentTime = Date.now();
      store.scheduleRefresh(currentTime);

      expect(store.timeUntilRefresh()).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Computed: canAttemptAuthActions', () => {
    it('should return false when not authenticated', () => {
      expect(store.canAttemptAuthActions()).toBe(false);
    });

    it('should return true when authenticated and not refreshing', () => {
      store.setAuthenticated(true);
      expect(store.canAttemptAuthActions()).toBe(true);
    });

    it('should return false when authenticated but refreshing', () => {
      store.setAuthenticated(true);
      store.setRefreshing(true);
      expect(store.canAttemptAuthActions()).toBe(false);
    });

    it('should return false when not authenticated but not refreshing', () => {
      store.setRefreshing(false);
      expect(store.canAttemptAuthActions()).toBe(false);
    });
  });

  describe('Integration Scenarios', () => {
    it('should handle complete authentication flow', () => {
      // Login
      store.setAuthenticated(true);
      expect(store.canAttemptAuthActions()).toBe(true);

      // Schedule token refresh
      const refreshTime = Date.now() + 300000; // 5 minutes
      store.scheduleRefresh(refreshTime);
      expect(store.refreshScheduled()).toBe(true);

      // Start refresh
      store.setRefreshing(true);
      expect(store.canAttemptAuthActions()).toBe(false);

      // Complete refresh
      store.setRefreshing(false);
      store.cancelRefresh();
      expect(store.canAttemptAuthActions()).toBe(true);

      // Logout
      store.clearAuth();
      expect(store.isAuthenticated()).toBe(false);
      expect(store.canAttemptAuthActions()).toBe(false);
    });

    it('should handle refresh failure and logout', () => {
      store.setAuthenticated(true);
      store.scheduleRefresh(Date.now() + 5000);

      // Refresh fails
      store.setRefreshing(true);
      store.setRefreshing(false);

      // Logout after failure
      store.clearAuth();

      expect(store.isAuthenticated()).toBe(false);
      expect(store.refreshScheduled()).toBe(false);
      expect(store.nextRefreshAt()).toBeNull();
    });

    it('should maintain state consistency during multiple operations', () => {
      // Authenticate
      store.setAuthenticated(true);

      // Schedule and cancel multiple times
      store.scheduleRefresh(Date.now() + 1000);
      store.cancelRefresh();
      store.scheduleRefresh(Date.now() + 2000);
      store.cancelRefresh();

      // State should still be valid
      expect(store.isAuthenticated()).toBe(true);
      expect(store.refreshScheduled()).toBe(false);
      expect(store.canAttemptAuthActions()).toBe(true);
    });
  });

  describe('Store Initialization Hook', () => {
    it('should log initialization message', () => {
      const consoleSpy = spyOn(console, 'log');

      // Create a new test bed to get a fresh instance
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({});
      TestBed.inject(AuthStore);

      expect(consoleSpy).toHaveBeenCalledWith('[AuthStore] Initialized');
    });
  });
});
