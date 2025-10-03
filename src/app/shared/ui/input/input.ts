import { Component, input, output, signal, computed, inject, DestroyRef, OnInit, effect } from '@angular/core';
import { ControlValueAccessor, FormControl, NgControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';

export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
export type InputMode = 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';

@Component({
  selector: 'app-input',
  imports: [MatIconModule],
  templateUrl: './input.html',
  styleUrl: './input.scss',
})
export class InputComponent implements ControlValueAccessor, OnInit {
  private destroyRef = inject(DestroyRef);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });

  // Static counter for auto-generated IDs
  private static nextId = 0;

  // Input properties
  label = input<string>('');
  type = input<InputType>('text');
  inputMode = input<InputMode>('text');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  minLength = input<number>();
  maxLength = input<number>();
  min = input<number>();
  max = input<number>();
  step = input<number>();
  pattern = input<string>();
  autocomplete = input<string>('off');
  fieldId = input<string>(`input-${InputComponent.nextId++}`);
  name = input<string>();
  ariaLabel = input<string>();
  ariaDescribedBy = input<string>();

  // Output events
  inputChange = output<string>();
  inputBlur = output<void>();
  inputFocus = output<void>();

  // Internal state
  private _value = signal<string>('');
  private _touched = signal<boolean>(false);
  private _focused = signal<boolean>(false);
  private _controlInvalid = signal<boolean>(false);
  private _showPassword = signal<boolean>(false);

  // Computed properties
  value = computed(() => this._value());
  touched = computed(() => this._touched());
  focused = computed(() => this._focused());
  showPassword = computed(() => this._showPassword());
  isPasswordType = computed(() => this.type() === 'password');
  inputType = computed(() => {
    if (this.isPasswordType() && this._showPassword()) {
      return 'text';
    }
    return this.type();
  });

  // Check if field is required (from control validators or input prop)
  isRequired = computed(() => {
    const control = this.ngControl?.control;
    if (control) {
      // Check if control has Validators.required
      // We test by validating an empty control
      const testControl = new FormControl('');
      if (control.validator) {
        const validationResult = control.validator(testControl);
        if (validationResult && validationResult['required']) {
          return true;
        }
      }
    }
    // Fallback to input property
    return this.required();
  });

  // Error state computed property
  hasError = computed(() => {
    return this._touched() && this._controlInvalid();
  });

  // Simple prefix/suffix detection (always true for now since we're using slots)
  hasPrefix = computed(() => true);
  hasSuffix = computed(() => this.isPasswordType());

  inputClasses = computed(() => {
    const classes = [
      'w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20 disabled:bg-slate-50 dark:disabled:bg-slate-900 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed',
    ];

    if (this.hasPrefix()) {
      classes.push('pl-10');
    }

    if (this.hasSuffix()) {
      classes.push('pr-10');
    }

    if (this.hasError()) {
      classes.push('border-red-300', 'dark:border-red-500', 'focus:border-red-500', 'focus:ring-red-500/20', 'dark:focus:ring-red-500/20');
    }

    return classes.join(' ');
  });

  // Control Value Accessor properties
  private onChange = (_: string) => {
    // This will be overridden by registerOnChange
  };
  private onTouched = () => {
    // This will be overridden by registerOnTouched
  };

  // Form control for internal validation - make it public for template access
  formControl = new FormControl('');

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }

    effect(() => {
      if (!this.isPasswordType() && this._showPassword()) {
        this._showPassword.set(false);
      }
    });

    // Subscribe to form control value changes
    this.formControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(value => {
      const stringValue = value || '';
      this._value.set(stringValue);
      this.onChange(stringValue);
      this.inputChange.emit(stringValue);
    });
  }

  ngOnInit(): void {
    this.setupExternalControlBindings();
  }

  private setupExternalControlBindings(): void {
    const control = this.ngControl?.control;
    if (!control) {
      queueMicrotask(() => this.setupExternalControlBindings());
      return;
    }

    this._controlInvalid.set(control.invalid ?? false);
    this._touched.set(control.touched ?? false);

    control.statusChanges?.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this._controlInvalid.set(control.invalid ?? false);
      this._touched.set(control.touched ?? false);
    });
  }

  // Control Value Accessor implementation
  writeValue(value: string | null): void {
    const stringValue = value || '';
    this._value.set(stringValue);
    this.formControl.setValue(stringValue, { emitEvent: false });
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (isDisabled) {
      this.formControl.disable({ emitEvent: false });
    } else {
      this.formControl.enable({ emitEvent: false });
    }
  }

  // Event handlers
  onInputChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.formControl.setValue(target.value);
  }

  onInputBlur(): void {
    this._touched.set(true);
    this._focused.set(false);
    this.onTouched();
    this.inputBlur.emit();
  }

  onInputFocus(): void {
    this._focused.set(true);
    this.inputFocus.emit();
  }

  togglePasswordVisibility(): void {
    if (!this.isPasswordType()) {
      return;
    }

    this._showPassword.update(value => !value);
  }
}
