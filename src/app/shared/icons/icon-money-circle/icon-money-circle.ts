import { Component, input } from '@angular/core';

@Component({
  selector: 'icon-money-circle',
  imports: [],
  templateUrl: './icon-money-circle.html',
  styleUrl: './icon-money-circle.scss',
})
export class IconMoneyCircle {
  class = input<string>('w-6 h-6');
}
