import { Component, input } from '@angular/core';

@Component({
  selector: 'icon-google',
  imports: [],
  templateUrl: './icon-google.html',
  styleUrl: './icon-google.scss',
})
export class IconGoogle {
  class = input<string>('w-6 h-6');
}
