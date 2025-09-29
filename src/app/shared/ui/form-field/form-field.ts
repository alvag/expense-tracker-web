import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { FieldError } from '../field-error/field-error';

@Component({
  selector: 'app-form-field',
  imports: [FieldError],
  templateUrl: './form-field.html',
  styleUrl: './form-field.scss',
})
export class FormField {
  // Input properties
  control = input<AbstractControl | null>(null);
  errorMessages = input<Record<string, string>>({});
}
