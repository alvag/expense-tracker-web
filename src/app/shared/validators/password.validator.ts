import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validator para contraseña que cumple con los requisitos del API:
 * - Mínimo 8 caracteres
 * - Al menos 1 mayúscula (A-Z)
 * - Al menos 1 minúscula (a-z)
 * - Al menos 1 número (0-9)
 */
export function passwordStrengthValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null;
    }

    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumber = /\d/.test(value);
    const hasMinLength = value.length >= 8;

    const passwordValid = hasUpperCase && hasLowerCase && hasNumber && hasMinLength;

    if (!passwordValid) {
      return {
        passwordStrength: {
          hasUpperCase,
          hasLowerCase,
          hasNumber,
          hasMinLength,
        },
      };
    }

    return null;
  };
}

/**
 * Cross-field validator que asegura que dos controles tengan el mismo valor.
 * Útil para confirmar contraseñas.
 */
export function passwordsMatchValidator(passwordKey: string, confirmPasswordKey: string): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    const passwordControl = formGroup.get(passwordKey);
    const confirmControl = formGroup.get(confirmPasswordKey);

    if (!passwordControl || !confirmControl) {
      return null;
    }

    const password = passwordControl.value;
    const confirmPassword = confirmControl.value;
    const mismatch = password && confirmPassword ? password !== confirmPassword : false;
    const existingErrors = confirmControl.errors ?? {};

    if (mismatch) {
      confirmControl.setErrors({ ...existingErrors, passwordMismatch: true });
      return { passwordMismatch: true };
    }

    if (existingErrors['passwordMismatch']) {
      delete existingErrors['passwordMismatch'];
      confirmControl.setErrors(Object.keys(existingErrors).length ? existingErrors : null);
    }

    return null;
  };
}
