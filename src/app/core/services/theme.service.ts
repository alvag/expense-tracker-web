import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';

const THEME_STORAGE_KEY = 'pf-theme-preference';

export type Theme = 'light' | 'dark';
export type ThemePreference = 'system' | Theme;

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT, { optional: true });
  private readonly systemTheme = signal<Theme>('light');

  readonly themePreference = signal<ThemePreference>(this.readStoredPreference());
  readonly theme = computed<Theme>(() => {
    const preference = this.themePreference();
    return preference === 'system' ? this.systemTheme() : preference;
  });
  readonly isDarkTheme = computed(() => this.theme() === 'dark');

  constructor() {
    this.initializeSystemThemeListener();
    this.persistPreferenceEffect();
    this.applyThemeEffect();
  }

  setThemePreference(preference: ThemePreference): void {
    this.themePreference.set(preference);
  }

  private initializeSystemThemeListener(): void {
    const view = this.document?.defaultView;
    if (!view?.matchMedia) {
      this.systemTheme.set('light');
      return;
    }

    const mediaQuery = view.matchMedia('(prefers-color-scheme: dark)');
    this.systemTheme.set(mediaQuery.matches ? 'dark' : 'light');

    const listener = (event: MediaQueryListEvent) => {
      this.systemTheme.set(event.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', listener);
    this.destroyRef.onDestroy(() => mediaQuery.removeEventListener('change', listener));
  }

  private persistPreferenceEffect(): void {
    effect(() => {
      this.persistPreference(this.themePreference());
    });
  }

  private applyThemeEffect(): void {
    const root = this.document?.documentElement;

    effect(() => {
      const activeTheme = this.theme();
      if (!root) {
        return;
      }

      root.setAttribute('data-theme', activeTheme);
    });
  }

  private readStoredPreference(): ThemePreference {
    const view = this.document?.defaultView;
    if (!view) {
      return 'system';
    }

    try {
      const stored = view.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light' || stored === 'system') {
        return stored;
      }

      return 'system';
    } catch {
      return 'system';
    }
  }

  private persistPreference(preference: ThemePreference): void {
    const view = this.document?.defaultView;
    if (!view) {
      return;
    }

    try {
      view.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // Local storage is unavailable (e.g. private mode); ignore persistence.
    }
  }
}
