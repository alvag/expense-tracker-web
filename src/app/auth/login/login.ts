import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IconGoogle, IconEmail, IconLock } from '@shared/icons';
import { ButtonComponent, CheckboxComponent, FormField, InputComponent } from '@shared/ui';
import { AuthService } from '@core/services/auth.service';
import { LoginRequest } from '@core/models';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IconGoogle,
    IconEmail,
    IconLock,
    ButtonComponent,
    InputComponent,
    FormField,
    CheckboxComponent,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  loginForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false],
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const loginData: LoginRequest = {
      email: this.loginForm.value.email,
      password: this.loginForm.value.password,
      rememberMe: this.loginForm.value.rememberMe,
    };

    this.authService.login(loginData).subscribe({
      next: () => {
        this.isLoading.set(false);

        // Tokens are automatically saved by AuthService
        // Redirect to dashboard
        this.router.navigate(['/dashboard']);
      },
      error: error => {
        this.isLoading.set(false);

        // Handle different error types - check status and specific messages first
        const message = error.error?.message;

        // Check for specific error messages that need special handling
        if (typeof message === 'string' && message.includes('locked')) {
          // Account lockout error - show exact message with date
          this.errorMessage.set(message);
        } else if (typeof message === 'string' && message.includes('not active')) {
          // Account not verified/active
          this.errorMessage.set('Tu cuenta no ha sido verificada. Por favor revisa tu correo electrónico.');
        } else if (error.status === 401) {
          // Unauthorized - invalid credentials
          this.errorMessage.set('Credenciales inválidas. Verifica tu correo y contraseña.');
        } else if (error.status === 0) {
          // Network error
          this.errorMessage.set('No se pudo conectar con el servidor. Verifica tu conexión.');
        } else if (Array.isArray(message)) {
          // Validation errors array
          this.errorMessage.set(message.join('. '));
        } else if (message) {
          // Other error messages from backend
          this.errorMessage.set(message);
        } else {
          // Generic error
          this.errorMessage.set('Ocurrió un error al iniciar sesión. Intenta nuevamente.');
        }
      },
    });
  }
}
