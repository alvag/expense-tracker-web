import { ChangeDetectionStrategy, Component, effect, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ButtonComponent } from '../../shared/ui/button/button';
import { FormField } from '../../shared/ui/form-field/form-field';
import { InputComponent } from '../../shared/ui/input/input';
import { IconLock } from '../../shared/icons/icon-lock/icon-lock';
import { passwordStrengthValidator, passwordsMatchValidator } from '../../shared/validators/password.validator';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink, ButtonComponent, FormField, InputComponent, IconLock],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPassword {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private hasRedirected = false;

  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly token = computed(() => this.queryParams()?.get('token') ?? '');

  readonly resetPasswordForm = this.fb.nonNullable.group(
    {
      password: ['', [Validators.required, Validators.minLength(8), passwordStrengthValidator()]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatchValidator('password', 'confirmPassword') }
  );

  constructor() {
    effect(() => {
      if (!this.token() && !this.hasRedirected) {
        this.hasRedirected = true;
        this.router.navigate(['/auth/login']);
      }
    });
  }

  onSubmit(): void {
    if (this.resetPasswordForm.invalid) {
      this.resetPasswordForm.markAllAsTouched();
      return;
    }

    const { password } = this.resetPasswordForm.getRawValue();
    console.log('Password reset with token:', this.token(), 'new password:', password);
    // Call password reset service here with token and new password
  }
}
