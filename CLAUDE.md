# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**📚 Detailed Documentation:** See the `/docs` folder for comprehensive documentation on:
- [UI Components](docs/components.md) - Button, Input, Form Field, Field Error
- [Architecture](docs/architecture.md) - Angular setup, best practices, PWA
- [Theme & Styling](docs/theme.md) - Color palette, Tailwind, Material
- [Authentication](docs/authentication.md) - Token management, refresh strategy, security
- [State Management](docs/state-management.md) - NgRx SignalStore, UserStore API, patterns

---

## Development Commands

**Development Server:**
```bash
npm start          # Start development server (ng serve)
ng serve           # Alternative command
```

**Test User:**
```
Email: alva85@gmail.com
Password: Test123456
```

**Building:**
```bash
npm run build      # Production build
ng build           # Alternative command
```

**Testing:**
```bash
npm test           # Run unit tests with Karma
ng test            # Alternative command
```

**Linting & Formatting:**
```bash
npm run lint           # Run ESLint
npm run lint:fix       # Run ESLint with auto-fix
npm run prettier       # Format all source files
npm run prettier:check # Check formatting without modifying
```

**Code Generation:**
```bash
ng generate component component-name    # Generate new component
ng generate service service-name        # Generate new service
ng generate --help                      # List all available schematics
```

---

## Quick Reference

### Angular Version
Angular 20 with standalone components, zoneless change detection, and signal-based state management.

### Key Technologies
- **Framework:** Angular 20 (standalone components, signals)
- **Styling:** Tailwind CSS + Angular Material (hybrid approach)
- **Forms:** Reactive Forms with custom components
- **State:** NgRx SignalStore + Angular Signals
- **PWA:** Service Worker configured

### Project Structure
```
src/app/
├── auth/              # Authentication features
├── core/
│   ├── models/       # Data models & types (with barrel export)
│   ├── services/     # Core services
│   ├── guards/       # Route guards
│   ├── interceptors/ # HTTP interceptors
│   └── store/        # Global state (UserStore with barrel export)
├── shared/
│   ├── ui/           # Reusable UI components (with barrel export)
│   ├── icons/        # Custom SVG icon components (with barrel export)
│   └── validators/   # Custom form validators (with barrel export)
├── app.ts            # Root component
├── app.config.ts     # App configuration
└── app.routes.ts     # Route definitions
```

---

## Important Best Practices

### Component Development
- ✅ Always use standalone components (no NgModules)
- ✅ Do NOT set `standalone: true` - it's the default
- ✅ Use `input()` and `output()` functions instead of decorators
- ✅ Use signals for state management
- ✅ Set `changeDetection: ChangeDetectionStrategy.OnPush`

### Template Syntax
- ✅ Use native control flow: `@if`, `@for`, `@switch`
- ❌ Do NOT use `*ngIf`, `*ngFor`, `*ngSwitch`
- ❌ Do NOT use `ngClass` - use `class` bindings
- ❌ Do NOT use `ngStyle` - use `style` bindings

### Forms
- ✅ Prefer Reactive Forms
- ✅ Use custom `app-input` component (has built-in labels and error detection)
- ✅ Wrap with `app-form-field` for errors and spacing
- ✅ Required detection is automatic from FormControl validators

### Styling
- ✅ Use Tailwind for layout, spacing, colors, simple elements
- ✅ Use Angular Material for complex components (tables, modals, pickers)
- ✅ Use `!` prefix to override Material styles when needed
- ✅ Follow financial color palette (see [docs/theme.md](docs/theme.md))

### Services & Dependency Injection
- ✅ Use `providedIn: 'root'` for singleton services
- ✅ Use `inject()` function instead of constructor injection

### Icons
- ✅ Prioritize Material icons with `mat-icon`
- ⚠️ Only create custom SVG components if Material icon unavailable

### Imports
- ✅ Use TypeScript path aliases for cleaner imports:
  - `@shared/*` → `src/app/shared/*`
  - `@core/*` → `src/app/core/*`
  - `@auth/*` → `src/app/auth/*`
  - `@app/*` → `src/app/*`
- ✅ Use barrel files (index.ts) for grouped exports:
  - `@shared/icons` → all icon components
  - `@shared/ui` → all UI components
  - `@shared/validators` → all validators
  - `@core/models` → all data models and types
  - `@core/store` → UserStore
- ❌ Avoid relative imports (`../../`) - use path aliases instead

---

## Documentation Maintenance

**Always update documentation when:**
- Adding new components or features
- Making architectural decisions
- Changing project configuration
- Discovering useful patterns

**Update the appropriate file:**
- Component docs → [docs/components.md](docs/components.md)
- Architecture changes → [docs/architecture.md](docs/architecture.md)
- Styling/theming → [docs/theme.md](docs/theme.md)

---

## Quick Component Examples

### Import Example
```typescript
// Using path aliases and barrel files
import { IconEmail, IconLock } from '@shared/icons';
import { ButtonComponent, InputComponent, FormField } from '@shared/ui';
import { emailValidator, passwordStrengthValidator } from '@shared/validators';
import { AuthService } from '@core/services/auth.service';
import { UserStore } from '@core/store';
import { LoginRequest, LoginResponse, User } from '@core/models';
```

### Button
```html
<app-button variant="gradient" [fullWidth]="true" type="submit">
  Submit
</app-button>
```

### Input with Form Field
```html
<app-form-field
  [control]="form.get('email')"
  [errorMessages]="{
    required: 'Email is required',
    email: 'Invalid email format'
  }">
  <app-input
    label="Email"
    type="email"
    fieldId="email"
    formControlName="email">
    <icon-email slot="prefix" class="h-5 w-5 text-slate-400" />
  </app-input>
</app-form-field>
```

**Note:** Required asterisk (*) is auto-detected from `Validators.required` - no need to pass `[required]="true"`.

### UserStore Usage

```typescript
import { Component, inject, computed } from '@angular/core';
import { UserStore } from '@core/store';

@Component({
  selector: 'app-dashboard',
  template: `
    @if (store.isAuthenticated()) {
      <div class="user-info">
        <h2>{{ store.fullName() }}</h2>
        <p>{{ store.user()?.email }}</p>
        <span class="avatar">{{ store.initials() }}</span>
      </div>
    }
  `
})
export class DashboardComponent {
  readonly store = inject(UserStore);

  // Computed derivado del store
  greeting = computed(() =>
    `Welcome, ${this.store.displayName()}!`
  );

  // Actualizar preferencias
  toggleTheme() {
    const newTheme = this.store.currentTheme() === 'light' ? 'dark' : 'light';
    this.store.updatePreferences({ theme: newTheme });
  }
}
```

---

## Global Instructions

### From User's Global CLAUDE.md
- Cuando hayan cambios relevantes durante el desarrollo, actualiza la documentación **/docs**

### Code Generation Rules
- Do what has been asked; nothing more, nothing less
- NEVER create files unless absolutely necessary
- ALWAYS prefer editing existing files
- NEVER proactively create documentation files unless explicitly requested
- usa archivos de barril cuando consideres necesario
- No es necesario que escribas tanto en la documentacion, solo incluye informacion relevante, de lo contrario los archivos seran demasiado grandes
- Si los archivos de documentacion pasan de 500 lineas, dividelo en documentos mas pequeños por secciones, si es necesario creas directorios y los referencias en el documento principal.
- Al finalizar tareas criticas o cuando consideres relevante ejecuta: npm test -- --browsers=ChromeHeadless --watch=false
