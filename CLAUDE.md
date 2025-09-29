# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**📚 Detailed Documentation:** See the `/docs` folder for comprehensive documentation on:
- [UI Components](docs/components.md) - Button, Input, Form Field, Field Error
- [Architecture](docs/architecture.md) - Angular setup, best practices, PWA
- [Theme & Styling](docs/theme.md) - Color palette, Tailwind, Material

---

## Development Commands

**Development Server:**
```bash
npm start          # Start development server (ng serve)
ng serve           # Alternative command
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
- **State:** Angular Signals
- **PWA:** Service Worker configured

### Project Structure
```
src/app/
├── auth/              # Authentication features
├── shared/
│   ├── ui/           # Reusable UI components
│   └── icons/        # Custom SVG icon components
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

---

## Global Instructions

### From User's Global CLAUDE.md
- Cuando hayan cambios relevantes durante el desarrollo, actualiza la documentación

### Code Generation Rules
- Do what has been asked; nothing more, nothing less
- NEVER create files unless absolutely necessary
- ALWAYS prefer editing existing files
- NEVER proactively create documentation files unless explicitly requested