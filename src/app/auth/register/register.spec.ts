import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Observable, Observer, of, throwError } from 'rxjs';
import { Register } from './register';
import { AuthService } from '@core/services/auth.service';
import { provideRouter } from '@angular/router';
import { ApiResponse, RegisterResponse } from '@core/models';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['register']);

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideRouter([]),
        { provide: AuthService, useValue: authServiceSpy },
      ],
    }).compileComponents();

    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Form Initialization', () => {
    it('should initialize form with empty values', () => {
      expect(component.registerForm.value).toEqual({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
      });
    });

    it('should have all form controls', () => {
      expect(component.registerForm.get('firstName')).toBeTruthy();
      expect(component.registerForm.get('lastName')).toBeTruthy();
      expect(component.registerForm.get('email')).toBeTruthy();
      expect(component.registerForm.get('password')).toBeTruthy();
    });

    it('should initialize loading state as false', () => {
      expect(component.isLoading()).toBe(false);
    });

    it('should initialize error and success messages as null', () => {
      expect(component.errorMessage()).toBeNull();
      expect(component.successMessage()).toBeNull();
    });
  });

  describe('Form Validation', () => {
    it('should validate firstName as required', () => {
      const firstName = component.registerForm.get('firstName');
      expect(firstName?.valid).toBe(false);
      expect(firstName?.hasError('required')).toBe(true);

      firstName?.setValue('John');
      expect(firstName?.valid).toBe(true);
    });

    it('should validate firstName max length', () => {
      const firstName = component.registerForm.get('firstName');
      const longName = 'a'.repeat(101);

      firstName?.setValue(longName);
      expect(firstName?.hasError('maxlength')).toBe(true);
    });

    it('should validate lastName as required', () => {
      const lastName = component.registerForm.get('lastName');
      expect(lastName?.valid).toBe(false);
      expect(lastName?.hasError('required')).toBe(true);

      lastName?.setValue('Doe');
      expect(lastName?.valid).toBe(true);
    });

    it('should validate lastName max length', () => {
      const lastName = component.registerForm.get('lastName');
      const longName = 'a'.repeat(101);

      lastName?.setValue(longName);
      expect(lastName?.hasError('maxlength')).toBe(true);
    });

    it('should validate email as required', () => {
      const email = component.registerForm.get('email');
      expect(email?.valid).toBe(false);
      expect(email?.hasError('required')).toBe(true);
    });

    it('should validate email format with custom validator', () => {
      const email = component.registerForm.get('email');

      email?.setValue('invalid');
      expect(email?.valid).toBe(false);

      email?.setValue('valid@email.com');
      expect(email?.valid).toBe(true);
    });

    it('should validate password as required', () => {
      const password = component.registerForm.get('password');
      expect(password?.valid).toBe(false);
      expect(password?.hasError('required')).toBe(true);
    });

    it('should validate password minimum length', () => {
      const password = component.registerForm.get('password');

      password?.setValue('short');
      expect(password?.hasError('minlength')).toBe(true);

      // Password needs to meet strength requirements too (uppercase, number, special char)
      password?.setValue('Longenough123!');
      expect(password?.valid).toBe(true);
    });

    it('should validate password strength with custom validator', () => {
      const password = component.registerForm.get('password');

      // Weak password (no uppercase, no number, no special char)
      password?.setValue('weakpassword');
      expect(password?.hasError('passwordStrength')).toBeTruthy();

      // Strong password
      password?.setValue('Strong123!');
      expect(password?.valid).toBe(true);
    });
  });

  describe('onSubmit', () => {
    it('should not submit if form is invalid', () => {
      component.onSubmit();

      expect(authService.register).not.toHaveBeenCalled();
    });

    it('should mark all fields as touched when form is invalid', () => {
      component.onSubmit();

      expect(component.registerForm.get('firstName')?.touched).toBe(true);
      expect(component.registerForm.get('lastName')?.touched).toBe(true);
      expect(component.registerForm.get('email')?.touched).toBe(true);
      expect(component.registerForm.get('password')?.touched).toBe(true);
    });

    it('should call authService.register with form data when valid', () => {
      authService.register.and.returnValue(
        of({
          success: true,
          data: { message: 'Registration successful', email: 'john@example.com' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/register', method: 'POST' },
        })
      );

      component.registerForm.patchValue({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Strong123!',
      });

      component.onSubmit();

      expect(authService.register).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Strong123!',
      });
    });

    it('should set loading state during registration', () => {
      authService.register.and.returnValue(
        of({
          success: true,
          data: { message: 'Registration successful', email: 'john@example.com' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/register', method: 'POST' },
        })
      );

      component.registerForm.patchValue({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Strong123!',
      });

      component.onSubmit();

      expect(component.isLoading()).toBe(false);
    });

    it('should clear error and success messages on submit start', () => {
      // Set up a delayed observable to test the initial state
      let observer: Observer<ApiResponse<RegisterResponse>> | undefined;
      authService.register.and.returnValue(
        new Observable(obs => {
          observer = obs;
        })
      );

      component.errorMessage.set('Previous error');
      component.successMessage.set('Previous success');

      component.registerForm.patchValue({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Strong123!',
      });

      component.onSubmit();

      // Check that messages are cleared immediately after submit
      expect(component.errorMessage()).toBeNull();
      expect(component.successMessage()).toBeNull();
      expect(component.isLoading()).toBe(true);

      // Clean up
      if (observer) {
        observer.complete();
      }
    });

    it('should show success message on successful registration', () => {
      authService.register.and.returnValue(
        of({
          success: true,
          data: { message: 'Registration successful', email: 'john@example.com' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/register', method: 'POST' },
        })
      );

      component.registerForm.patchValue({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Strong123!',
      });

      component.onSubmit();

      expect(component.isLoading()).toBe(false);
      expect(component.successMessage()).toBe('Registro exitoso. Por favor revisa tu correo para verificar tu cuenta.');
      expect(component.errorMessage()).toBeNull();
    });

    it('should reset form after successful registration', () => {
      authService.register.and.returnValue(
        of({
          success: true,
          data: { message: 'Registration successful', email: 'john@example.com' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/register', method: 'POST' },
        })
      );

      component.registerForm.patchValue({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Strong123!',
      });

      component.onSubmit();

      expect(component.registerForm.value).toEqual({
        firstName: null,
        lastName: null,
        email: null,
        password: null,
      });
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      component.registerForm.patchValue({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Strong123!',
      });
    });

    it('should handle 409 conflict error (email already registered)', () => {
      const error = { status: 409, error: {} };
      authService.register.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.isLoading()).toBe(false);
      expect(component.errorMessage()).toBe('Este correo electrónico ya está registrado');
      expect(component.successMessage()).toBeNull();
    });

    it('should handle network error (status 0)', () => {
      const error = { status: 0, error: {} };
      authService.register.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('No se pudo conectar con el servidor. Verifica tu conexión.');
    });

    it('should handle validation errors array from API', () => {
      const error = {
        status: 400,
        error: { message: ['Error 1', 'Error 2', 'Error 3'] },
      };
      authService.register.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('Error 1. Error 2. Error 3');
    });

    it('should handle single error message from API', () => {
      const error = {
        status: 400,
        error: { message: 'Single error message' },
      };
      authService.register.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('Single error message');
    });

    it('should handle generic error when no message is provided', () => {
      const error = { status: 500, error: {} };
      authService.register.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.errorMessage()).toBe('Ocurrió un error al registrar tu cuenta. Intenta nuevamente.');
    });
  });
});
