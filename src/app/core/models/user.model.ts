/**
 * User Model
 *
 * Defines the User entity and related interfaces for user profile data.
 * Aligns with backend User entity schema.
 *
 * @see specs/001-create-store-module/data-model.md
 */

/**
 * User Preferences Interface
 *
 * Manages UI/UX preferences and notification settings.
 * Stored as JSONB in backend database.
 */
export interface UserPreferences {
  // Display
  theme: 'light' | 'dark' | 'auto';
  language: string; // ISO 639-1 code (e.g., 'en', 'es')

  // Formatting
  currency: string; // ISO 4217 code (e.g., 'USD', 'EUR')
  dateFormat: string; // e.g., 'MM/DD/YYYY', 'DD/MM/YYYY'
  numberFormat: string; // Locale identifier (e.g., 'en-US', 'es-ES')

  // Notifications
  notifications: {
    email: boolean;
    push: boolean;
    budgetAlerts: boolean;
    transactionReminders: boolean;
    weeklyReports: boolean;
    monthlyReports: boolean;
  };

  // Privacy
  privacy: {
    profileVisibility: 'public' | 'private';
    shareAnalytics: boolean;
  };
}

/**
 * User Settings Interface
 *
 * Manages security and account settings.
 * Stored as JSONB in backend database.
 */
export interface UserSettings {
  // Security
  twoFactorEnabled: boolean;
  sessionTimeout: number; // Seconds
  autoLogout: boolean;

  // Backup
  backupFrequency: 'daily' | 'weekly' | 'monthly' | 'never';
  dataRetention: number; // Days
}

/**
 * User Interface
 *
 * Complete user profile entity matching backend schema.
 * Used throughout the application for authenticated user data.
 */
export interface User {
  // Identity
  id: string; // UUID v4
  email: string;
  firstName: string;
  lastName: string;

  // Profile
  role: 'admin' | 'user';
  avatar?: string;
  isActive: boolean;
  isEmailVerified: boolean;

  // Localization
  locale: string; // Default: 'en'
  timezone: string; // IANA timezone (e.g., 'America/New_York')

  // Preferences (JSONB)
  preferences: UserPreferences;

  // Settings (JSONB)
  settings: UserSettings;

  // Timestamps
  createdAt: string; // ISO 8601 string
  updatedAt: string;
  lastLoginAt?: string;
}
