import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemePreference, ThemeService } from '@core/services/theme.service';
import { DashboardHeader } from './ui/dashboard-header/dashboard-header';
import { DashboardSidebar } from './ui/dashboard-sidebar/dashboard-sidebar';

@Component({
  selector: 'app-dashboard',
  imports: [RouterOutlet, DashboardHeader, DashboardSidebar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly themeService = inject(ThemeService);

  readonly themePreference = this.themeService.themePreference;
  readonly theme = this.themeService.theme;
  readonly isDarkTheme = this.themeService.isDarkTheme;
  readonly mobileSidebarOpen = signal(false);

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen.update(isOpen => !isOpen);
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }

  setThemePreference(preference: ThemePreference): void {
    this.themeService.setThemePreference(preference);
  }
}
