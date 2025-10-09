import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal, WritableSignal } from '@angular/core';
import { AuthLayout } from './auth-layout';
import { ThemeService, Theme } from '@core/services/theme.service';

describe('AuthLayout', () => {
  let component: AuthLayout;
  let fixture: ComponentFixture<AuthLayout>;
  let themeService: jasmine.SpyObj<ThemeService>;
  let themeSignal: WritableSignal<Theme>;
  let isDarkThemeSignal: WritableSignal<boolean>;

  beforeEach(async () => {
    themeSignal = signal<Theme>('light');
    isDarkThemeSignal = signal<boolean>(false);

    const themeServiceSpy = jasmine.createSpyObj('ThemeService', ['setThemePreference'], {
      theme: themeSignal,
      isDarkTheme: isDarkThemeSignal,
    });

    await TestBed.configureTestingModule({
      imports: [AuthLayout],
      providers: [provideRouter([]), { provide: ThemeService, useValue: themeServiceSpy }],
    }).compileComponents();

    themeService = TestBed.inject(ThemeService) as jasmine.SpyObj<ThemeService>;
    fixture = TestBed.createComponent(AuthLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Theme Integration', () => {
    it('should expose theme from ThemeService', () => {
      expect(component.theme).toBe(themeService.theme);
    });

    it('should expose isDarkTheme from ThemeService', () => {
      expect(component.isDarkTheme).toBe(themeService.isDarkTheme);
    });

    it('should reflect current theme value', () => {
      expect(component.theme()).toBe('light');
    });

    it('should reflect current dark theme state', () => {
      expect(component.isDarkTheme()).toBe(false);
    });
  });

  describe('toggleTheme', () => {
    it('should toggle from light to dark theme', () => {
      themeSignal.set('light');

      component.toggleTheme();

      expect(themeService.setThemePreference).toHaveBeenCalledWith('dark');
    });

    it('should toggle from dark to light theme', () => {
      themeSignal.set('dark');

      component.toggleTheme();

      expect(themeService.setThemePreference).toHaveBeenCalledWith('light');
    });

    it('should call setThemePreference on ThemeService', () => {
      component.toggleTheme();

      expect(themeService.setThemePreference).toHaveBeenCalled();
    });

    it('should handle multiple theme toggles', () => {
      themeSignal.set('light');
      component.toggleTheme();
      expect(themeService.setThemePreference).toHaveBeenCalledWith('dark');

      themeSignal.set('dark');
      component.toggleTheme();
      expect(themeService.setThemePreference).toHaveBeenCalledWith('light');

      expect(themeService.setThemePreference).toHaveBeenCalledTimes(2);
    });
  });

  describe('Component Structure', () => {
    it('should have router outlet for child routes', () => {
      const compiled = fixture.nativeElement;
      const routerOutlet = compiled.querySelector('router-outlet');
      expect(routerOutlet).toBeTruthy();
    });
  });
});
