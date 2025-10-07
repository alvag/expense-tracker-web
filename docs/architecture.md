# Architecture

Complete architectural documentation for the Expense Tracker application.

## Overview

**Angular Version:** Angular 20 with modern standalone components architecture

### Key Architectural Decisions

- **Standalone Components:** Uses Angular's modern standalone component architecture without NgModules
- **Zoneless Change Detection:** Configured with `provideZonelessChangeDetection()` for better performance
- **Signal-based State:** Uses Angular signals for reactive state management
- **Router-first Design:** App structure centers around `RouterOutlet` with route-based architecture

### Project Structure

- `src/app/app.ts` - Root standalone component with signal-based state
- `src/app/app.config.ts` - Application configuration with providers
- `src/app/app.routes.ts` - Main route configuration with lazy loading
- `src/main.ts` - Bootstrap application using `bootstrapApplication()`

#### Auth Module Structure

```
src/app/auth/
├── auth.routes.ts       # Auth module routes (lazy loaded)
├── auth-layout/         # Auth pages container with background
├── login/               # User login page
├── register/            # User registration with Google OAuth
├── forgot-password/     # Password recovery request
├── reset-password/      # Password reset with token
└── verify-email/        # Email verification with token
```

**Routes:**
- `/auth/login` - User authentication with "Remember Me" functionality
- `/auth/register` - New user registration
- `/auth/forgot-password` - Request password reset
- `/auth/reset-password?token=xxx` - Reset password with token
- `/auth/verify-email?token=xxx` - Verify email with token (redirects to dashboard on success)

**Authentication Features:**
- JWT-based authentication with access and refresh tokens
- "Remember Me" functionality:
  - **Unchecked:** Tokens stored in `sessionStorage` (7-day refresh token), session ends on browser close
  - **Checked:** Tokens stored in `localStorage` (30-day refresh token), session persists across browser restarts
- Token rotation on refresh for enhanced security
- Account lockout after failed login attempts
- Email verification required for account activation

---

## Angular Best Practices

### TypeScript Guidelines

- Use strict type checking (already configured)
- Prefer type inference when the type is obvious
- Avoid `any` type; use `unknown` when type is uncertain

### Component Architecture

- Always use standalone components (no NgModules)
- Do NOT set `standalone: true` - it's the default in modern Angular
- Keep components small and focused on single responsibility
- Use `input()` and `output()` functions instead of decorators
- Set `changeDetection: ChangeDetectionStrategy.OnPush`
- Prefer inline templates for small components

### State Management with Signals

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate()` - use `update()` or `set()` instead

### Templates

- Keep templates simple, avoid complex logic
- Use native control flow: `@if`, `@for`, `@switch` instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use async pipe for observables
- Do NOT use `ngClass` - use `class` bindings instead
- Do NOT use `ngStyle` - use `style` bindings instead

### Forms

- Prefer Reactive Forms over Template-driven forms
- Use Angular Material form components with Tailwind styling

### Services

- Design services around single responsibility
- Use `providedIn: 'root'` for singleton services
- Use `inject()` function instead of constructor injection

**Core Services:**
- `AuthService` - Authentication and JWT token management (integrado con UserStore)
- `StorageService` - Dynamic storage (localStorage/sessionStorage) based on "Remember Me" preference
- `UserStore` - Global state management con NgRx SignalStore (user data + auth metadata)

---

## State Management

### NgRx SignalStore

El proyecto usa **NgRx SignalStore** para gestión de estado global reactivo basado en Angular signals.

**Ventajas:**
- Integración nativa con Angular 20 signals
- Lightweight (~10KB) comparado con NgRx Store tradicional
- Type-safe con excelente soporte TypeScript
- Persistencia automática en localStorage

### UserStore

**Propósito:** Gestionar estado de usuario autenticado y metadata de autenticación.

**Estado:**
```typescript
interface AppState {
  user: User | null;        // Perfil completo del usuario
  auth: AuthState;          // Metadata de autenticación
}
```

**Computed Signals:**
- `isAuthenticated()` - true si user !== null
- `fullName()` - firstName + lastName
- `initials()` - Iniciales en mayúsculas
- `displayName()` - firstName o "Guest"
- `currentTheme()` - Resuelve "auto" a preferencia del sistema
- `tokenExpiresIn()` - Milisegundos hasta expiración
- `shouldRefreshToken()` - true si <5min restantes

**Métodos:**
- `setUser(user, tokenExpiry)` - Establece usuario y metadata de token
- `clearUser()` - Limpia usuario y resetea auth state
- `updateUser(updates)` - Merge de actualizaciones parciales
- `updateTokenMetadata(tokenExpiry)` - Actualiza solo metadata de token
- `setRefreshStatus(status)` - Actualiza estado de refresh
- `updatePreferences(preferences)` - Actualiza preferencias del usuario
- `updateSettings(settings)` - Actualiza configuración del usuario

**Persistencia:**
- Clave: `userStore` en localStorage
- Excluye: `refreshStatus`, `lastRefreshAttempt` (estado transitorio)
- Auto-hidrata al inicializar la aplicación

**Uso en Componentes:**
```typescript
import { UserStore } from '@core/store';

export class DashboardComponent {
  readonly store = inject(UserStore);

  // Acceso a estado
  userName = computed(() => this.store.fullName());

  // Actualización
  toggleTheme() {
    const newTheme = this.store.currentTheme() === 'light' ? 'dark' : 'light';
    this.store.updatePreferences({ theme: newTheme });
  }
}
```

**Integración con AuthService:**
- `login()` → Fetches user profile → `store.setUser()`
- `logout()` → Revokes tokens → `store.clearUser()`
- `refreshToken()` → Updates tokens → `store.updateTokenMetadata()`
- Token refresh errors → `store.clearUser()` + `store.setRefreshStatus('error')`

**Testing:**
Ver `src/app/core/store/user.store.spec.ts` para ejemplos de testing del store.

### Host Bindings

- Do NOT use `@HostBinding` and `@HostListener` decorators
- Put host bindings inside the `host` object of component/directive decorator

### Images

- Use `NgOptimizedImage` for all static images
- Note: `NgOptimizedImage` doesn't work with inline base64 images

### Routing

- Implement lazy loading for feature routes with `loadChildren`
- Use route-based architecture with RouterOutlet
- Organize routes by feature modules (e.g., `auth.routes.ts` for auth module)
- Use query params for token-based flows (reset password, email verification)
- Implement navigation guards and redirects for token validation

**Route Organization Pattern:**
```typescript
// Main routes (app.routes.ts)
{
  path: 'feature',
  loadComponent: () => import('./feature/layout').then(m => m.Layout),
  loadChildren: () => import('./feature/feature.routes').then(m => m.featureRoutes)
}

// Feature routes (feature.routes.ts)
export const featureRoutes: Routes = [...]
```

---

## Code Quality Tools

The project enforces code quality through:

- ESLint with Angular, TypeScript, and accessibility rules
- Prettier with Angular template parser support
- Pre-commit hooks that automatically fix and format staged files
- Comprehensive TypeScript configuration with strict mode

---

## PWA Configuration

### Progressive Web App Features

- **Service Worker:** Angular Service Worker (NGSW) configured for offline functionality
- **App Manifest:** Customized for "Expense Tracker" with financial branding
  - App name: "Expense Tracker" (short: "Expenses")
  - Theme color: `#1E3A8A` (corporate blue)
  - Background color: `#FFFFFF`
  - Display mode: `standalone`
  - Categories: finance, productivity, business

### Caching Strategy

- App shell: Prefetch strategy for immediate loading
- Assets (icons, images): Lazy loading with prefetch updates
- API calls: Freshness strategy with 1-hour cache and 10s timeout

### Icons

Complete icon set (72x72 to 512x512) for all device sizes

### Build Requirement

PWA features only work in production builds (`npm run build`)

### Files Added/Modified

- `ngsw-config.json` - Service worker configuration
- `public/manifest.webmanifest` - App manifest with financial theme
- `public/icons/` - Complete icon set for PWA
- `src/app/app.config.ts` - Service worker providers added
- `src/index.html` - Manifest link and theme color meta tags

---

## Development Guidelines

**Documentation Maintenance:** Always update relevant documentation files in the `docs/` folder when:
- Adding new architectural decisions or patterns
- Introducing new dependencies or configuration
- Making important changes to project structure
- Discovering useful patterns during development

**Icon Usage:** Prioritize using Material icons with `mat-icon`. Only create custom SVG icon components if the appropriate Material icon is not available.