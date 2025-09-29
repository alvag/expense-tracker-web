import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { IconGoogle } from '../../shared/icons/icon-google/icon-google';
import { IconFacebook } from '../../shared/icons/icon-facebook/icon-facebook';
import { IconEmail } from '../../shared/icons/icon-email/icon-email';
import { IconLock } from '../../shared/icons/icon-lock/icon-lock';
import { ButtonComponent } from '../../shared/ui/button/button';
import { InputComponent } from '../../shared/ui/input/input';
import { FormField } from '../../shared/ui/form-field/form-field';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, IconGoogle, IconFacebook, IconEmail, IconLock, ButtonComponent, InputComponent, FormField],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  loginForm: FormGroup;

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false],
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      console.log('Login form submitted:', this.loginForm.value);
      // Here you would typically call an authentication service
    } else {
      console.log('Form is invalid');
      this.loginForm.markAllAsTouched();
    }
  }
}
