# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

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

## Architecture Overview

**Angular Version:** Angular 20 with modern standalone components architecture

**Key Architectural Decisions:**
- **Standalone Components:** Uses Angular's modern standalone component architecture without NgModules
- **Zoneless Change Detection:** Configured with `provideZonelessChangeDetection()` for better performance
- **Signal-based State:** Uses Angular signals for reactive state management
- **Router-first Design:** App structure centers around `RouterOutlet` with route-based architecture

**Project Structure:**
- `src/app/app.ts` - Root standalone component with signal-based state
- `src/app/app.config.ts` - Application configuration with providers
- `src/app/app.routes.ts` - Route configuration (currently empty)
- `src/main.ts` - Bootstrap application using `bootstrapApplication()`

**Styling Setup:**
- **TailwindCSS** integrated for utility-first styling
- **Angular Material** included for UI components
- **SCSS** configured as the default style language
- Component styles use `.scss` files by default

**Hybrid Styling Strategy (Angular Material + Tailwind):**
- **Use Angular Material for:** Complex components with built-in logic
  - Tables (`mat-table`) - sorting, pagination, filtering
  - Forms (`mat-form-field`, `mat-input`, `mat-select`) - validation, states
  - Navigation (`mat-toolbar`, `mat-sidenav`, `mat-menu`)
  - Modals (`mat-dialog`, `mat-snackbar`)
  - Date/time pickers, steppers, autocomplete, chips
- **Use Tailwind for:** Visual styling and simple elements
  - Basic buttons, cards, containers
  - Layout, grids, spacing, colors, typography
  - Hover/focus/active states
  - Custom brand-specific components
- **Override Strategy:** Use `!` prefix in Tailwind classes to override Material styles
  ```html
  <button mat-raised-button
          class="!bg-blue-600 !text-white hover:!bg-blue-700 !px-6 !py-3">
  ```

**Development Setup:**
- **ESLint:** Configured with Angular-specific rules and accessibility checks
- **Prettier:** Configured with custom rules (140 character line width)
- **Husky + lint-staged:** Pre-commit hooks run linting and formatting automatically
- **TypeScript:** Strict mode enabled with separate configs for app and specs

## Code Quality Tools

The project enforces code quality through:
- ESLint with Angular, TypeScript, and accessibility rules
- Prettier with Angular template parser support
- Pre-commit hooks that automatically fix and format staged files
- Comprehensive TypeScript configuration with strict mode

## Angular Best Practices

**TypeScript Guidelines:**
- Use strict type checking (already configured)
- Prefer type inference when the type is obvious
- Avoid `any` type; use `unknown` when type is uncertain

**Component Architecture:**
- Always use standalone components (no NgModules)
- Do NOT set `standalone: true` - it's the default in modern Angular
- Keep components small and focused on single responsibility
- Use `input()` and `output()` functions instead of decorators
- Set `changeDetection: ChangeDetectionStrategy.OnPush`
- Prefer inline templates for small components

**State Management with Signals:**
- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate()` - use `update()` or `set()` instead

**Templates:**
- Keep templates simple, avoid complex logic
- Use native control flow: `@if`, `@for`, `@switch` instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use async pipe for observables
- Do NOT use `ngClass` - use `class` bindings instead
- Do NOT use `ngStyle` - use `style` bindings instead

**Forms:**
- Prefer Reactive Forms over Template-driven forms
- Use Angular Material form components with Tailwind styling

**Services:**
- Design services around single responsibility
- Use `providedIn: 'root'` for singleton services
- Use `inject()` function instead of constructor injection

**Host Bindings:**
- Do NOT use `@HostBinding` and `@HostListener` decorators
- Put host bindings inside the `host` object of component/directive decorator

**Images:**
- Use `NgOptimizedImage` for all static images
- Note: `NgOptimizedImage` doesn't work with inline base64 images

**Routing:**
- Implement lazy loading for feature routes
- Use route-based architecture with RouterOutlet

## Development Guidelines

**Documentation Maintenance:** Always update this CLAUDE.md file with relevant information discovered during development, including new architectural decisions, important patterns, dependencies, or configuration changes.
- durante el desarrollo debes agregar a la documentacion informacion relevante para el que vayas obteniendo