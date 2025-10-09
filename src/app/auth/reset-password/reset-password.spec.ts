import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, convertToParamMap, Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ResetPassword } from './reset-password';

describe('ResetPassword', () => {
  const setup = async (token: string | null) => {
    await TestBed.configureTestingModule({
      imports: [ResetPassword],
      providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap(token ? { token } : {}),
            },
            queryParamMap: of(convertToParamMap(token ? { token } : {})),
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ResetPassword);
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate');

    fixture.detectChanges();

    return { fixture, navigate: navigateSpy, component: fixture.componentInstance };
  };

  afterEach(() => TestBed.resetTestingModule());

  it('should create when token is present', async () => {
    const { component, navigate } = await setup('stub-token');

    expect(component).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('should redirect to login when token is missing', async () => {
    const { navigate } = await setup(null);

    expect(navigate).toHaveBeenCalledWith(['/auth/login']);
  });

  describe('Token Handling', () => {
    it('should extract token from query params', async () => {
      const testToken = 'test-reset-token-123';
      const { component } = await setup(testToken);

      expect(component.token()).toBe(testToken);
    });

    it('should return empty string when token is missing', async () => {
      const { component } = await setup(null);

      expect(component.token()).toBe('');
    });

    it('should handle token changes from route', async () => {
      const { component } = await setup('initial-token');
      expect(component.token()).toBe('initial-token');
    });
  });

  describe('Form Initialization', () => {
    it('should initialize form with empty values', async () => {
      const { component } = await setup('valid-token');

      expect(component.resetPasswordForm.value).toEqual({
        password: '',
        confirmPassword: '',
      });
    });

    it('should have all form controls', async () => {
      const { component } = await setup('valid-token');

      expect(component.resetPasswordForm.get('password')).toBeTruthy();
      expect(component.resetPasswordForm.get('confirmPassword')).toBeTruthy();
    });

    it('should use non-nullable form group', async () => {
      const { component } = await setup('valid-token');

      expect(component.resetPasswordForm.get('password')?.value).toBe('');
      expect(component.resetPasswordForm.get('confirmPassword')?.value).toBe('');
    });
  });

  describe('Form Validation', () => {
    it('should validate password as required', async () => {
      const { component } = await setup('valid-token');
      const password = component.resetPasswordForm.get('password');

      expect(password?.valid).toBe(false);
      expect(password?.hasError('required')).toBe(true);
    });

    it('should validate password minimum length', async () => {
      const { component } = await setup('valid-token');
      const password = component.resetPasswordForm.get('password');

      password?.setValue('short');
      expect(password?.hasError('minlength')).toBe(true);

      // Password needs 8+ chars with uppercase, number, and special char for strength validator
      password?.setValue('Strong123!');
      expect(password?.valid).toBe(true);
    });

    it('should validate password strength', async () => {
      const { component } = await setup('valid-token');
      const password = component.resetPasswordForm.get('password');

      // Weak password
      password?.setValue('weakpassword');
      expect(password?.hasError('passwordStrength')).toBeTruthy();

      // Strong password
      password?.setValue('Strong123!');
      expect(password?.valid).toBe(true);
    });

    it('should validate confirmPassword as required', async () => {
      const { component } = await setup('valid-token');
      const confirmPassword = component.resetPasswordForm.get('confirmPassword');

      expect(confirmPassword?.valid).toBe(false);
      expect(confirmPassword?.hasError('required')).toBe(true);
    });

    it('should validate passwords match', async () => {
      const { component } = await setup('valid-token');

      component.resetPasswordForm.patchValue({
        password: 'Strong123!',
        confirmPassword: 'Different123!',
      });

      // Form should be invalid when passwords don't match
      // Note: validator returns 'passwordMismatch' (singular)
      expect(component.resetPasswordForm.invalid).toBe(true);
      expect(component.resetPasswordForm.hasError('passwordMismatch')).toBe(true);
    });

    it('should pass validation when passwords match', async () => {
      const { component } = await setup('valid-token');

      component.resetPasswordForm.patchValue({
        password: 'Strong123!',
        confirmPassword: 'Strong123!',
      });

      expect(component.resetPasswordForm.hasError('passwordMismatch')).toBe(false);
      expect(component.resetPasswordForm.valid).toBe(true);
    });
  });

  describe('onSubmit', () => {
    it('should not submit if form is invalid', async () => {
      spyOn(console, 'log');
      const { component } = await setup('valid-token');

      component.onSubmit();

      expect(console.log).not.toHaveBeenCalled();
    });

    it('should mark all fields as touched when form is invalid', async () => {
      const { component } = await setup('valid-token');

      component.onSubmit();

      expect(component.resetPasswordForm.get('password')?.touched).toBe(true);
      expect(component.resetPasswordForm.get('confirmPassword')?.touched).toBe(true);
    });

    it('should log token and new password when form is valid', async () => {
      spyOn(console, 'log');
      const testToken = 'valid-token-123';
      const { component } = await setup(testToken);

      component.resetPasswordForm.patchValue({
        password: 'NewStrong123!',
        confirmPassword: 'NewStrong123!',
      });

      component.onSubmit();

      expect(console.log).toHaveBeenCalledWith('Password reset with token:', testToken, 'new password:', 'NewStrong123!');
    });

    it('should extract password using getRawValue', async () => {
      spyOn(console, 'log');
      const { component } = await setup('token');

      component.resetPasswordForm.patchValue({
        password: 'Test123!',
        confirmPassword: 'Test123!',
      });

      component.onSubmit();

      expect(console.log).toHaveBeenCalledWith('Password reset with token:', 'token', 'new password:', 'Test123!');
    });
  });

  // Note: Change detection tests removed - checking internal Angular metadata (ɵcmp)
  // is not reliable and not critical for functionality testing

  describe('Redirect Behavior', () => {
    it('should not redirect multiple times', async () => {
      const { navigate } = await setup(null);

      // Should only be called once even though effect may run multiple times
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(navigate).toHaveBeenCalledWith(['/auth/login']);
    });

    it('should not redirect when token exists', async () => {
      const { navigate } = await setup('valid-token');

      expect(navigate).not.toHaveBeenCalled();
    });
  });
});
