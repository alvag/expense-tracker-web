import { Component, input, output } from '@angular/core';

export type ButtonVariant = 'primary' | 'gradient' | 'secondary' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-button',
  imports: [],
  template: `
    <button [type]="type()" [disabled]="disabled()" [class]="buttonClasses()" (click)="buttonClick.emit($event)">
      <ng-content />
    </button>
  `,
  host: {
    '[class]': 'hostClasses()',
  },
})
export class ButtonComponent {
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('md');
  type = input<'button' | 'submit' | 'reset'>('button');
  disabled = input<boolean>(false);
  fullWidth = input<boolean>(false);

  buttonClick = output<Event>();

  protected hostClasses() {
    return this.fullWidth() ? 'block w-full' : 'inline-block';
  }

  protected buttonClasses() {
    const baseClasses =
      'inline-flex items-center justify-center rounded-xl transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const sizeClasses = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-4 py-3 text-sm',
      lg: 'px-6 py-4 text-base',
    };

    const variantClasses = {
      primary: 'bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-md hover:shadow-lg focus:ring-blue-500',
      gradient:
        'bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white font-medium shadow-lg hover:shadow-xl transform hover:scale-[1.02] focus:ring-blue-500',
      secondary:
        'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white font-medium focus:ring-slate-500',
      outline:
        'border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white font-medium shadow-sm focus:ring-slate-500',
    };

    const widthClass = this.fullWidth() ? 'w-full' : '';

    return [baseClasses, sizeClasses[this.size()], variantClasses[this.variant()], widthClass].filter(Boolean).join(' ');
  }
}
