import { ChangeDetectionStrategy, Component, computed, input, output, signal, inject } from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';

@Component({
  selector: 'app-checkbox',
  imports: [],
  templateUrl: './checkbox.html',
  styleUrl: './checkbox.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxComponent implements ControlValueAccessor {
  private static nextId = 0;

  private readonly ngControl = inject(NgControl, { self: true, optional: true });

  label = input<string>('');
  description = input<string | null>(null);
  disabled = input<boolean>(false);
  fieldId = input<string>(`checkbox-${CheckboxComponent.nextId++}`);
  ariaDescribedBy = input<string | null>(null);

  checkedChange = output<boolean>();

  private readonly checkedSignal = signal<boolean>(false);
  private readonly isDisabled = signal<boolean>(false);

  readonly checked = computed(() => this.checkedSignal());
  readonly inputId = computed(() => this.fieldId());
  readonly descriptionId = computed(() => `${this.fieldId()}-description`);
  readonly describedBy = computed(() => {
    const external = this.ariaDescribedBy();
    if (external?.trim()) {
      return external.trim();
    }
    return this.description() ? this.descriptionId() : null;
  });
  readonly disabledState = computed(() => this.isDisabled() || this.disabled());

  private onChange: (value: boolean) => void = () => {
    /* empty */
  };
  private onTouched: () => void = () => {
    /* empty */
  };

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  writeValue(value: boolean | null): void {
    this.checkedSignal.set(!!value);
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  onInputChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target.checked;
    this.checkedSignal.set(value);
    this.onChange(value);
    this.checkedChange.emit(value);
  }

  onInputBlur(): void {
    this.onTouched();
  }
}
