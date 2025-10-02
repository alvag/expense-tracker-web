import { Injectable } from '@angular/core';

/**
 * Storage service that dynamically switches between localStorage and sessionStorage
 * based on the "Remember Me" preference.
 *
 * - localStorage: Persists data even after browser closes (for "Remember Me" = true)
 * - sessionStorage: Data cleared when browser tab/window closes (for "Remember Me" = false)
 */
@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private readonly REMEMBER_ME_KEY = 'rememberMe';
  private rememberMe = false;

  constructor() {
    // Check if user previously enabled "Remember Me"
    // We check localStorage first since sessionStorage would be cleared on browser close
    const savedPreference = localStorage.getItem(this.REMEMBER_ME_KEY);
    this.rememberMe = savedPreference === 'true';
  }

  /**
   * Set the "Remember Me" preference
   * This determines which storage mechanism to use
   */
  setRememberMe(remember: boolean): void {
    this.rememberMe = remember;

    if (remember) {
      // Store preference in localStorage so it persists
      localStorage.setItem(this.REMEMBER_ME_KEY, 'true');
    } else {
      // Remove from localStorage
      localStorage.removeItem(this.REMEMBER_ME_KEY);
    }
  }

  /**
   * Get current "Remember Me" state
   */
  getRememberMe(): boolean {
    return this.rememberMe;
  }

  /**
   * Get the appropriate storage mechanism based on "Remember Me" preference
   */
  private getStorage(): Storage {
    return this.rememberMe ? localStorage : sessionStorage;
  }

  /**
   * Set item in appropriate storage
   */
  setItem(key: string, value: string): void {
    this.getStorage().setItem(key, value);
  }

  /**
   * Get item from appropriate storage
   * Falls back to checking the other storage if not found
   */
  getItem(key: string): string | null {
    const storage = this.getStorage();
    let value = storage.getItem(key);

    // Fallback: Check the other storage in case user preference changed
    if (!value) {
      const alternateStorage = this.rememberMe ? sessionStorage : localStorage;
      value = alternateStorage.getItem(key);
    }

    return value;
  }

  /**
   * Remove item from both storages to ensure cleanup
   */
  removeItem(key: string): void {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }

  /**
   * Clear all items from both storages
   */
  clear(): void {
    localStorage.clear();
    sessionStorage.clear();
  }
}
