import { Component, input } from '@angular/core';

@Component({
  selector: 'icon-user',
  imports: [],
  templateUrl: './icon-user.html',
  styleUrl: './icon-user.scss',
})
export class IconUser {
  class = input<string>('w-6 h-6');
}
