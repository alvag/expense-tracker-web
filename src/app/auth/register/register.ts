import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IconEmail } from '../../shared/icons/icon-email/icon-email';
import { IconLock } from '../../shared/icons/icon-lock/icon-lock';
import { IconUser } from '../../shared/icons/icon-user/icon-user';
import { IconGoogle } from '../../shared/icons/icon-google/icon-google';
import { ButtonComponent } from '../../shared/ui/button/button';
import { InputComponent } from '../../shared/ui/input/input';
import { FormField } from '../../shared/ui/form-field/form-field';
import { passwordStrengthValidator } from '../../shared/validators/password.validator';
import { AuthService } from '../../core/services/auth.service';
import { RegisterRequest } from '../../core/models/auth.types';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, IconEmail, IconLock, IconUser, IconGoogle, ButtonComponent, InputComponent, FormField],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  registerForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  constructor() {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(100)]],
      lastName: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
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
      next: response => {
        this.isLoading.set(false);
        this.successMessage.set(response.data.message);

        // Show success message and redirect to login or info page
        // User needs to check their email for verification
        setTimeout(() => {
          this.router.navigate(['/auth/login'], {
            queryParams: { registered: 'true', email: response.data.email },
          });
        }, 2000);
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
