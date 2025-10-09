import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Login } from './login';
import { AuthService } from '@core/services/auth.service';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(async () => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['login']);

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: AuthService, useValue: authServiceSpy },
      ],
    }).compileComponents();

    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Form Initialization', () => {
    it('should initialize form with empty values and rememberMe as false', () => {
      expect(component.loginForm.value).toEqual({
        email: '',
        password: '',
        rememberMe: false,
      });
    });

    it('should have all form controls', () => {
      expect(component.loginForm.get('email')).toBeTruthy();
      expect(component.loginForm.get('password')).toBeTruthy();
      expect(component.loginForm.get('rememberMe')).toBeTruthy();
    });

    it('should initialize loading state as false', () => {
      expect(component.isLoading()).toBe(false);
    });

    it('should initialize error message as null', () => {
      expect(component.errorMessage()).toBeNull();
    });
  });

  describe('Form Validation', () => {
    it('should validate email as required', () => {
      const email = component.loginForm.get('email');
      expect(email?.valid).toBe(false);
      expect(email?.hasError('required')).toBe(true);

      email?.setValue('test@example.com');
      expect(email?.valid).toBe(true);
    });

    it('should validate email format', () => {
      const email = component.loginForm.get('email');

      email?.setValue('invalid-email');
      expect(email?.hasError('email')).toBe(true);

      email?.setValue('valid@email.com');
      expect(email?.valid).toBe(true);
    });

    it('should validate password as required', () => {
      const password = component.loginForm.get('password');
      expect(password?.valid).toBe(false);
      expect(password?.hasError('required')).toBe(true);

      password?.setValue('password123');
      expect(password?.valid).toBe(true);
    });

    it('should validate password minimum length', () => {
      const password = component.loginForm.get('password');

      password?.setValue('short');
      expect(password?.hasError('minlength')).toBe(true);

      password?.setValue('longenough');
      expect(password?.valid).toBe(true);
    });
  });

  describe('onSubmit', () => {
    it('should not submit if form is invalid', () => {
      component.onSubmit();

      expect(authService.login).not.toHaveBeenCalled();
    });

    it('should mark all fields as touched when form is invalid', () => {
      component.onSubmit();

      expect(component.loginForm.get('email')?.touched).toBe(true);
      expect(component.loginForm.get('password')?.touched).toBe(true);
    });

    it('should call authService.login with form data when valid', () => {
      authService.login.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/login', method: 'POST' },
        })
      );
      spyOn(router, 'navigate');

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
        rememberMe: true,
      });

      component.onSubmit();

      expect(authService.login).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        rememberMe: true,
      });
    });

    it('should set loading state during login', () => {
      authService.login.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/login', method: 'POST' },
        })
      );
      spyOn(router, 'navigate');

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });

      component.onSubmit();

      expect(component.isLoading()).toBe(false);
    });

    it('should clear error message on submit', () => {
      authService.login.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/login', method: 'POST' },
        })
      );
      spyOn(router, 'navigate');
      component.errorMessage.set('Previous error');

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });

      component.onSubmit();

      expect(component.errorMessage()).toBeNull();
    });

    it('should redirect to home on successful login', () => {
      authService.login.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/login', method: 'POST' },
        })
      );
      spyOn(router, 'navigate');

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });

      component.onSubmit();

      expect(router.navigate).toHaveBeenCalledWith(['/']);
      expect(component.isLoading()).toBe(false);
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });
    });

    it('should handle account locked error', () => {
      const error = {
        status: 403,
        error: { message: 'Account is locked until 2024-12-31' },
      };
      authService.login.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.isLoading()).toBe(false);
      expect(component.errorMessage()).toBe('Account is locked until 2024-12-31');
    });

    it('should handle account not active error', () => {
      const error = {
        status: 403,
        error: { message: 'User is not active' },
      };
      authService.login.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('Tu cuenta no ha sido verificada. Por favor revisa tu correo electrónico.');
    });

    it('should handle 401 unauthorized error', () => {
      const error = { status: 401, error: {} };
      authService.login.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('Credenciales inválidas. Verifica tu correo y contraseña.');
    });

    it('should handle network error (status 0)', () => {
      const error = { status: 0, error: {} };
      authService.login.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('No se pudo conectar con el servidor. Verifica tu conexión.');
    });

    it('should handle validation errors array from API', () => {
      const error = {
        status: 400,
        error: { message: ['Error 1', 'Error 2', 'Error 3'] },
      };
      authService.login.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('Error 1. Error 2. Error 3');
    });

    it('should handle single error message from API', () => {
      const error = {
        status: 400,
        error: { message: 'Invalid credentials' },
      };
      authService.login.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('Invalid credentials');
    });

    it('should handle generic error when no message is provided', () => {
      const error = { status: 500, error: {} };
      authService.login.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('Ocurrió un error al iniciar sesión. Intenta nuevamente.');
    });
  });
});
