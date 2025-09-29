import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { merge, Subscription } from 'rxjs';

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

interface ControlState {
  invalid: boolean;
  touched: boolean;
  errors: ValidationErrors | null;
}

@Component({
  selector: 'app-field-error',
  templateUrl: './field-error.html',
  styleUrl: './field-error.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldError {
  // Input properties
  control = input<AbstractControl | null>(null);
  messages = input<Record<string, string>>({});

  private readonly controlState = signal<ControlState>({
    invalid: false,
    touched: false,
    errors: null,
  });

  constructor() {
    effect(onCleanup => {
      const ctrl = this.control();
      let subscription: Subscription | null = null;
      let originalMarkAsTouched: AbstractControl['markAsTouched'] | null = null;
      let originalMarkAsUntouched: AbstractControl['markAsUntouched'] | null = null;

      const updateState = () => {
        this.controlState.set({
          invalid: !!ctrl?.invalid,
          touched: !!ctrl?.touched,
          errors: ctrl?.errors ?? null,
        });
      };

      updateState();

      if (ctrl) {
        subscription = merge(ctrl.statusChanges, ctrl.valueChanges).subscribe(() => updateState());

        originalMarkAsTouched = ctrl.markAsTouched.bind(ctrl);
        ctrl.markAsTouched = (...args) => {
          originalMarkAsTouched?.(...args);
          updateState();
        };

        if (ctrl.markAsUntouched) {
          originalMarkAsUntouched = ctrl.markAsUntouched.bind(ctrl);
          ctrl.markAsUntouched = (...args) => {
            originalMarkAsUntouched?.(...args);
            updateState();
          };
        }
      }

      onCleanup(() => {
        subscription?.unsubscribe();
        if (ctrl && originalMarkAsTouched) {
          ctrl.markAsTouched = originalMarkAsTouched;
        }
        if (ctrl && originalMarkAsUntouched) {
          ctrl.markAsUntouched = originalMarkAsUntouched;
        }
      });
    });
  }

  // Computed properties
  private hasError = computed(() => {
    const { invalid, touched } = this.controlState();
    return invalid && touched;
  });

  private currentErrors = computed(() => this.controlState().errors);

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
