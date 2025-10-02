import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IconMoneyCircle, IconCheck, IconChartBar, IconLock } from '@shared/icons';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, IconMoneyCircle, IconCheck, IconChartBar, IconLock],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
})
export class AuthLayout {}
