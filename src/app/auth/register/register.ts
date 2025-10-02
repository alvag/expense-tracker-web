import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IconEmail, IconLock, IconUser, IconGoogle } from '@shared/icons';
import { ButtonComponent, InputComponent, FormField } from '@shared/ui';
import { passwordStrengthValidator, emailValidator } from '@shared/validators';
import { AuthService } from '@core/services/auth.service';
import { RegisterRequest } from '@core/models';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, IconEmail, IconLock, IconUser, IconGoogle, ButtonComponent, InputComponent, FormField],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  registerForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  constructor() {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(100)]],
      lastName: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, emailValidator()]],
      password: ['', [Validators.required, Validators.minLength(8), passwordStrengthValidator()]],
    });
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const registerData: RegisterRequest = this.registerForm.value;

    this.authService.register(registerData).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.successMessage.set('Registro exitoso. Por favor revisa tu correo para verificar tu cuenta.');

        // Reset form after successful registration
        this.registerForm.reset();
      },
      error: error => {
        this.isLoading.set(false);

        // Handle different error types
        if (error.error?.message) {
          // API returned structured error
          const message = error.error.message;
          if (Array.isArray(message)) {
            this.errorMessage.set(message.join('. '));
          } else {
            this.errorMessage.set(message);
          }
        } else if (error.status === 409) {
          this.errorMessage.set('Este correo electrónico ya está registrado');
        } else if (error.status === 0) {
          this.errorMessage.set('No se pudo conectar con el servidor. Verifica tu conexión.');
        } else {
          this.errorMessage.set('Ocurrió un error al registrar tu cuenta. Intenta nuevamente.');
        }
      },
    });
  }
}
