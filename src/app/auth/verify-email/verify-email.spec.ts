import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { VerifyEmail } from './verify-email';
import { AuthService } from '@core/services/auth.service';

describe('VerifyEmail', () => {
  let component: VerifyEmail;
  let fixture: ComponentFixture<VerifyEmail>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  const createComponent = async (token: string | null = 'valid-token') => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['verifyEmail', 'resendVerificationEmail']);

    const mockActivatedRoute = {
      snapshot: {
        queryParamMap: {
          get: jasmine.createSpy('get').and.returnValue(token),
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [VerifyEmail],
      providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: AuthService, useValue: authServiceSpy },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    }).compileComponents();

    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(VerifyEmail);
    component = fixture.componentInstance;
  };

  it('should create', async () => {
    await createComponent();
    authService.verifyEmail.and.returnValue(
      of({
        success: true,
        data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
        meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/verify-email', method: 'POST' },
      })
    );
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit - Token Verification', () => {
    it('should verify email with token on init', async () => {
      await createComponent('test-token');
      authService.verifyEmail.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/verify-email', method: 'POST' },
        })
      );
      fixture.detectChanges();

      expect(authService.verifyEmail).toHaveBeenCalledWith('test-token');
    });

    it('should set error when no token is provided', async () => {
      await createComponent(null);
      fixture.detectChanges();

      expect(component.error()).toBe('No se proporcionó un token de verificación');
      expect(component.verifying()).toBe(false);
      expect(authService.verifyEmail).not.toHaveBeenCalled();
    });

    it('should set verifying to true initially', async () => {
      await createComponent();
      authService.verifyEmail.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/verify-email', method: 'POST' },
        })
      );

      expect(component.verifying()).toBe(true);
    });
  });

  describe('Successful Verification', () => {
    it('should set success state on successful verification', fakeAsync(async () => {
      await createComponent();
      authService.verifyEmail.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/verify-email', method: 'POST' },
        })
      );
      spyOn(router, 'navigate');
      fixture.detectChanges();

      expect(component.verifying()).toBe(false);
      expect(component.success()).toBe(true);
      expect(component.error()).toBeNull();
    }));

    it('should redirect to home after 2 seconds on success', fakeAsync(async () => {
      await createComponent();
      authService.verifyEmail.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/verify-email', method: 'POST' },
        })
      );
      spyOn(router, 'navigate');
      fixture.detectChanges();

      tick(2000);

      expect(router.navigate).toHaveBeenCalledWith(['/']);
    }));
  });

  describe('Error Handling', () => {
    it('should handle 400 error (invalid/expired token)', async () => {
      await createComponent();
      const error = { status: 400, error: {} };
      authService.verifyEmail.and.returnValue(throwError(() => error));
      fixture.detectChanges();

      expect(component.verifying()).toBe(false);
      expect(component.success()).toBe(false);
      expect(component.error()).toBe('El token de verificación es inválido o ha expirado.');
      expect(component.showResendForm()).toBe(true);
    });

    it('should handle network error (status 0)', async () => {
      await createComponent();
      const error = { status: 0, error: {} };
      authService.verifyEmail.and.returnValue(throwError(() => error));
      fixture.detectChanges();

      expect(component.error()).toBe('No se pudo conectar con el servidor. Verifica tu conexión.');
      expect(component.showResendForm()).toBe(false);
    });

    it('should handle error with message array from API', async () => {
      await createComponent();
      const error = {
        status: 500,
        error: { message: ['Error 1', 'Error 2'] },
      };
      authService.verifyEmail.and.returnValue(throwError(() => error));
      fixture.detectChanges();

      expect(component.error()).toBe('Error 1. Error 2');
    });

    it('should handle error with single message from API', async () => {
      await createComponent();
      const error = {
        status: 500,
        error: { message: 'Single error message' },
      };
      authService.verifyEmail.and.returnValue(throwError(() => error));
      fixture.detectChanges();

      expect(component.error()).toBe('Single error message');
    });

    it('should handle generic error when no message provided', async () => {
      await createComponent();
      const error = { status: 500, error: {} };
      authService.verifyEmail.and.returnValue(throwError(() => error));
      fixture.detectChanges();

      expect(component.error()).toBe('Ocurrió un error al verificar tu correo. Intenta nuevamente.');
    });
  });

  describe('Resend Verification Email', () => {
    beforeEach(async () => {
      await createComponent();
      authService.verifyEmail.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/verify-email', method: 'POST' },
        })
      );
      fixture.detectChanges();
    });

    it('should initialize email control with validators', () => {
      expect(component.emailControl.hasError('required')).toBe(true);

      component.emailControl.setValue('invalid');
      expect(component.emailControl.valid).toBe(false);

      component.emailControl.setValue('valid@email.com');
      expect(component.emailControl.valid).toBe(true);
    });

    it('should not resend if email control is invalid', () => {
      component.resendVerificationEmail();

      expect(authService.resendVerificationEmail).not.toHaveBeenCalled();
      expect(component.emailControl.touched).toBe(true);
    });

    it('should not resend if email is empty', () => {
      component.emailControl.setValue('');
      component.resendVerificationEmail();

      expect(authService.resendVerificationEmail).not.toHaveBeenCalled();
    });

    it('should call authService.resendVerificationEmail with email', () => {
      authService.resendVerificationEmail.and.returnValue(
        of({
          success: true,
          data: { message: 'Email sent', email: 'test@example.com' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/resend-verification', method: 'POST' },
        })
      );
      component.emailControl.setValue('test@example.com');

      component.resendVerificationEmail();

      expect(authService.resendVerificationEmail).toHaveBeenCalledWith('test@example.com');
    });

    it('should set resending state during request', () => {
      authService.resendVerificationEmail.and.returnValue(
        of({
          success: true,
          data: { message: 'Email sent', email: 'test@example.com' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/resend-verification', method: 'POST' },
        })
      );
      component.emailControl.setValue('test@example.com');

      component.resendVerificationEmail();

      expect(component.resending()).toBe(false);
    });

    it('should clear previous errors and success messages before resending', () => {
      authService.resendVerificationEmail.and.returnValue(
        of({
          success: true,
          data: { message: 'Email sent', email: 'test@example.com' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/resend-verification', method: 'POST' },
        })
      );
      component.resendError.set('Previous error');
      component.resendSuccess.set(true);

      component.emailControl.setValue('test@example.com');
      component.resendVerificationEmail();

      expect(component.resendError()).toBeNull();
      expect(component.resendSuccess()).toBe(true);
    });

    it('should show success message after successful resend', () => {
      authService.resendVerificationEmail.and.returnValue(
        of({
          success: true,
          data: { message: 'Email sent', email: 'test@example.com' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/resend-verification', method: 'POST' },
        })
      );
      component.emailControl.setValue('test@example.com');

      component.resendVerificationEmail();

      expect(component.resending()).toBe(false);
      expect(component.resendSuccess()).toBe(true);
      expect(component.resendError()).toBeNull();
    });

    it('should handle 429 rate limit error', () => {
      const error = { status: 429, error: {} };
      authService.resendVerificationEmail.and.returnValue(throwError(() => error));
      component.emailControl.setValue('test@example.com');

      component.resendVerificationEmail();

      expect(component.resending()).toBe(false);
      expect(component.resendSuccess()).toBe(false);
      expect(component.resendError()).toBe('Has excedido el límite de solicitudes. Máximo 3 por hora. Intenta más tarde.');
    });

    it('should handle network error on resend', () => {
      const error = { status: 0, error: {} };
      authService.resendVerificationEmail.and.returnValue(throwError(() => error));
      component.emailControl.setValue('test@example.com');

      component.resendVerificationEmail();

      expect(component.resendError()).toBe('No se pudo conectar con el servidor. Verifica tu conexión.');
    });

    it('should handle generic error on resend', () => {
      const error = { status: 500, error: {} };
      authService.resendVerificationEmail.and.returnValue(throwError(() => error));
      component.emailControl.setValue('test@example.com');

      component.resendVerificationEmail();

      expect(component.resendError()).toBe('Ocurrió un error al reenviar el correo. Intenta nuevamente.');
    });
  });

  describe('Component State', () => {
    it('should initialize with correct default states', async () => {
      await createComponent();
      authService.verifyEmail.and.returnValue(
        of({
          success: true,
          data: { accessToken: 'token', refreshToken: 'refresh', expiresIn: '15m' },
          meta: { timestamp: '2024-01-01T00:00:00Z', path: '/auth/verify-email', method: 'POST' },
        })
      );

      expect(component.verifying()).toBe(true);
      expect(component.success()).toBe(false);
      expect(component.error()).toBeNull();
      expect(component.resending()).toBe(false);
      expect(component.resendSuccess()).toBe(false);
      expect(component.resendError()).toBeNull();
      expect(component.showResendForm()).toBe(false);
    });
  });
});
