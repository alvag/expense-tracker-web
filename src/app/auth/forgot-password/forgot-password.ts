import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IconEmail } from '../../shared/icons/icon-email/icon-email';
import { ButtonComponent } from '../../shared/ui/button/button';
import { FormField } from '../../shared/ui/form-field/form-field';
import { InputComponent } from '../../shared/ui/input/input';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, IconEmail, ButtonComponent, InputComponent, FormField],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPassword {
  private readonly fb = inject(FormBuilder);

  readonly forgotPasswordForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  onSubmit(): void {
    if (this.forgotPasswordForm.valid) {
      console.log('Reset password request:', this.forgotPasswordForm.value);
      // Trigger password reset workflow here
    } else {
      this.forgotPasswordForm.markAllAsTouched();
    }
  }
}
