import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let document: Document;
  let localStorageSpy: jasmine.SpyObj<Storage>;
  let matchMediaSpy: jasmine.Spy;

  beforeEach(() => {
    // Mock localStorage
    localStorageSpy = jasmine.createSpyObj('localStorage', ['getItem', 'setItem', 'removeItem']);

    // Mock matchMedia
    const mockMediaQueryList = {
      matches: false,
      addEventListener: jasmine.createSpy('addEventListener'),
      removeEventListener: jasmine.createSpy('removeEventListener'),
    } as unknown as MediaQueryList;

    matchMediaSpy = jasmine.createSpy('matchMedia').and.returnValue(mockMediaQueryList);

    // Mock window with localStorage and matchMedia
    const mockWindow = {
      localStorage: localStorageSpy,
      matchMedia: matchMediaSpy,
    };

    // Create a real HTML element for testing
    const mockRoot = window.document.createElement('html');

    // Mock document with defaultView
    const mockDocument = {
      defaultView: mockWindow,
      documentElement: mockRoot,
    } as unknown as Document;

    TestBed.configureTestingModule({
      providers: [ThemeService, { provide: DOCUMENT, useValue: mockDocument }],
    });

    service = TestBed.inject(ThemeService);
    document = TestBed.inject(DOCUMENT);
  });

  afterEach(() => {
    localStorageSpy.getItem.calls.reset();
    localStorageSpy.setItem.calls.reset();
    matchMediaSpy.calls.reset();
  });

  describe('Initialization', () => {
    it('should create the service', () => {
      expect(service).toBeTruthy();
    });

    it('should read theme preference from localStorage on init', () => {
      localStorageSpy.getItem.and.returnValue('dark');

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy, matchMedia: matchMediaSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      const newService = TestBed.inject(ThemeService);

      expect(newService.themePreference()).toBe('dark');
    });

    it('should default to system preference when localStorage is empty', () => {
      localStorageSpy.getItem.and.returnValue(null);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy, matchMedia: matchMediaSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      const newService = TestBed.inject(ThemeService);

      expect(newService.themePreference()).toBe('system');
    });

    it('should detect system dark mode preference', () => {
      const darkModeMediaQuery = {
        matches: true,
        addEventListener: jasmine.createSpy('addEventListener'),
        removeEventListener: jasmine.createSpy('removeEventListener'),
      } as unknown as MediaQueryList;

      matchMediaSpy.and.returnValue(darkModeMediaQuery);
      localStorageSpy.getItem.and.returnValue(null);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy, matchMedia: matchMediaSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      const newService = TestBed.inject(ThemeService);

      expect(newService.themePreference()).toBe('system');
      expect(newService.theme()).toBe('dark');
    });

    it('should detect system light mode preference', () => {
      const lightModeMediaQuery = {
        matches: false,
        addEventListener: jasmine.createSpy('addEventListener'),
        removeEventListener: jasmine.createSpy('removeEventListener'),
      } as unknown as MediaQueryList;

      matchMediaSpy.and.returnValue(lightModeMediaQuery);
      localStorageSpy.getItem.and.returnValue(null);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy, matchMedia: matchMediaSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      const newService = TestBed.inject(ThemeService);

      expect(newService.themePreference()).toBe('system');
      expect(newService.theme()).toBe('light');
    });
  });

  describe('Theme Preference Management', () => {
    it('should set theme preference to light', () => {
      service.setThemePreference('light');

      expect(service.themePreference()).toBe('light');
      expect(service.theme()).toBe('light');
    });

    it('should set theme preference to dark', () => {
      service.setThemePreference('dark');

      expect(service.themePreference()).toBe('dark');
      expect(service.theme()).toBe('dark');
    });

    it('should set theme preference to system', () => {
      service.setThemePreference('system');

      expect(service.themePreference()).toBe('system');
    });

    it('should persist theme preference to localStorage', () => {
      // Reset calls from initialization
      localStorageSpy.setItem.calls.reset();

      service.setThemePreference('dark');

      // Wait for effect to run
      TestBed.flushEffects();

      expect(localStorageSpy.setItem).toHaveBeenCalledWith('pf-theme-preference', 'dark');
    });
  });

  describe('Theme Computed Properties', () => {
    it('should return light theme when preference is light', () => {
      service.setThemePreference('light');

      expect(service.theme()).toBe('light');
    });

    it('should return dark theme when preference is dark', () => {
      service.setThemePreference('dark');

      expect(service.theme()).toBe('dark');
    });

    it('should return system theme when preference is system', () => {
      service.setThemePreference('system');

      const systemTheme = service.theme();
      expect(['light', 'dark'].includes(systemTheme)).toBe(true);
    });

    it('should compute isDarkTheme correctly for light theme', () => {
      service.setThemePreference('light');

      expect(service.isDarkTheme()).toBe(false);
    });

    it('should compute isDarkTheme correctly for dark theme', () => {
      service.setThemePreference('dark');

      expect(service.isDarkTheme()).toBe(true);
    });
  });

  describe('DOM Integration', () => {
    it('should apply theme to document element', () => {
      service.setThemePreference('dark');

      // Flush effects to apply theme
      TestBed.flushEffects();

      const root = document.documentElement;
      expect(root.getAttribute('data-theme')).toBe('dark');
    });

    it('should update document element when theme changes', () => {
      service.setThemePreference('light');
      TestBed.flushEffects();

      expect(document.documentElement.getAttribute('data-theme')).toBe('light');

      service.setThemePreference('dark');
      TestBed.flushEffects();

      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });
  });

  describe('System Theme Listener', () => {
    it('should listen to system theme changes', () => {
      const mediaQuery = {
        matches: false,
        addEventListener: jasmine.createSpy('addEventListener'),
        removeEventListener: jasmine.createSpy('removeEventListener'),
      } as unknown as MediaQueryList;

      matchMediaSpy.and.returnValue(mediaQuery);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy, matchMedia: matchMediaSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      TestBed.inject(ThemeService);

      expect(mediaQuery.addEventListener).toHaveBeenCalledWith('change', jasmine.any(Function));
    });

    it('should update system theme when media query changes', () => {
      let changeListener: ((event: MediaQueryListEvent) => void) | undefined;

      const mediaQuery = {
        matches: false,
        addEventListener: jasmine
          .createSpy('addEventListener')
          .and.callFake((event: string, listener: (event: MediaQueryListEvent) => void) => {
            if (event === 'change') {
              changeListener = listener;
            }
          }),
        removeEventListener: jasmine.createSpy('removeEventListener'),
      } as unknown as MediaQueryList;

      matchMediaSpy.and.returnValue(mediaQuery);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy, matchMedia: matchMediaSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      const newService = TestBed.inject(ThemeService);
      newService.setThemePreference('system');

      expect(newService.theme()).toBe('light');

      // Simulate dark mode activation
      if (changeListener) {
        changeListener({ matches: true } as MediaQueryListEvent);
      }

      expect(newService.theme()).toBe('dark');
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing matchMedia gracefully', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      const serviceWithoutMatchMedia = TestBed.inject(ThemeService);

      expect(serviceWithoutMatchMedia.theme()).toBe('light');
    });

    it('should handle localStorage errors gracefully', () => {
      localStorageSpy.getItem.and.throwError('Storage error');
      localStorageSpy.setItem.and.throwError('Storage error');

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy, matchMedia: matchMediaSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      const serviceWithStorageError = TestBed.inject(ThemeService);

      // Should default to system
      expect(serviceWithStorageError.themePreference()).toBe('system');

      // Setting preference should not crash
      expect(() => {
        serviceWithStorageError.setThemePreference('dark');
      }).not.toThrow();
    });

    it('should reject invalid theme preferences from localStorage', () => {
      localStorageSpy.getItem.and.returnValue('invalid-theme');

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy, matchMedia: matchMediaSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      const serviceWithInvalidTheme = TestBed.inject(ThemeService);

      // Should default to system when stored value is invalid
      expect(serviceWithInvalidTheme.themePreference()).toBe('system');
    });
  });

  describe('Cleanup', () => {
    it('should remove event listener on service destruction', () => {
      const mediaQuery = {
        matches: false,
        addEventListener: jasmine.createSpy('addEventListener'),
        removeEventListener: jasmine.createSpy('removeEventListener'),
      } as unknown as MediaQueryList;

      matchMediaSpy.and.returnValue(mediaQuery);

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          {
            provide: DOCUMENT,
            useValue: {
              defaultView: { localStorage: localStorageSpy, matchMedia: matchMediaSpy },
              documentElement: window.document.createElement('html'),
            } as unknown as Document,
          },
        ],
      });

      TestBed.inject(ThemeService);

      // Trigger service destruction
      TestBed.resetTestingModule();

      expect(mediaQuery.removeEventListener).toHaveBeenCalled();
    });
  });
});
