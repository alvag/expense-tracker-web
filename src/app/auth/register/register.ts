import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IconEmail } from '../../shared/icons/icon-email/icon-email';
import { IconLock } from '../../shared/icons/icon-lock/icon-lock';
import { IconUser } from '../../shared/icons/icon-user/icon-user';
import { IconGoogle } from '../../shared/icons/icon-google/icon-google';
import { ButtonComponent } from '../../shared/ui/button/button';
import { InputComponent } from '../../shared/ui/input/input';
import { FormField } from '../../shared/ui/form-field/form-field';
import { passwordStrengthValidator } from '../../shared/validators/password.validator';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, IconEmail, IconLock, IconUser, IconGoogle, ButtonComponent, InputComponent, FormField],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private fb = inject(FormBuilder);
  registerForm: FormGroup;

  constructor() {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(100)]],
      lastName: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), passwordStrengthValidator()]],
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      console.log('Register form submitted:', this.registerForm.value);
      // Here you would typically call an authentication service
    } else {
      console.log('Form is invalid');
      this.registerForm.markAllAsTouched();
    }
  }
}
