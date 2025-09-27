import { Component, input } from '@angular/core';

@Component({
  selector: 'icon-chart-bar',
  imports: [],
  templateUrl: './icon-chart-bar.html',
  styleUrl: './icon-chart-bar.scss',
})
export class IconChartBar {
  class = input<string>('w-6 h-6');
}
