import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { UserStore } from '@core/store';
import { StorageService } from './storage.service';
import { User, ApiResponse, RefreshTokenResponse } from '@core/models';
import { environment } from '../../../environments/environment';

describe('AuthService - UserStore Integration', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let store: InstanceType<typeof UserStore>;
  let router: jasmine.SpyObj<Router>;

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

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();

    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService,
        UserStore,
        StorageService,
        { provide: Router, useValue: routerSpy },
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(UserStore);
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  describe('Token Refresh Integration', () => {
    // T019 - Token refresh updates store metadata
    it('should update store metadata on successful token refresh', done => {
      // Setup: Set user in store with expiring token
      store.setUser(mockUser, Date.now() + 1000); // About to expire

      // Set refresh token in storage
      service['storage'].setItem('refreshToken', 'old-refresh-token');

      const mockRefreshResponse: ApiResponse<RefreshTokenResponse> = {
        success: true,
        data: {
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
          expiresIn: '15m',
        },
        meta: {
          timestamp: new Date().toISOString(),
          path: '/auth/refresh',
          method: 'POST',
        },
      };

      // Execute
      service.refreshToken().subscribe({
        next: () => {
          // Verify store metadata was updated
          expect(store.auth().tokenExpiry).toBeGreaterThan(Date.now());
          expect(store.auth().refreshStatus).toBe('idle');
          expect(store.auth().tokenIssuedAt).toBeGreaterThan(Date.now() - 1000);
          done();
        },
        error: error => {
          fail('Token refresh should succeed: ' + error);
          done();
        },
      });

      // Mock HTTP response
      const req = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
      expect(req.request.method).toBe('POST');
      req.flush(mockRefreshResponse);
    });

    it('should set refresh status to refreshing at start', () => {
      // Set refresh token in storage
      service['storage'].setItem('refreshToken', 'test-refresh-token');

      const mockRefreshResponse: ApiResponse<RefreshTokenResponse> = {
        success: true,
        data: {
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
          expiresIn: '15m',
        },
        meta: {
          timestamp: new Date().toISOString(),
          path: '/auth/refresh',
          method: 'POST',
        },
      };

      service.refreshToken().subscribe();

      // Immediately after calling refreshToken, status should be refreshing
      expect(store.auth().refreshStatus).toBe('refreshing');

      // Complete the request
      const req = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
      req.flush(mockRefreshResponse);
    });

    it('should set refresh status to error on failure', done => {
      // Set user in store
      store.setUser(mockUser, Date.now() + 60000);

      // Set refresh token in storage
      service['storage'].setItem('refreshToken', 'test-refresh-token');

      service.refreshToken().subscribe({
        next: () => {
          fail('Token refresh should fail');
          done();
        },
        error: () => {
          // Verify store status was set to error
          expect(store.auth().refreshStatus).toBe('error');
          // Verify user was cleared (this is the expected behavior on refresh failure)
          expect(store.user()).toBeNull();
          expect(store.isAuthenticated()).toBe(false);
          done();
        },
      });

      // Mock HTTP error response
      const req = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
      req.error(new ProgressEvent('error'), { status: 401 });
    });
  });

  describe('Logout Integration', () => {
    it('should clear user from store on logout', done => {
      // Setup: Set user in store
      store.setUser(mockUser, Date.now() + 60000);
      expect(store.user()).not.toBeNull();

      service.logout().subscribe({
        next: () => {
          // Verify user was cleared from store
          expect(store.user()).toBeNull();
          expect(store.isAuthenticated()).toBe(false);
          expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
          done();
        },
        error: error => {
          fail('Logout should succeed: ' + error);
          done();
        },
      });

      // Mock HTTP response
      const req = httpMock.expectOne(`${environment.apiUrl}/auth/logout`);
      expect(req.request.method).toBe('POST');
      req.flush({});
    });

    it('should clear user from store even if logout request fails', done => {
      // Setup: Set user in store
      store.setUser(mockUser, Date.now() + 60000);
      expect(store.user()).not.toBeNull();

      service.logout().subscribe({
        next: () => {
          fail('Logout should fail');
          done();
        },
        error: () => {
          // Verify user was still cleared from store
          expect(store.user()).toBeNull();
          expect(store.isAuthenticated()).toBe(false);
          expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
          done();
        },
      });

      // Mock HTTP error response
      const req = httpMock.expectOne(`${environment.apiUrl}/auth/logout`);
      req.error(new ProgressEvent('error'), { status: 500 });
    });
  });

  describe('Helper Methods', () => {
    it('should calculate token expiry correctly for minutes', () => {
      const expiresIn = '15m';
      const expiry = service['calculateTokenExpiry'](expiresIn);
      const expectedExpiry = Date.now() + 15 * 60 * 1000;

      // Allow 1 second margin for test execution time
      expect(expiry).toBeGreaterThan(expectedExpiry - 1000);
      expect(expiry).toBeLessThan(expectedExpiry + 1000);
    });

    it('should calculate token expiry correctly for hours', () => {
      const expiresIn = '2h';
      const expiry = service['calculateTokenExpiry'](expiresIn);
      const expectedExpiry = Date.now() + 2 * 60 * 60 * 1000;

      expect(expiry).toBeGreaterThan(expectedExpiry - 1000);
      expect(expiry).toBeLessThan(expectedExpiry + 1000);
    });

    it('should default to 15 minutes for invalid format', () => {
      const expiresIn = 'invalid';
      const expiry = service['calculateTokenExpiry'](expiresIn);
      const expectedExpiry = Date.now() + 15 * 60 * 1000;

      expect(expiry).toBeGreaterThan(expectedExpiry - 1000);
      expect(expiry).toBeLessThan(expectedExpiry + 1000);
    });
  });
});
