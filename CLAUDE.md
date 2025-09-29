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
- **Override Strategy:** Use `!` prefix in Tailwind classes to override Material styles, only when necessary and for specific cases
  ```html
  <button mat-raised-button
          class="!bg-blue-600 !text-white hover:!bg-blue-700 !px-6 !py-3">
  ```
- **Theme Structure:**
  - `src/styles/theme/_material-theme.scss` - Material theme configuration with financial color palette
  - `src/styles/theme/_tailwind-theme.scss` - Custom CSS variables and utility classes
  - Consistent color variables shared between Material and Tailwind

**Financial Color Palette:**

*Primary - Azul Corporativo (Corporate Blue):*
- Purpose: Trust, stability, and main corporate actions
- Main color: `#1E40AF` (blue-800)
- Full spectrum: `#EFF6FF` (50) to `#1E3A8A` (900)
- Usage: Primary buttons, headers, brand elements

*Accent - Verde Financiero (Financial Green):*
- Purpose: Growth, profits, and positive financial indicators
- Main color: `#059669` (emerald-600)
- Full spectrum: `#ECFDF5` (50) to `#064E3B` (900)
- Usage: Success states, profit indicators, positive trends

*Warn - Rojo Alerta (Alert Red):*
- Purpose: Losses, warnings, and negative financial indicators
- Main color: `#DC2626` (red-600)
- Full spectrum: `#FEF2F2` (50) to `#7F1D1D` (900)
- Usage: Error states, loss indicators, critical warnings

*Secondary Colors:*
- **Azul Claro** `#3B82F6` (blue-500): Interactive elements, links
- **Amarillo Precaución** `#F59E0B` (amber-500): Important notifications
- **Gris Neutro** `#64748B` (slate-500): Secondary text, neutral UI elements

*Implementation:*
- **Material Theme:** Uses Angular Material 20's modern `@use` syntax with `mat.define-theme()` API
- **M3 Palette Structure:** Complete M3-compliant palette definitions with values from 0-100
- **Tailwind Variables:** CSS custom properties in `_tailwind-theme.css` (CSS format, not SCSS)
- **System Variables:** Theme uses Angular Material's system variables for better customization
- Both systems use identical color values for consistency

*Theme Configuration:*
- Located in `src/styles/theme/_material-theme.scss`
- Uses custom M3-compliant palette definitions with complete 0-100 tone ranges
- Primary palette: Financial blue (`#1E3A8A` to `#3B82F6`) for trust and stability
- Secondary palette: Financial green (`#064E3B` to `#10B981`) for growth indicators
- Tertiary palette: Financial amber (`#F59E0B` based) for warnings and highlights
- Error palette: Financial red (`#7F1D1D` to `#EF4444`) for losses and alerts
- Neutral palettes with subtle blue tinting for cohesive brand appearance
- Light and dark theme variants using `mat.define-theme()` with modern M3 API
- Typography configured with Inter font family and proper weight definitions

**Development Setup:**
- **ESLint:** Configured with Angular-specific rules and accessibility checks
- **Prettier:** Configured with custom rules (140 character line width)
- **Husky + lint-staged:** Pre-commit hooks run linting and formatting automatically
- **TypeScript:** Strict mode enabled with separate configs for app and specs
- **PWA Support:** Angular Service Worker configured for offline functionality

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

## UI Components

**Button Component (`src/app/shared/ui/button/button.ts`):**
- Unified button component with multiple variants for consistent styling
- **Selector:** `<app-button>`
- **Variants Available:**
  - `primary` - Azul sólido, variante por defecto para uso general (bg-blue-600)
  - `gradient` - Gradiente azul-verde para acciones destacadas (gradiente from-blue-600 to-emerald-600)
  - `secondary` - Fondo gris claro para acciones secundarias (bg-slate-100)
  - `outline` - Borde con fondo blanco para acciones terciarias y botones con iconos (border border-slate-300)
- **Props:**
  - `variant`: ButtonVariant (default: 'primary')
  - `size`: 'sm' | 'md' | 'lg' (default: 'md')
  - `type`: 'button' | 'submit' | 'reset' (default: 'button')
  - `disabled`: boolean (default: false)
  - `fullWidth`: boolean (default: false)
  - `buttonClick`: output event emitter
- **Uso:**
  ```html
  <app-button variant="gradient" [fullWidth]="true" type="submit">
    Texto del botón
  </app-button>
  ```
- **Estilos:** Usa clases de Tailwind CSS con efectos hover, focus, y transformaciones

**Input Component (`src/app/shared/ui/input/input.ts`):**
- Reusable input component with Control Value Accessor for Angular reactive forms
- **Selector:** `<app-input>`
- **Features:**
  - Complete Control Value Accessor implementation for seamless form integration
  - Content projection for prefix and suffix elements using `[slot="prefix"]` and `[slot="suffix"]`
  - Signal-based reactive state management with Angular 20 modern patterns
  - Comprehensive input attributes support (type, inputmode, validation, accessibility)
  - Built-in error state styling with Tailwind CSS classes
  - Automatic padding adjustment when prefix/suffix content is present
- **Input Properties:**
  - `type`: InputType ('text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search') - default: 'text'
  - `inputMode`: InputMode ('text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url')
  - `placeholder`: string - placeholder text
  - `disabled`: boolean - disable the input
  - `readonly`: boolean - make input read-only
  - `required`: boolean - mark as required field
  - `minLength`, `maxLength`: number - string length validation
  - `min`, `max`, `step`: number - numeric validation and increment
  - `pattern`: string - regex pattern validation
  - `autocomplete`: string - autocomplete attribute (default: 'off')
  - `id`, `name`: string - form identification
  - `ariaLabel`, `ariaDescribedBy`: string - accessibility attributes
- **Output Events:**
  - `inputChange`: string - emitted on value change
  - `inputBlur`: void - emitted on blur
  - `inputFocus`: void - emitted on focus
- **Computed Properties:**
  - `value()`: current input value
  - `touched()`: whether input has been touched
  - `focused()`: whether input is currently focused
  - `hasPrefix()`, `hasSuffix()`: content projection detection
- **Usage:**
  ```html
  <!-- Basic usage -->
  <app-input
    type="email"
    placeholder="Ingresa tu email"
    [formControl]="emailControl">
  </app-input>

  <!-- With prefix and suffix -->
  <app-input
    type="number"
    inputMode="decimal"
    placeholder="0.00"
    [formControl]="amountControl">
    <span slot="prefix" class="text-slate-500">$</span>
    <span slot="suffix" class="text-slate-500">USD</span>
  </app-input>

  <!-- With Material icon prefix -->
  <app-input
    type="text"
    placeholder="Buscar..."
    [formControl]="searchControl">
    <mat-icon slot="prefix" class="text-slate-400">search</mat-icon>
  </app-input>
  ```
- **Form Integration:**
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
- **Styling:** Uses Tailwind CSS with financial color palette, automatic error states, and responsive design

## PWA Configuration

**Progressive Web App Features:**
- **Service Worker:** Angular Service Worker (NGSW) configured for offline functionality
- **App Manifest:** Customized for "Expense Tracker" with financial branding
  - App name: "Expense Tracker" (short: "Expenses")
  - Theme color: `#1E3A8A` (corporate blue)
  - Background color: `#FFFFFF`
  - Display mode: `standalone`
  - Categories: finance, productivity, business
- **Caching Strategy:**
  - App shell: Prefetch strategy for immediate loading
  - Assets (icons, images): Lazy loading with prefetch updates
  - API calls: Freshness strategy with 1-hour cache and 10s timeout
- **Icons:** Complete icon set (72x72 to 512x512) for all device sizes
- **Build Requirement:** PWA features only work in production builds (`npm run build`)

**Files Added/Modified:**
- `ngsw-config.json` - Service worker configuration
- `public/manifest.webmanifest` - App manifest with financial theme
- `public/icons/` - Complete icon set for PWA
- `src/app/app.config.ts` - Service worker providers added
- `src/index.html` - Manifest link and theme color meta tags

## Development Guidelines

**Documentation Maintenance:** Always update this CLAUDE.md file with relevant information discovered during development, including new architectural decisions, important patterns, dependencies, or configuration changes.
- durante el desarrollo debes agregar a la documentacion informacion relevante para el que vayas obteniendo
- a partir de ahora, prioriza el uso de iconos de material con mat-icon, solo si no encuentras el icono adecuado, creas el componente del icono con svg
