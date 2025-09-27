import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IconMoneyCircle } from '../../shared/icons/icon-money-circle/icon-money-circle';
import { IconCheck } from '../../shared/icons/icon-check/icon-check';
import { IconChartBar } from '../../shared/icons/icon-chart-bar/icon-chart-bar';
import { IconLock } from '../../shared/icons/icon-lock/icon-lock';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, IconMoneyCircle, IconCheck, IconChartBar, IconLock],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
})
export class AuthLayout {}
