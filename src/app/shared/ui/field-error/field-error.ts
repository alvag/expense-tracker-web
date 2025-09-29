import { Component, input, computed } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';

// Default error messages in Spanish
const DEFAULT_ERROR_MESSAGES: Record<string, string> = {
  required: 'Este campo es obligatorio',
  email: 'Por favor ingresa un correo electrónico válido',
  minlength: 'El valor es demasiado corto',
  maxlength: 'El valor es demasiado largo',
  min: 'El valor es demasiado pequeño',
  max: 'El valor es demasiado grande',
  pattern: 'El formato no es válido',
};

@Component({
  selector: 'app-field-error',
  templateUrl: './field-error.html',
  styleUrl: './field-error.scss',
})
export class FieldError {
  // Input properties
  control = input<AbstractControl | null>(null);
  messages = input<Record<string, string>>({});

  // Computed properties
  private hasError = computed(() => {
    const ctrl = this.control();
    return ctrl && ctrl.invalid && ctrl.touched;
  });

  private currentErrors = computed(() => {
    const ctrl = this.control();
    return ctrl?.errors || null;
  });

  errorMessage = computed(() => {
    if (!this.hasError()) {
      return null;
    }

    const errors = this.currentErrors();
    if (!errors) {
      return null;
    }

    const customMessages = this.messages();
    const errorKey = Object.keys(errors)[0]; // Get first error

    // Check for custom message first
    if (customMessages[errorKey]) {
      return this.formatErrorMessage(customMessages[errorKey], errors[errorKey]);
    }

    // Fallback to default message
    if (DEFAULT_ERROR_MESSAGES[errorKey]) {
      return this.formatErrorMessage(DEFAULT_ERROR_MESSAGES[errorKey], errors[errorKey]);
    }

    // If no message found, return generic error
    return 'Este campo contiene un error';
  });

  private formatErrorMessage(message: string, errorValue: ValidationErrors): string {
    // Replace placeholders in message with actual values
    // e.g., "El valor debe tener al menos {requiredLength} caracteres"
    let formatted = message;

    if (errorValue && typeof errorValue === 'object') {
      Object.keys(errorValue).forEach(key => {
        formatted = formatted.replace(`{${key}}`, errorValue[key]);
      });
    }

    return formatted;
  }
}
