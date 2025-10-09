import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { UserStore, AuthStore } from '@core/store';
import { StorageService } from './storage.service';
import { User, ApiResponse, RefreshTokenResponse } from '@core/models';
import { environment } from '../../../environments/environment';

describe('AuthService - Store Integration', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let userStore: InstanceType<typeof UserStore>;
  let authStore: InstanceType<typeof AuthStore>;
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
        AuthStore,
        StorageService,
        { provide: Router, useValue: routerSpy },
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    userStore = TestBed.inject(UserStore);
    authStore = TestBed.inject(AuthStore);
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
      userStore.setUser(mockUser, Date.now() + 1000); // About to expire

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
          // Verify UserStore metadata was updated
          expect(userStore.auth().tokenExpiry).toBeGreaterThan(Date.now());
          expect(userStore.auth().refreshStatus).toBe('idle');
          expect(userStore.auth().tokenIssuedAt).toBeGreaterThan(Date.now() - 1000);

          // Verify AuthStore state was updated
          expect(authStore.isRefreshing()).toBe(false);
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
      expect(userStore.auth().refreshStatus).toBe('refreshing');
      expect(authStore.isRefreshing()).toBe(true);

      // Complete the request
      const req = httpMock.expectOne(`${environment.apiUrl}/auth/refresh`);
      req.flush(mockRefreshResponse);
    });

    it('should set refresh status to error on failure', done => {
      // Set user in store
      userStore.setUser(mockUser, Date.now() + 60000);

      // Set refresh token in storage
      service['storage'].setItem('refreshToken', 'test-refresh-token');

      service.refreshToken().subscribe({
        next: () => {
          fail('Token refresh should fail');
          done();
        },
        error: () => {
          // Verify UserStore status was set to error
          expect(userStore.auth().refreshStatus).toBe('error');
          // Verify user was cleared (this is the expected behavior on refresh failure)
          expect(userStore.user()).toBeNull();
          expect(userStore.isAuthenticated()).toBe(false);

          // Verify AuthStore state was updated
          expect(authStore.isRefreshing()).toBe(false);
          expect(authStore.isAuthenticated()).toBe(false);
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
      // Setup: Set user in store and auth state
      userStore.setUser(mockUser, Date.now() + 60000);
      authStore.setAuthenticated(true);
      expect(userStore.user()).not.toBeNull();

      service.logout().subscribe({
        next: () => {
          // Verify user was cleared from UserStore
          expect(userStore.user()).toBeNull();
          expect(userStore.isAuthenticated()).toBe(false);

          // Verify auth state was cleared from AuthStore
          expect(authStore.isAuthenticated()).toBe(false);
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
      // Setup: Set user in store and auth state
      userStore.setUser(mockUser, Date.now() + 60000);
      authStore.setAuthenticated(true);
      expect(userStore.user()).not.toBeNull();

      service.logout().subscribe({
        next: () => {
          fail('Logout should fail');
          done();
        },
        error: () => {
          // Verify user was still cleared from UserStore
          expect(userStore.user()).toBeNull();
          expect(userStore.isAuthenticated()).toBe(false);

          // Verify auth state was cleared from AuthStore
          expect(authStore.isAuthenticated()).toBe(false);
          expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
          done();
        },
      });

      // Mock HTTP error response
      const req = httpMock.expectOne(`${environment.apiUrl}/auth/logout`);
      req.error(new ProgressEvent('error'), { status: 500 });
    });
  });

  describe('Registration', () => {
    it('should successfully register a new user', done => {
      const registerData = {
        email: 'newuser@example.com',
        password: 'Test123456',
        firstName: 'Jane',
        lastName: 'Smith',
      };

      const mockResponse: ApiResponse<{ message: string }> = {
        success: true,
        data: {
          message: 'Registration successful. Please check your email to verify your account.',
        },
        meta: {
          timestamp: new Date().toISOString(),
          path: '/auth/register',
          method: 'POST',
        },
      };

      service.register(registerData).subscribe({
        next: response => {
          expect(response.success).toBe(true);
          expect(response.data.message).toContain('Registration successful');
          done();
        },
        error: () => {
          fail('Registration should succeed');
          done();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/register`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(registerData);
      req.flush(mockResponse);
    });

    it('should handle registration errors', done => {
      const registerData = {
        email: 'existing@example.com',
        password: 'Test123456',
        firstName: 'Jane',
        lastName: 'Smith',
      };

      service.register(registerData).subscribe({
        next: () => {
          fail('Registration should fail');
          done();
        },
        error: error => {
          expect(error).toBeDefined();
          done();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/register`);
      req.error(new ProgressEvent('error'), { status: 400 });
    });
  });

  describe('Email Verification', () => {
    it('should verify email and update stores', done => {
      const token = 'verification-token-123';
      const mockResponse: ApiResponse<{
        accessToken: string;
        refreshToken: string;
        expiresIn: string;
      }> = {
        success: true,
        data: {
          accessToken: 'access-token-123',
          refreshToken: 'refresh-token-123',
          expiresIn: '15m',
        },
        meta: {
          timestamp: new Date().toISOString(),
          path: '/auth/verify-email',
          method: 'POST',
        },
      };

      service.verifyEmail(token).subscribe({
        next: () => {
          expect(authStore.isAuthenticated()).toBe(true);
          expect(service.getAccessToken()).toBe('access-token-123');
          expect(service.getRefreshToken()).toBe('refresh-token-123');
          done();
        },
        error: () => {
          fail('Email verification should succeed');
          done();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/verify-email`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ token });
      req.flush(mockResponse);

      // Mock user profile fetch
      const profileReq = httpMock.expectOne(`${environment.apiUrl}/users/profile`);
      profileReq.flush({
        success: true,
        data: mockUser,
        meta: { timestamp: new Date().toISOString(), path: '/users/profile', method: 'GET' },
      });
    });

    it('should handle verification errors', done => {
      const token = 'invalid-token';

      service.verifyEmail(token).subscribe({
        next: () => {
          fail('Verification should fail');
          done();
        },
        error: error => {
          expect(error).toBeDefined();
          done();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/verify-email`);
      req.error(new ProgressEvent('error'), { status: 400 });
    });
  });

  describe('Resend Verification Email', () => {
    it('should successfully resend verification email', done => {
      const email = 'test@example.com';
      const mockResponse: ApiResponse<{ message: string }> = {
        success: true,
        data: {
          message: 'Verification email sent successfully',
        },
        meta: {
          timestamp: new Date().toISOString(),
          path: '/auth/resend-verification-email',
          method: 'POST',
        },
      };

      service.resendVerificationEmail(email).subscribe({
        next: response => {
          expect(response.success).toBe(true);
          done();
        },
        error: () => {
          fail('Resend verification should succeed');
          done();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/resend-verification-email`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email });
      req.flush(mockResponse);
    });
  });

  describe('Login', () => {
    it('should login successfully and update stores', done => {
      const loginData = {
        email: 'test@example.com',
        password: 'Test123456',
        rememberMe: true,
      };

      const mockResponse: ApiResponse<{
        accessToken: string;
        refreshToken: string;
        expiresIn: string;
      }> = {
        success: true,
        data: {
          accessToken: 'access-token-456',
          refreshToken: 'refresh-token-456',
          expiresIn: '15m',
        },
        meta: {
          timestamp: new Date().toISOString(),
          path: '/auth/login',
          method: 'POST',
        },
      };

      service.login(loginData).subscribe({
        next: () => {
          expect(authStore.isAuthenticated()).toBe(true);
          expect(service.getAccessToken()).toBe('access-token-456');
          expect(service.getRefreshToken()).toBe('refresh-token-456');
          done();
        },
        error: () => {
          fail('Login should succeed');
          done();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
      expect(req.request.method).toBe('POST');
      req.flush(mockResponse);

      // Mock user profile fetch
      const profileReq = httpMock.expectOne(`${environment.apiUrl}/users/profile`);
      profileReq.flush({
        success: true,
        data: mockUser,
        meta: { timestamp: new Date().toISOString(), path: '/users/profile', method: 'GET' },
      });
    });

    it('should handle login errors', done => {
      const loginData = {
        email: 'wrong@example.com',
        password: 'WrongPassword',
      };

      service.login(loginData).subscribe({
        next: () => {
          fail('Login should fail');
          done();
        },
        error: error => {
          expect(error).toBeDefined();
          done();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
      req.error(new ProgressEvent('error'), { status: 401 });
    });
  });

  describe('Change Password', () => {
    it('should change password and clear authentication', done => {
      userStore.setUser(mockUser, Date.now() + 60000);
      authStore.setAuthenticated(true);

      const changePasswordData = {
        currentPassword: 'OldPassword123',
        newPassword: 'NewPassword456',
      };

      service.changePassword(changePasswordData).subscribe({
        next: () => {
          expect(userStore.user()).toBeNull();
          expect(authStore.isAuthenticated()).toBe(false);
          expect(service.getAccessToken()).toBeNull();
          expect(service.getRefreshToken()).toBeNull();
          expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
          done();
        },
        error: () => {
          fail('Change password should succeed');
          done();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/change-password`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(changePasswordData);
      req.flush({});
    });

    it('should handle change password errors', done => {
      const changePasswordData = {
        currentPassword: 'WrongPassword',
        newPassword: 'NewPassword456',
      };

      service.changePassword(changePasswordData).subscribe({
        next: () => {
          fail('Change password should fail');
          done();
        },
        error: error => {
          expect(error).toBeDefined();
          done();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/change-password`);
      req.error(new ProgressEvent('error'), { status: 400 });
    });
  });

  describe('Token Management', () => {
    it('should save and retrieve tokens', () => {
      const tokens = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: '15m',
      };

      service.saveTokens(tokens);

      expect(service.getAccessToken()).toBe('test-access-token');
      expect(service.getRefreshToken()).toBe('test-refresh-token');
    });

    it('should clear tokens', () => {
      const tokens = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresIn: '15m',
      };

      service.saveTokens(tokens);
      expect(service.getAccessToken()).not.toBeNull();

      service.clearTokens();

      expect(service.getAccessToken()).toBeNull();
      expect(service.getRefreshToken()).toBeNull();
    });

    it('should decode valid JWT token', () => {
      // Valid JWT token with payload: {"sub":"123","exp":9999999999}
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJleHAiOjk5OTk5OTk5OTl9.xxx';

      const decoded = service.decodeToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded?.['sub']).toBe('123');
      expect(decoded?.exp).toBe(9999999999);
    });

    it('should return null for invalid token', () => {
      const invalidToken = 'invalid.token.format';

      const decoded = service.decodeToken(invalidToken);

      expect(decoded).toBeNull();
    });

    it('should check if token is expired', () => {
      // Token with exp in the past
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE2MDAwMDAwMDB9.xxx';
      expect(service.isTokenExpired(expiredToken)).toBe(true);

      // Token with exp in the future
      const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjk5OTk5OTk5OTl9.xxx';
      expect(service.isTokenExpired(validToken)).toBe(false);

      // Null token
      expect(service.isTokenExpired(null)).toBe(true);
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

    it('should calculate token expiry correctly for seconds', () => {
      const expiresIn = '30s';
      const expiry = service['calculateTokenExpiry'](expiresIn);
      const expectedExpiry = Date.now() + 30 * 1000;

      expect(expiry).toBeGreaterThan(expectedExpiry - 1000);
      expect(expiry).toBeLessThan(expectedExpiry + 1000);
    });

    it('should calculate token expiry correctly for days', () => {
      const expiresIn = '7d';
      const expiry = service['calculateTokenExpiry'](expiresIn);
      const expectedExpiry = Date.now() + 7 * 24 * 60 * 60 * 1000;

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

  describe('Token Refresh Error Handling', () => {
    it('should return error when no refresh token available', done => {
      service['storage'].removeItem('refreshToken');

      service.refreshToken().subscribe({
        next: () => {
          fail('Should return error when no refresh token');
          done();
        },
        error: error => {
          expect(error.message).toBe('No refresh token available');
          done();
        },
      });
    });
  });
});
