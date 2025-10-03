import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ThemePreference } from '@core/services/theme.service';

@Component({
  selector: 'app-dashboard-header',
  imports: [],
  templateUrl: './dashboard-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'block border-b border-slate-900/10 bg-white/90 px-4 py-3 text-slate-900 shadow-[0_12px_32px_-28px_rgba(15,23,42,0.35)] backdrop-blur-2xl transition-[background-color,border-color,color,box-shadow] duration-300 ease-out sm:px-6 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200 dark:shadow-[0_12px_32px_-28px_rgba(15,23,42,0.75)]',
  },
})
export class DashboardHeader {
  readonly menuToggle = output<void>();
  readonly themePreferenceChange = output<ThemePreference>();
  readonly theme = input.required<'light' | 'dark'>();
  readonly themePreference = input.required<ThemePreference>();

  readonly userMenuOpen = signal(false);
  readonly isDarkTheme = computed(() => this.theme() === 'dark');

  toggleUserMenu(): void {
    this.userMenuOpen.update(isOpen => !isOpen);
  }

  closeUserMenu(): void {
    this.userMenuOpen.set(false);
  }

  selectTheme(preference: ThemePreference): void {
    this.themePreferenceChange.emit(preference);
  }
}
