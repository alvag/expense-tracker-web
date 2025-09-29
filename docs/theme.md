# Theme & Styling

Complete documentation for styling system, color palette, and theming configuration.

## Styling Setup

- **TailwindCSS** integrated for utility-first styling
- **Angular Material** included for UI components
- **SCSS** configured as the default style language
- Component styles use `.scss` files by default

---

## Hybrid Styling Strategy

Our application uses a hybrid approach combining Angular Material and Tailwind CSS for optimal development experience and component quality.

### Use Angular Material for:
Complex components with built-in logic:
- Tables (`mat-table`) - sorting, pagination, filtering
- Forms (`mat-form-field`, `mat-input`, `mat-select`) - validation, states
- Navigation (`mat-toolbar`, `mat-sidenav`, `mat-menu`)
- Modals (`mat-dialog`, `mat-snackbar`)
- Date/time pickers, steppers, autocomplete, chips

### Use Tailwind for:
Visual styling and simple elements:
- Basic buttons, cards, containers
- Layout, grids, spacing, colors, typography
- Hover/focus/active states
- Custom brand-specific components

### Override Strategy

Use `!` prefix in Tailwind classes to override Material styles, only when necessary and for specific cases:

```html
<button mat-raised-button
        class="!bg-blue-600 !text-white hover:!bg-blue-700 !px-6 !py-3">
```

### Theme Structure

- `src/styles/theme/_material-theme.scss` - Material theme configuration with financial color palette
- `src/styles/theme/_tailwind-theme.scss` - Custom CSS variables and utility classes
- Consistent color variables shared between Material and Tailwind

---

## Financial Color Palette

### Primary - Azul Corporativo (Corporate Blue)

**Purpose:** Trust, stability, and main corporate actions

- Main color: `#1E40AF` (blue-800)
- Full spectrum: `#EFF6FF` (50) to `#1E3A8A` (900)
- **Usage:** Primary buttons, headers, brand elements

### Accent - Verde Financiero (Financial Green)

**Purpose:** Growth, profits, and positive financial indicators

- Main color: `#059669` (emerald-600)
- Full spectrum: `#ECFDF5` (50) to `#064E3B` (900)
- **Usage:** Success states, profit indicators, positive trends

### Warn - Rojo Alerta (Alert Red)

**Purpose:** Losses, warnings, and negative financial indicators

- Main color: `#DC2626` (red-600)
- Full spectrum: `#FEF2F2` (50) to `#7F1D1D` (900)
- **Usage:** Error states, loss indicators, critical warnings

### Secondary Colors

- **Azul Claro** `#3B82F6` (blue-500): Interactive elements, links
- **Amarillo Precaución** `#F59E0B` (amber-500): Important notifications
- **Gris Neutro** `#64748B` (slate-500): Secondary text, neutral UI elements

---

## Implementation

### Material Theme

- Uses Angular Material 20's modern `@use` syntax with `mat.define-theme()` API
- M3 Palette Structure: Complete M3-compliant palette definitions with values from 0-100
- System Variables: Theme uses Angular Material's system variables for better customization

### Tailwind Variables

- CSS custom properties in `_tailwind-theme.css` (CSS format, not SCSS)
- Both systems use identical color values for consistency

---

## Theme Configuration

**Location:** `src/styles/theme/_material-theme.scss`

### Palette Structure

Uses custom M3-compliant palette definitions with complete 0-100 tone ranges:

- **Primary palette:** Financial blue (`#1E3A8A` to `#3B82F6`) for trust and stability
- **Secondary palette:** Financial green (`#064E3B` to `#10B981`) for growth indicators
- **Tertiary palette:** Financial amber (`#F59E0B` based) for warnings and highlights
- **Error palette:** Financial red (`#7F1D1D` to `#EF4444`) for losses and alerts
- **Neutral palettes:** Subtle blue tinting for cohesive brand appearance

### Theme Variants

- Light and dark theme variants using `mat.define-theme()` with modern M3 API
- Typography configured with Inter font family and proper weight definitions

---

## Usage Examples

### Tailwind Classes

```html
<!-- Primary button -->
<button class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">
  Primary Action
</button>

<!-- Success state -->
<div class="bg-emerald-50 border-emerald-600 text-emerald-800 p-4 rounded">
  Success message
</div>

<!-- Error state -->
<div class="bg-red-50 border-red-600 text-red-800 p-4 rounded">
  Error message
</div>
```

### Material Components

```html
<!-- Material button with theme colors -->
<button mat-raised-button color="primary">Primary</button>
<button mat-raised-button color="accent">Success</button>
<button mat-raised-button color="warn">Error</button>
```

### Hybrid Approach

```html
<!-- Material component with Tailwind styling -->
<mat-card class="!shadow-lg !rounded-xl p-6">
  <mat-card-header>
    <mat-card-title class="text-2xl font-bold text-blue-800">
      Financial Summary
    </mat-card-title>
  </mat-card-header>
  <mat-card-content class="mt-4 space-y-4">
    <!-- Content here -->
  </mat-card-content>
</mat-card>
```