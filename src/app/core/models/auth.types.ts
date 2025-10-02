// API Request Types
export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ResendVerificationEmailRequest {
  email: string;
}

// API Response Types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string; // e.g., "15m"
}

export interface RegisterResponse {
  message: string;
  email: string;
}

export type VerifyEmailResponse = AuthTokens;

export type LoginResponse = AuthTokens;

export type RefreshTokenResponse = AuthTokens;

export interface ResendVerificationEmailResponse {
  message: string;
}

// Generic API Response Wrapper
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta: {
    timestamp: string;
    path: string;
    method: string;
  };
}

// API Error Response
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp?: string;
  path?: string;
}

// User Info (from JWT payload)
export interface UserPayload {
  sub: string; // User ID
  email: string;
  role: 'user' | 'admin';
  iat: number; // Issued at
  exp: number; // Expires at
}
