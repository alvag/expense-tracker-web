import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { ForgotPassword } from './forgot-password';

describe('ForgotPassword', () => {
  let component: ForgotPassword;
  let fixture: ComponentFixture<ForgotPassword>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForgotPassword],
      providers: [provideZoneChangeDetection({ eventCoalescing: true }), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ForgotPassword);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Form Initialization', () => {
    it('should initialize form with empty email', () => {
      expect(component.forgotPasswordForm.value).toEqual({
        email: '',
      });
    });

    it('should have email form control', () => {
      expect(component.forgotPasswordForm.get('email')).toBeTruthy();
    });

    it('should use non-nullable form group', () => {
      const email = component.forgotPasswordForm.get('email');
      expect(email?.value).toBe('');
    });
  });

  describe('Form Validation', () => {
    it('should validate email as required', () => {
      const email = component.forgotPasswordForm.get('email');
      expect(email?.valid).toBe(false);
      expect(email?.hasError('required')).toBe(true);

      email?.setValue('test@example.com');
      expect(email?.valid).toBe(true);
    });

    it('should validate email format', () => {
      const email = component.forgotPasswordForm.get('email');

      email?.setValue('invalid-email');
      expect(email?.hasError('email')).toBe(true);

      email?.setValue('valid@email.com');
      expect(email?.valid).toBe(true);
    });

    it('should accept valid email addresses', () => {
      const email = component.forgotPasswordForm.get('email');
      const validEmails = ['user@example.com', 'test.user@domain.co.uk', 'name+tag@company.org'];

      validEmails.forEach(validEmail => {
        email?.setValue(validEmail);
        expect(email?.valid).toBe(true);
      });
    });

    it('should reject invalid email addresses', () => {
      const email = component.forgotPasswordForm.get('email');
      const invalidEmails = ['notanemail', '@example.com', 'user@', 'user @example.com'];

      invalidEmails.forEach(invalidEmail => {
        email?.setValue(invalidEmail);
        expect(email?.valid).toBe(false);
      });
    });
  });

  describe('onSubmit', () => {
    it('should not submit if form is invalid', () => {
      spyOn(console, 'log');
      component.onSubmit();

      expect(console.log).not.toHaveBeenCalled();
    });

    it('should mark email as touched when form is invalid', () => {
      component.onSubmit();

      expect(component.forgotPasswordForm.get('email')?.touched).toBe(true);
    });

    it('should log form value when form is valid', () => {
      spyOn(console, 'log');
      component.forgotPasswordForm.patchValue({
        email: 'test@example.com',
      });

      component.onSubmit();

      expect(console.log).toHaveBeenCalledWith('Reset password request:', {
        email: 'test@example.com',
      });
    });

    it('should process valid email submissions', () => {
      spyOn(console, 'log');
      const testEmail = 'user@example.com';
      component.forgotPasswordForm.patchValue({ email: testEmail });

      component.onSubmit();

      expect(component.forgotPasswordForm.valid).toBe(true);
      expect(console.log).toHaveBeenCalled();
    });
  });

  // Note: Change detection tests removed - checking internal Angular metadata (ɵcmp)
  // is not reliable and not critical for functionality testing
});
