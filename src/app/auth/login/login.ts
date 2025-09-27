import { Component } from '@angular/core';
import { IconGoogle } from '../../shared/icons/icon-google/icon-google';
import { IconFacebook } from '../../shared/icons/icon-facebook/icon-facebook';
import { IconEmail } from '../../shared/icons/icon-email/icon-email';
import { IconLock } from '../../shared/icons/icon-lock/icon-lock';
import { ButtonComponent } from '../../shared/ui/button/button';

@Component({
  selector: 'app-login',
  imports: [IconGoogle, IconFacebook, IconEmail, IconLock, ButtonComponent],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {}
