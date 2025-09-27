import { Component, input } from '@angular/core';

@Component({
  selector: 'icon-lock-closed',
  imports: [],
  templateUrl: './icon-lock-closed.html',
  styleUrl: './icon-lock-closed.scss',
})
export class IconLockClosed {
  class = input<string>('w-6 h-6');
}
