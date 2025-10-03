import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IconMoneyCircle, IconCheck, IconChartBar, IconLock } from '@shared/icons';
import { ThemeService } from '@core/services/theme.service';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, IconMoneyCircle, IconCheck, IconChartBar, IconLock],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {
  private readonly themeService = inject(ThemeService);

  readonly theme = this.themeService.theme;
  readonly isDarkTheme = this.themeService.isDarkTheme;

  toggleTheme(): void {
    const currentTheme = this.theme();
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    this.themeService.setThemePreference(newTheme);
  }
}
