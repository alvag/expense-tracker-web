# UI Components

Complete documentation for all reusable UI components in the application.

## Button Component

**Location:** `src/app/shared/ui/button/button.ts`
**Selector:** `<app-button>`

Unified button component with multiple variants for consistent styling.

### Variants Available
- `primary` - Azul sólido, variante por defecto para uso general (bg-blue-600)
- `gradient` - Gradiente azul-verde para acciones destacadas (gradiente from-blue-600 to-emerald-600)
- `secondary` - Fondo gris claro para acciones secundarias (bg-slate-100)
- `outline` - Borde con fondo blanco para acciones terciarias y botones con iconos (border border-slate-300)

### Props (Inputs)
- `variant`: ButtonVariant (default: 'primary')
- `size`: 'sm' | 'md' | 'lg' (default: 'md')
- `type`: 'button' | 'submit' | 'reset' (default: 'button')
- `disabled`: boolean (default: false)
- `fullWidth`: boolean (default: false)

### Outputs
- `buttonClick`: Event emitter - emite cuando se hace click en el botón

### Usage Patterns

**Pattern 1: Submit button in a form (Recommended)**
```html
<form (ngSubmit)="onSubmit()">
  <app-button type="submit" variant="gradient" [fullWidth]="true" [disabled]="form.invalid">
    Enviar
  </app-button>
</form>
```

**Pattern 2: Action button with event**
```html
<app-button type="button" variant="outline" (buttonClick)="onAction()">
  Acción
</app-button>
```

**Pattern 3: Loading state (conditional text)**
```html
<form (ngSubmit)="onSubmit()">
  <app-button type="submit" [disabled]="isLoading() || form.invalid">
    @if (isLoading()) {
      Cargando...
    } @else {
      Enviar
    }
  </app-button>
</form>
```

**Note:** There is no `loading` input prop. Loading states are handled by:
1. Setting `[disabled]="isLoading()"` to prevent interaction
2. Using `@if` control flow to change button text

**Styling:** Uses Tailwind CSS classes with hover, focus, and transformation effects.

---

## Input Component

**Location:** `src/app/shared/ui/input/input.ts`
**Selector:** `<app-input>`

Reusable input component with Control Value Accessor for Angular reactive forms.

### Features
- Complete Control Value Accessor implementation for seamless form integration
- **Built-in label with automatic `for` attribute association** (label renders inside component)
- **Password visibility toggle** - Built-in show/hide button for password inputs
- Content projection for prefix and suffix elements using `[slot="prefix"]` and `[slot="suffix"]`
- Signal-based reactive state management with Angular 20 modern patterns
- Comprehensive input attributes support (type, inputmode, validation, accessibility)
- Built-in error state styling with Tailwind CSS classes
- Automatic padding adjustment when prefix/suffix content is present
- Auto-generated unique IDs if not provided
- **Automatic required detection from FormControl validators**

### Input Properties
- `label`: string - Label text to display above input (optional)
- `type`: InputType ('text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search') - default: 'text'
- `inputMode`: InputMode ('text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url')
- `placeholder`: string - placeholder text
- `disabled`: boolean - disable the input
- `readonly`: boolean - make input read-only
- `required`: boolean - mark as required field (shows asterisk * in label, auto-detected from FormControl if not provided)
- `minLength`, `maxLength`: number - string length validation
- `min`, `max`, `step`: number - numeric validation and increment
- `pattern`: string - regex pattern validation
- `autocomplete`: string - autocomplete attribute (default: 'off')
- `fieldId`: string - input ID for label association (auto-generated if not provided)
- `name`: string - form identification
- `ariaLabel`, `ariaDescribedBy`: string - accessibility attributes

### Output Events
- `inputChange`: string - emitted on value change
- `inputBlur`: void - emitted on blur
- `inputFocus`: void - emitted on focus

### Computed Properties
- `value()`: current input value
- `touched()`: whether input has been touched
- `focused()`: whether input is currently focused
- `isRequired()`: whether field is required (from validator or input prop)
- `hasPrefix()`, `hasSuffix()`: content projection detection
- `showPassword()`: whether password is currently visible (password type only)
- `isPasswordType()`: whether input type is 'password'
- `inputType()`: actual input type (switches between 'password' and 'text' for toggle)

### Usage Examples

```html
<!-- With label (recommended) - required auto-detected -->
<app-input
  label="Correo electrónico"
  type="email"
  fieldId="email"
  placeholder="tu@email.com"
  formControlName="email">
  <icon-email slot="prefix" class="h-5 w-5 text-slate-400" />
</app-input>

<!-- Without label -->
<app-input
  type="text"
  placeholder="Buscar..."
  [formControl]="searchControl">
  <mat-icon slot="prefix" class="text-slate-400">search</mat-icon>
</app-input>

<!-- With prefix and suffix -->
<app-input
  label="Monto"
  type="number"
  inputMode="decimal"
  placeholder="0.00"
  [formControl]="amountControl">
  <span slot="prefix" class="text-slate-500">$</span>
  <span slot="suffix" class="text-slate-500">USD</span>
</app-input>

<!-- Manual required (if no FormControl) -->
<app-input
  label="Name"
  type="text"
  [required]="true">
</app-input>

<!-- Password input with visibility toggle (automatic) -->
<app-input
  label="Contraseña"
  type="password"
  fieldId="password"
  placeholder="••••••••"
  formControlName="password">
  <icon-lock slot="prefix" class="h-5 w-5 text-slate-400" />
</app-input>
```

### Password Visibility Toggle

When `type="password"` is set, the input automatically displays a visibility toggle button:
- **Show icon** (`visibility`): Displays when password is hidden
- **Hide icon** (`visibility_off`): Displays when password is visible
- **Accessibility**: Includes aria-label and sr-only text for screen readers
- **Auto-hide**: Toggle automatically hidden for non-password input types
- **Material Icon**: Uses Angular Material icons for consistent design

### Form Integration
```typescript
// In component
searchControl = new FormControl('');

// Reactive to changes
ngOnInit() {
  this.searchControl.valueChanges.subscribe(value => {
    console.log('Search value:', value);
  });
}
```

**Styling:** Uses Tailwind CSS with financial color palette, automatic error states, and responsive design.
**Accessibility:** Label is properly associated with input via `for` attribute, ensuring screen reader compatibility and click-to-focus behavior.

---

## Field Error Component

**Location:** `src/app/shared/ui/field-error/field-error.ts`
**Selector:** `<app-field-error>`

Reusable error message component for displaying form validation errors.

### Features
- Centralized error message logic for consistent error handling
- Signal-based reactive error detection
- Default error messages in Spanish for common validation errors
- Custom error message support via input property
- Placeholder formatting support (e.g., `{requiredLength}` in messages)
- Only displays when control is invalid AND touched

### Input Properties
- `control`: AbstractControl | null - The form control to monitor for errors
- `messages`: Record<string, string> - Custom error messages to override defaults

### Default Error Messages
- `required`: "Este campo es obligatorio"
- `email`: "Por favor ingresa un correo electrónico válido"
- `minlength`: "El valor es demasiado corto"
- `maxlength`: "El valor es demasiado largo"
- `min`: "El valor es demasiado pequeño"
- `max`: "El valor es demasiado grande"
- `pattern`: "El formato no es válido"

### Usage Examples

```html
<!-- Basic usage with default messages -->
<app-input type="email" formControlName="email">
  <icon-email slot="prefix" />
</app-input>
<app-field-error [control]="form.get('email')" />

<!-- With custom error messages -->
<app-input type="password" formControlName="password">
  <icon-lock slot="prefix" />
</app-input>
<app-field-error
  [control]="form.get('password')"
  [messages]="{
    required: 'La contraseña es obligatoria',
    minlength: 'Mínimo 6 caracteres'
  }"
/>
```

### Benefits
- Works with any form control (input, select, textarea, etc.)
- Eliminates repetitive error handling code in templates
- Easy to maintain and update error messages globally
- Consistent error styling across the application

---

## Form Field Component

**Location:** `src/app/shared/ui/form-field/form-field.ts`
**Selector:** `<app-form-field>`

Simple wrapper component that adds error message display and spacing.

### Features
- Content projection for any form control component
- Integrated error message display via app-field-error
- Consistent bottom margin spacing (mb-5)

### Input Properties
- `control`: AbstractControl | null - Form control for error handling
- `errorMessages`: Record<string, string> - Custom error messages

### Usage Examples

```html
<!-- Wrapper pattern with app-input (recommended) -->
<app-form-field
  [control]="form.get('email')"
  [errorMessages]="{
    required: 'El correo es obligatorio',
    email: 'Formato inválido'
  }"
>
  <app-input
    label="Correo electrónico"
    type="email"
    fieldId="email"
    formControlName="email">
    <icon-email slot="prefix" />
  </app-input>
</app-form-field>

<!-- Works with any form control -->
<app-form-field
  [control]="form.get('category')"
  [errorMessages]="{ required: 'Selecciona una categoría' }"
>
  <app-select
    label="Categoría"
    fieldId="category"
    formControlName="category">
    <option>Opción 1</option>
  </app-select>
</app-form-field>

<!-- Direct usage without wrapper (alternative) -->
<app-input
  label="Email"
  type="email"
  fieldId="email"
  formControlName="email">
  <icon-email slot="prefix" />
</app-input>
<app-field-error
  [control]="form.get('email')"
  [messages]="{ required: 'Email requerido' }" />
```

### Benefits
- Adds consistent spacing between form fields
- Centralizes error message display
- Works with any form control component (input, select, textarea, checkbox, etc.)
- Optional - can use app-field-error directly for more control

---

## Form Validation Pattern

### Recommended Approach
Use `app-form-field` as wrapper:
- `app-input` handles its own label (with proper `for` association)
- `app-form-field` handles errors and spacing
- Clean separation of concerns

### Alternative Approach
Use `app-input` + `app-field-error` separately:
- More control over layout
- Useful when you need custom spacing or structure

### Best Practices
- Always pass `label` directly to `app-input` (not to wrapper)
- Error messages are centralized and consistent across the app
- Each input manages its own label-input association for accessibility
- Required asterisk (*) is auto-detected from FormControl validators - no need to pass `[required]="true"` manually

---

## Custom Validators

### Password Strength Validator

**Location:** `src/app/shared/validators/password.validator.ts`
**Function:** `passwordStrengthValidator()`

Valida que la contraseña cumpla con los requisitos del API de autenticación.

#### Requisitos
- Mínimo 8 caracteres
- Al menos 1 letra mayúscula (A-Z)
- Al menos 1 letra minúscula (a-z)
- Al menos 1 número (0-9)

#### Error Object
Cuando la validación falla, retorna:
```typescript
{
  passwordStrength: {
    hasUpperCase: boolean,
    hasLowerCase: boolean,
    hasNumber: boolean,
    hasMinLength: boolean
  }
}
```

#### Usage
```typescript
import { passwordStrengthValidator } from '@/shared/validators/password.validator';

this.form = this.fb.group({
  password: ['', [
    Validators.required,
    Validators.minLength(8),
    passwordStrengthValidator()
  ]]
});
```

#### Error Message
```html
<app-form-field
  [control]="form.get('password')"
  [errorMessages]="{
    passwordStrength: 'La contraseña debe contener al menos una mayúscula, una minúscula y un número'
  }">
  <app-input type="password" formControlName="password" />
</app-form-field>
```

### Password Match Validator

**Location:** `src/app/shared/validators/password.validator.ts`
**Function:** `passwordsMatchValidator(passwordKey: string, confirmPasswordKey: string)`

Cross-field validator que asegura que dos controles tengan el mismo valor. Útil para confirmar contraseñas.

#### Parameters
- `passwordKey`: nombre del campo de contraseña
- `confirmPasswordKey`: nombre del campo de confirmación de contraseña

#### Error Object
Cuando las contraseñas no coinciden, establece el error en el control de confirmación:
```typescript
{
  passwordMismatch: true
}
```

#### Usage
```typescript
import { passwordsMatchValidator } from '@/shared/validators/password.validator';

this.form = this.fb.group(
  {
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]]
  },
  { validators: passwordsMatchValidator('password', 'confirmPassword') }
);
```

#### Error Message
```html
<app-form-field
  [control]="form.get('confirmPassword')"
  [errorMessages]="{
    passwordMismatch: 'Las contraseñas no coinciden'
  }">
  <app-input type="password" formControlName="confirmPassword" />
</app-form-field>
```

---

## Auth Components

### Login Component

**Location:** `src/app/auth/login/login.ts`
**Route:** `/auth/login`

Componente de inicio de sesión con validación de formulario.

#### Features
- Reactive form con validación
- Campos: email, password, rememberMe (checkbox)
- Botón de inicio de sesión con Google (no funcional aún)
- Link de navegación a registro y recuperación de contraseña
- Mensajes de error en español

### Register Component

**Location:** `src/app/auth/register/register.ts`
**Route:** `/auth/register`

Componente de registro de usuario que cumple con los requisitos del API.

#### Features
- Reactive form con validaciones del API
- Campos: firstName, lastName, email, password
- Validación personalizada de contraseña con `passwordStrengthValidator()`
- Botón de registro con Google (no funcional aún)
- Link de navegación a login
- Mensajes de error en español

#### Form Fields
- **First Name**: Required, max 100 caracteres
- **Last Name**: Required, max 100 caracteres
- **Email**: Required, formato email válido
- **Password**: Required, min 8 caracteres, validación de fortaleza (mayúscula, minúscula, número)

#### API Integration (Pendiente)
El formulario está preparado para integrarse con el endpoint:
```
POST /auth/register
Body: { email, password, firstName, lastName }
Response: { accessToken, refreshToken, expiresIn }
```

### Forgot Password Component

**Location:** `src/app/auth/forgot-password/forgot-password.ts`
**Route:** `/auth/forgot-password`

Componente de recuperación de contraseña.

#### Features
- Reactive form con validación de email
- Campo: email
- Link de retorno a login
- Mensajes de error en español
- OnPush change detection strategy

#### Form Field
- **Email**: Required, formato email válido

#### API Integration (Pendiente)
El formulario está preparado para integrarse con el endpoint de recuperación de contraseña.

### Reset Password Component

**Location:** `src/app/auth/reset-password/reset-password.ts`
**Route:** `/auth/reset-password?token=<token>`

Componente para establecer una nueva contraseña usando un token de recuperación.

#### Features
- Reactive form con validación de contraseñas
- Campos: password, confirmPassword
- Validación de fortaleza de contraseña con `passwordStrengthValidator()`
- Validación de coincidencia de contraseñas con `passwordsMatchValidator()`
- Redirección automática a login si no hay token
- OnPush change detection strategy
- Signals para manejo de query params

#### Form Fields
- **Password**: Required, min 8 caracteres, validación de fortaleza (mayúscula, minúscula, número)
- **Confirm Password**: Required, debe coincidir con password

#### Query Parameters
- **token**: Required - Token de recuperación enviado por email

#### Behavior
- Si no se proporciona un token en la URL, redirige automáticamente a `/auth/login`
- Valida que ambas contraseñas coincidan antes de permitir el envío

#### API Integration (Pendiente)
El formulario está preparado para integrarse con el endpoint de reset de contraseña:
```
POST /auth/reset-password
Body: { token, password }
```

### Verify Email Component

**Location:** `src/app/auth/verify-email/verify-email.ts`
**Route:** `/auth/verify-email?token=<token>`

Verifica el email del usuario mediante token y permite reenviar el correo si el token expiró.

#### Features
- Verificación automática con token del query param
- Formulario de reenvío con `emailValidator()` personalizado
- **Silent Success Pattern** (OWASP ASVS 2.1.10) - siempre retorna éxito para prevenir enumeración de emails
- Rate limit: 3 solicitudes/hora por IP
- Redirección al dashboard después de verificación (2 segundos)

#### API Integration
```typescript
POST /auth/verify-email
Body: { token: string }

POST /auth/resend-verification-email
Body: { email: string }
Rate Limit: 3/hour per IP
```

#### Implementation Example
```typescript
// Form control con validador personalizado
emailControl = new FormControl('', [Validators.required, emailValidator()]);
```

```html
<app-form-field [control]="emailControl" [errorMessages]="{ email: 'Formato inválido' }">
  <app-input type="email" [formControl]="emailControl">
    <icon-email slot="prefix" />
  </app-input>
</app-form-field>

<app-button (buttonClick)="resendVerificationEmail()" [disabled]="emailControl.invalid">
  @if (resending()) { Enviando... } @else { Reenviar }
</app-button>
```

---

## Icons

### Available Icons
- `icon-email` - Email/at symbol
- `icon-lock` - Padlock
- `icon-lock-closed` - Closed padlock
- `icon-user` - User profile
- `icon-google` - Google logo
- `icon-money-circle` - Money/dollar symbol
- `icon-check` - Checkmark
- `icon-chart-bar` - Bar chart

### Icon Usage
```html
<icon-email class="h-5 w-5 text-slate-400" />
<icon-user [class]="'h-6 w-6 text-blue-600'" />
```

All icons accept a `class` input for styling (default: `'w-6 h-6'`)