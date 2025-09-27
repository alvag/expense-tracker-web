import { Component, input } from '@angular/core';

@Component({
  selector: 'icon-facebook',
  imports: [],
  templateUrl: './icon-facebook.html',
  styleUrl: './icon-facebook.scss',
})
export class IconFacebook {
  class = input<string>('w-6 h-6');
}
