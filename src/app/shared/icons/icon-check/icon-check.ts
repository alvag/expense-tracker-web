import { Component, input } from '@angular/core';

@Component({
  selector: 'icon-check',
  imports: [],
  templateUrl: './icon-check.html',
  styleUrl: './icon-check.scss',
})
export class IconCheck {
  class = input<string>('w-6 h-6');
}
