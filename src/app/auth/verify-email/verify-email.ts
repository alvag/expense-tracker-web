import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@core/services/auth.service';
import { ButtonComponent, InputComponent, FormField } from '@shared/ui';
import { IconEmail } from '@shared/icons';
import { emailValidator } from '@shared/validators';

@Component({
  selector: 'app-verify-email',
  imports: [RouterLink, ReactiveFormsModule, ButtonComponent, InputComponent, FormField, IconEmail],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  verifying = signal(true);
  success = signal(false);
  error = signal<string | null>(null);

  // Resend email states
  resending = signal(false);
  resendSuccess = signal(false);
  resendError = signal<string | null>(null);
  showResendForm = signal(false);
  emailControl = new FormControl('', [Validators.required, emailValidator()]);

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.error.set('No se proporcionó un token de verificación');
      this.verifying.set(false);
      return;
    }

    this.verifyEmail(token);
  }

  private verifyEmail(token: string): void {
    this.authService.verifyEmail(token).subscribe({
      next: () => {
        this.verifying.set(false);
        this.success.set(true);

        // Tokens are automatically saved by AuthService
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 2000);
      },
      error: error => {
        this.verifying.set(false);
        this.success.set(false);

        // Handle different error types based on HTTP status
        if (error.status === 400) {
          // Token is invalid or expired
          this.error.set('El token de verificación es inválido o ha expirado.');
          this.showResendForm.set(true); // Show resend form for expired/invalid tokens
        } else if (error.status === 0) {
          // Network/connection error
          this.error.set('No se pudo conectar con el servidor. Verifica tu conexión.');
        } else if (error.error?.message) {
          // Server provided a message
          const message = error.error.message;
          this.error.set(Array.isArray(message) ? message.join('. ') : message);
        } else {
          // Generic error fallback
          this.error.set('Ocurrió un error al verificar tu correo. Intenta nuevamente.');
        }
      },
    });
  }

  resendVerificationEmail(): void {
    if (this.emailControl.invalid) {
      this.emailControl.markAsTouched();
      return;
    }

    const email = this.emailControl.value;
    if (!email) return;

    this.resending.set(true);
    this.resendError.set(null);
    this.resendSuccess.set(false);

    this.authService.resendVerificationEmail(email).subscribe({
      next: () => {
        this.resending.set(false);
        this.resendSuccess.set(true);
        this.resendError.set(null);
      },
      error: error => {
        this.resending.set(false);
        this.resendSuccess.set(false);

        // Handle error types - only 429 (rate limit) is expected
        // The API uses Silent Success Pattern (always returns 200 OK) for security
        if (error.status === 429) {
          this.resendError.set('Has excedido el límite de solicitudes. Máximo 3 por hora. Intenta más tarde.');
        } else if (error.status === 0) {
          this.resendError.set('No se pudo conectar con el servidor. Verifica tu conexión.');
        } else {
          // Any other error is unexpected
          this.resendError.set('Ocurrió un error al reenviar el correo. Intenta nuevamente.');
        }
      },
    });
  }
}
