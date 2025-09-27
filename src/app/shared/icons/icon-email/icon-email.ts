import { Component, input } from '@angular/core';

@Component({
  selector: 'icon-email',
  imports: [],
  templateUrl: './icon-email.html',
  styleUrl: './icon-email.scss',
})
export class IconEmail {
  class = input<string>('w-6 h-6');
}
