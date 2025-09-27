import { Component, input } from '@angular/core';

@Component({
  selector: 'icon-lock',
  imports: [],
  templateUrl: './icon-lock.html',
  styleUrl: './icon-lock.scss',
})
export class IconLock {
  class = input<string>('w-6 h-6');
}
