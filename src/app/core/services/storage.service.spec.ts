import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;
  let localStorageSpy: jasmine.SpyObj<Storage>;
  let sessionStorageSpy: jasmine.SpyObj<Storage>;

  beforeEach(() => {
    // Create spies for localStorage and sessionStorage
    localStorageSpy = jasmine.createSpyObj('localStorage', ['getItem', 'setItem', 'removeItem', 'clear']);
    sessionStorageSpy = jasmine.createSpyObj('sessionStorage', ['getItem', 'setItem', 'removeItem', 'clear']);

    // Replace global storage objects with spies
    Object.defineProperty(window, 'localStorage', {
      value: localStorageSpy,
      writable: true,
    });
    Object.defineProperty(window, 'sessionStorage', {
      value: sessionStorageSpy,
      writable: true,
    });

    TestBed.configureTestingModule({
      providers: [provideZoneChangeDetection({ eventCoalescing: true })],
    });
    service = TestBed.inject(StorageService);
  });

  afterEach(() => {
    localStorageSpy.clear.calls.reset();
    sessionStorageSpy.clear.calls.reset();
  });

  describe('initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with rememberMe as false when no preference is saved', () => {
      localStorageSpy.getItem.and.returnValue(null);
      const newService = new StorageService();
      expect(newService.getRememberMe()).toBe(false);
    });

    it('should initialize with rememberMe as true when preference is saved', () => {
      localStorageSpy.getItem.and.returnValue('true');
      const newService = new StorageService();
      expect(newService.getRememberMe()).toBe(true);
    });
  });

  describe('setRememberMe', () => {
    it('should set rememberMe to true and store in localStorage', () => {
      service.setRememberMe(true);

      expect(service.getRememberMe()).toBe(true);
      expect(localStorageSpy.setItem).toHaveBeenCalledWith('rememberMe', 'true');
    });

    it('should set rememberMe to false and remove from localStorage', () => {
      service.setRememberMe(false);

      expect(service.getRememberMe()).toBe(false);
      expect(localStorageSpy.removeItem).toHaveBeenCalledWith('rememberMe');
    });
  });

  describe('setItem', () => {
    it('should store in sessionStorage when rememberMe is false', () => {
      service.setRememberMe(false);
      service.setItem('testKey', 'testValue');

      expect(sessionStorageSpy.setItem).toHaveBeenCalledWith('testKey', 'testValue');
      expect(localStorageSpy.setItem).not.toHaveBeenCalledWith('testKey', 'testValue');
    });

    it('should store in localStorage when rememberMe is true', () => {
      service.setRememberMe(true);
      localStorageSpy.setItem.calls.reset(); // Reset after setRememberMe call

      service.setItem('testKey', 'testValue');

      expect(localStorageSpy.setItem).toHaveBeenCalledWith('testKey', 'testValue');
      expect(sessionStorageSpy.setItem).not.toHaveBeenCalled();
    });
  });

  describe('getItem', () => {
    it('should retrieve from sessionStorage when rememberMe is false', () => {
      service.setRememberMe(false);
      sessionStorageSpy.getItem.and.returnValue('sessionValue');

      const value = service.getItem('testKey');

      expect(value).toBe('sessionValue');
      expect(sessionStorageSpy.getItem).toHaveBeenCalledWith('testKey');
    });

    it('should retrieve from localStorage when rememberMe is true', () => {
      service.setRememberMe(true);
      localStorageSpy.getItem.and.returnValue('localValue');

      const value = service.getItem('testKey');

      expect(value).toBe('localValue');
      expect(localStorageSpy.getItem).toHaveBeenCalledWith('testKey');
    });

    it('should fallback to alternate storage if value not found in primary storage', () => {
      service.setRememberMe(true);
      localStorageSpy.getItem.and.returnValue(null);
      sessionStorageSpy.getItem.and.returnValue('fallbackValue');

      const value = service.getItem('testKey');

      expect(value).toBe('fallbackValue');
      expect(localStorageSpy.getItem).toHaveBeenCalledWith('testKey');
      expect(sessionStorageSpy.getItem).toHaveBeenCalledWith('testKey');
    });

    it('should return null when key does not exist in any storage', () => {
      service.setRememberMe(true);
      localStorageSpy.getItem.and.returnValue(null);
      sessionStorageSpy.getItem.and.returnValue(null);

      const value = service.getItem('nonExistentKey');

      expect(value).toBeNull();
    });
  });

  describe('removeItem', () => {
    it('should remove item from both localStorage and sessionStorage', () => {
      service.removeItem('testKey');

      expect(localStorageSpy.removeItem).toHaveBeenCalledWith('testKey');
      expect(sessionStorageSpy.removeItem).toHaveBeenCalledWith('testKey');
    });
  });

  describe('clear', () => {
    it('should clear both localStorage and sessionStorage', () => {
      service.clear();

      expect(localStorageSpy.clear).toHaveBeenCalled();
      expect(sessionStorageSpy.clear).toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('should handle localStorage disabled error when setting item', () => {
      service.setRememberMe(true);
      localStorageSpy.setItem.and.throwError('QuotaExceededError');

      expect(() => service.setItem('testKey', 'testValue')).toThrowError('QuotaExceededError');
    });

    it('should handle localStorage getItem error gracefully', () => {
      service.setRememberMe(true);
      localStorageSpy.getItem.and.throwError('SecurityError');

      expect(() => service.getItem('testKey')).toThrowError('SecurityError');
    });
  });

  describe('JSON serialization/deserialization', () => {
    it('should serialize and deserialize JSON correctly', () => {
      service.setRememberMe(true);
      localStorageSpy.getItem.and.returnValue(null);

      const testObject = { name: 'John', age: 30 };
      const serialized = JSON.stringify(testObject);

      service.setItem('user', serialized);
      localStorageSpy.getItem.and.returnValue(serialized);

      const retrieved = service.getItem('user');
      const deserialized = JSON.parse(retrieved!);

      expect(deserialized).toEqual(testObject);
    });

    it('should handle complex nested objects', () => {
      service.setRememberMe(true);

      const complexObject = {
        user: {
          id: '123',
          preferences: {
            theme: 'dark',
            notifications: {
              email: true,
              push: false,
            },
          },
        },
      };
      const serialized = JSON.stringify(complexObject);

      service.setItem('appState', serialized);
      localStorageSpy.getItem.and.returnValue(serialized);

      const retrieved = service.getItem('appState');
      const deserialized = JSON.parse(retrieved!);

      expect(deserialized).toEqual(complexObject);
    });
  });
});
