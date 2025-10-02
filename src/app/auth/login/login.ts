import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IconGoogle } from '../../shared/icons/icon-google/icon-google';
import { IconEmail } from '../../shared/icons/icon-email/icon-email';
import { IconLock } from '../../shared/icons/icon-lock/icon-lock';
import { ButtonComponent } from '../../shared/ui/button/button';
import { InputComponent } from '../../shared/ui/input/input';
import { FormField } from '../../shared/ui/form-field/form-field';
import { AuthService } from '../../core/services/auth.service';
import { LoginRequest } from '../../core/models/auth.types';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, IconGoogle, IconEmail, IconLock, ButtonComponent, InputComponent, FormField],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loginForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false],
    });
  }

  ngOnInit(): void {
    // Check if user just registered
    this.route.queryParams.subscribe(params => {
      if (params['registered'] === 'true') {
        this.successMessage.set('Registro exitoso. Por favor revisa tu correo para verificar tu cuenta.');

        // Pre-fill email if provided
        if (params['email']) {
          this.loginForm.patchValue({ email: params['email'] });
        }
      }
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

        // Handle different error types
        if (error.error?.message) {
          const message = error.error.message;
          if (Array.isArray(message)) {
            this.errorMessage.set(message.join('. '));
          } else if (message.includes('locked')) {
            // Account lockout error
            this.errorMessage.set(message);
          } else if (message.includes('inactive') || message.includes('verified')) {
            // Account not verified
            this.errorMessage.set('Tu cuenta no ha sido verificada. Por favor revisa tu correo electrónico.');
          } else {
            this.errorMessage.set(message);
          }
        } else if (error.status === 401) {
          this.errorMessage.set('Credenciales inválidas. Verifica tu correo y contraseña.');
        } else if (error.status === 0) {
          this.errorMessage.set('No se pudo conectar con el servidor. Verifica tu conexión.');
        } else {
          this.errorMessage.set('Ocurrió un error al iniciar sesión. Intenta nuevamente.');
        }
      },
    });
  }
}
