import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-verify-email',
  imports: [RouterLink],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  verifying = signal(true);
  success = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.verifyEmail(token);
  }

  private verifyEmail(token: string): void {
    // TODO: Llamar al servicio de autenticación para verificar el token
    console.log('Verifying email with token:', token);

    // Simulación - reemplazar con llamada real al API
    setTimeout(() => {
      this.verifying.set(false);
      this.success.set(true);

      // Redirigir al dashboard después de 2 segundos
      setTimeout(() => {
        this.router.navigate(['/dashboard']);
      }, 2000);

      // this.error.set('Error message if verification fails');
    }, 2000);
  }
}
