import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-verify-email',
  imports: [RouterLink],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);

  verifying = signal(true);
  success = signal(false);
  error = signal<string | null>(null);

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

        // Handle different error types
        if (error.error?.message) {
          const message = error.error.message;
          if (Array.isArray(message)) {
            this.error.set(message.join('. '));
          } else {
            this.error.set(message);
          }
        } else if (error.status === 400) {
          this.error.set('El token de verificación es inválido o ha expirado. Por favor, solicita un nuevo correo de verificación.');
        } else if (error.status === 0) {
          this.error.set('No se pudo conectar con el servidor. Verifica tu conexión.');
        } else {
          this.error.set('Ocurrió un error al verificar tu correo. Intenta nuevamente.');
        }
      },
    });
  }
}
