import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  RegisterRequest,
  LoginRequest,
  VerifyEmailRequest,
  RefreshTokenRequest,
  ChangePasswordRequest,
  ResendVerificationEmailRequest,
  RegisterResponse,
  LoginResponse,
  VerifyEmailResponse,
  RefreshTokenResponse,
  ResendVerificationEmailResponse,
  AuthTokens,
  ApiResponse,
} from '@core/models';
import { StorageService } from './storage.service';

interface JwtPayload extends Record<string, unknown> {
  exp?: number;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly storage = inject(StorageService);

  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';
  private readonly API_URL = environment.apiUrl;

  // Signal to track authentication state
  isAuthenticated = signal<boolean>(this.hasValidToken());

  // Signal to track if a refresh is currently in progress
  isRefreshing = signal<boolean>(false);

  /**
   * Register a new user account
   * Creates inactive user and sends verification email
   */
  register(data: RegisterRequest): Observable<ApiResponse<RegisterResponse>> {
    return this.http.post<ApiResponse<RegisterResponse>>(`${this.API_URL}/auth/register`, data).pipe(
      catchError(error => {
        console.error('Registration error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Verify email address with token from email
   * Activates account and returns JWT tokens
   */
  verifyEmail(token: string): Observable<ApiResponse<VerifyEmailResponse>> {
    const data: VerifyEmailRequest = { token };
    return this.http.post<ApiResponse<VerifyEmailResponse>>(`${this.API_URL}/auth/verify-email`, data).pipe(
      tap(response => {
        this.saveTokens(response.data);
        this.isAuthenticated.set(true);
      }),
      catchError(error => {
        console.error('Email verification error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Resend verification email for unverified accounts
   * Rate limited to 3 requests per hour
   */
  resendVerificationEmail(email: string): Observable<ApiResponse<ResendVerificationEmailResponse>> {
    const data: ResendVerificationEmailRequest = { email };
    return this.http.post<ApiResponse<ResendVerificationEmailResponse>>(`${this.API_URL}/auth/resend-verification-email`, data).pipe(
      catchError(error => {
        console.error('Resend verification email error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Login with email and password
   * Requires verified email address
   */
  login(data: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    // Set "Remember Me" preference before making the request
    if (data.rememberMe !== undefined) {
      this.storage.setRememberMe(data.rememberMe);
    }

    return this.http.post<ApiResponse<LoginResponse>>(`${this.API_URL}/auth/login`, data).pipe(
      tap(response => {
        this.saveTokens(response.data);
        this.isAuthenticated.set(true);
      }),
      catchError(error => {
        console.error('Login error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Refresh access token using refresh token
   * Returns new access and refresh tokens (token rotation)
   */
  refreshToken(): Observable<ApiResponse<RefreshTokenResponse>> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    // Mark refresh as in progress
    this.isRefreshing.set(true);

    const data: RefreshTokenRequest = { refreshToken };
    return this.http.post<ApiResponse<RefreshTokenResponse>>(`${this.API_URL}/auth/refresh`, data).pipe(
      tap(response => {
        this.saveTokens(response.data);
        this.isRefreshing.set(false);
      }),
      catchError(error => {
        console.error('Token refresh error:', error);
        this.clearTokens();
        this.isAuthenticated.set(false);
        this.isRefreshing.set(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Logout current user
   * Revokes refresh token on server
   */
  logout(): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/auth/logout`, {}).pipe(
      tap(() => {
        this.clearTokens();
        this.isAuthenticated.set(false);
        this.router.navigate(['/auth/login']);
      }),
      catchError(error => {
        // Even if server request fails, clear local tokens
        this.clearTokens();
        this.isAuthenticated.set(false);
        this.router.navigate(['/auth/login']);
        console.error('Logout error:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Change current user's password
   * Revokes all refresh tokens on success
   */
  changePassword(data: ChangePasswordRequest): Observable<void> {
    return this.http.patch<void>(`${this.API_URL}/auth/change-password`, data).pipe(
      tap(() => {
        // Password changed successfully, tokens are revoked
        this.clearTokens();
        this.isAuthenticated.set(false);
        this.router.navigate(['/auth/login']);
      }),
      catchError(error => {
        console.error('Change password error:', error);
        return throwError(() => error);
      })
    );
  }

  // ===== Token Management =====

  /**
   * Save JWT tokens to storage (localStorage or sessionStorage based on "Remember Me")
   */
  saveTokens(tokens: AuthTokens): void {
    this.storage.setItem(this.ACCESS_TOKEN_KEY, tokens.accessToken);
    this.storage.setItem(this.REFRESH_TOKEN_KEY, tokens.refreshToken);
  }

  /**
   * Get access token from storage
   */
  getAccessToken(): string | null {
    return this.storage.getItem(this.ACCESS_TOKEN_KEY);
  }

  /**
   * Get refresh token from storage
   */
  getRefreshToken(): string | null {
    return this.storage.getItem(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Clear all tokens from both storages
   */
  clearTokens(): void {
    this.storage.removeItem(this.ACCESS_TOKEN_KEY);
    this.storage.removeItem(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Check if user has a valid token
   * Note: This only checks if token exists, not if it's expired
   */
  private hasValidToken(): boolean {
    return !!this.getAccessToken();
  }

  /**
   * Decode JWT token payload (without verification)
   * For client-side user info only - server still validates
   */
  decodeToken(token: string): JwtPayload | null {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const parsed = JSON.parse(jsonPayload) as unknown;
      if (!parsed || typeof parsed !== 'object') {
        return null;
      }

      return parsed as JwtPayload;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  /**
   * Check if access token is expired
   */
  isTokenExpired(token: string | null): boolean {
    if (!token) return true;

    const decoded = this.decodeToken(token);
    if (!decoded) return true;

    const { exp } = decoded;
    if (typeof exp !== 'number') {
      return true;
    }

    const expirationTime = exp * 1000; // Convert to milliseconds
    return Date.now() >= expirationTime;
  }
}
