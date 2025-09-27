import { Component } from '@angular/core';
import { IconGoogle } from '../../shared/icons/icon-google/icon-google';
import { IconFacebook } from '../../shared/icons/icon-facebook/icon-facebook';
import { IconEmail } from '../../shared/icons/icon-email/icon-email';
import { IconLock } from '../../shared/icons/icon-lock/icon-lock';

@Component({
  selector: 'app-login',
  imports: [IconGoogle, IconFacebook, IconEmail, IconLock],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {}
