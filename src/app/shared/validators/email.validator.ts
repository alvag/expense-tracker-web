import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Email validator más estricto que el provisto por Angular.
 * Valida estructura básica, evita puntos consecutivos y exige TLD con al menos 2 caracteres.
 */
export function emailValidator(): ValidatorFn {
  const emailPattern = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

  return (control: AbstractControl): ValidationErrors | null => {
    const rawValue = control.value;

    if (!rawValue) {
      return null;
    }

    const value = String(rawValue);
    const trimmed = value.trim();

    if (trimmed.length !== value.length) {
      return { email: true };
    }

    const hasOnlyOneAtSymbol = trimmed.split('@').length === 2;
    const hasConsecutiveDots = trimmed.includes('..');
    const startsOrEndsWithDot = trimmed.startsWith('.') || trimmed.endsWith('.');
    const matchesPattern = emailPattern.test(trimmed);
    const domain = trimmed.split('@')[1] ?? '';
    const topLevelDomain = domain.split('.').pop() ?? '';
    const hasValidTopLevelDomain = topLevelDomain.length >= 2;

    const isValid = hasOnlyOneAtSymbol && !hasConsecutiveDots && !startsOrEndsWithDot && matchesPattern && hasValidTopLevelDomain;

    if (!isValid) {
      return { email: true };
    }

    return null;
  };
}
