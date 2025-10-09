# State Management

Sistema de gestión de estado global usando NgRx SignalStore para Angular 20.

## Overview

El proyecto utiliza **NgRx SignalStore** para manejar el estado global de la aplicación de manera reactiva, type-safe y con persistencia automática.

### ¿Por qué NgRx SignalStore?

- **Integración nativa** con Angular 20 signals
- **Lightweight**: ~10KB vs NgRx Store tradicional
- **Type-safe**: Soporte completo de TypeScript
- **Reactivo**: Basado en signals, no RxJS observables
- **Persistencia**: Integración con localStorage incluida

---

## Stores Disponibles

### AuthStore
Maneja el estado operacional de autenticación: `isAuthenticated`, `isRefreshing`, `refreshScheduled`, `nextRefreshAt`.

Ver sección [AuthStore](#authstore-1) para más detalles.

### UserStore
Maneja los datos del usuario autenticado y metadata de tokens.

Ver sección [UserStore](#userstore-1) para más detalles.

---

## AuthStore

### Propósito

Gestionar el estado operacional de la autenticación y el ciclo de vida del refresh de tokens.

### Separación de Concerns

**AuthStore** (operacional) vs **UserStore** (datos):
- **AuthStore**: Estado transitorio de autenticación (loading, refresh scheduling)
- **UserStore**: Datos persistentes del usuario y metadata de tokens (expiry, issued at)

Esta separación permite:
- Testing más simple (mock solo lo necesario)
- Estado claro y predecible
- Responsabilidades bien definidas

### Estructura del Estado

```typescript
interface AuthStoreState {
  isAuthenticated: boolean;       // ¿Usuario autenticado?
  isRefreshing: boolean;          // ¿Refresh en progreso?
  refreshScheduled: boolean;      // ¿Refresh programado?
  nextRefreshAt: number | null;   // Timestamp del próximo refresh
}
```

### API Pública

#### Computed Signals (Read-only)

| Signal | Tipo | Descripción |
|--------|------|-------------|
| `isAuthenticated()` | `Signal<boolean>` | true si usuario autenticado |
| `isRefreshing()` | `Signal<boolean>` | true si refresh en progreso |
| `refreshScheduled()` | `Signal<boolean>` | true si refresh programado |
| `nextRefreshAt()` | `Signal<number \| null>` | Timestamp del próximo refresh |
| `timeUntilRefresh()` | `Signal<number>` | Ms hasta próximo refresh |
| `canAttemptAuthActions()` | `Signal<boolean>` | false si refresh en progreso |

#### Métodos (Mutations)

**setAuthenticated(isAuthenticated: boolean)**
- Establece estado de autenticación
- Llamado después de login/logout

**setRefreshing(isRefreshing: boolean)**
- Marca inicio/fin de refresh
- Previene refreshes concurrentes

**scheduleRefresh(nextRefreshAt: number)**
- Programa próximo refresh automático
- Actualiza `nextRefreshAt` timestamp

**cancelRefresh()**
- Cancela refresh programado
- Limpia `nextRefreshAt`

**clearAuth()**
- Resetea todo el estado a initial
- Llamado en logout

---

## UserStore

### Propósito

Gestionar el estado del usuario autenticado y la metadata de autenticación a lo largo de toda la aplicación.

### Estructura del Estado

```typescript
interface AppState {
  user: User | null;
  auth: AuthState;
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'user';
  avatar?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  locale: string;
  timezone: string;
  preferences: UserPreferences;
  settings: UserSettings;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  tokenExpiry: number | null;
  tokenIssuedAt: number | null;
  refreshStatus: 'idle' | 'refreshing' | 'error';
  lastRefreshAttempt: number | null;
}
```

### API Pública

#### Computed Signals (Read-only)

| Signal | Tipo | Descripción |
|--------|------|-------------|
| `user()` | `Signal<User \| null>` | Usuario actual o null |
| `auth()` | `Signal<AuthState>` | Metadata de autenticación |
| `isAuthenticated()` | `Signal<boolean>` | true si user !== null |
| `fullName()` | `Signal<string>` | firstName + lastName |
| `initials()` | `Signal<string>` | Iniciales en mayúsculas |
| `displayName()` | `Signal<string>` | firstName o "Guest" |
| `currentTheme()` | `Signal<'light' \| 'dark'>` | Tema resuelto |
| `tokenExpiresIn()` | `Signal<number>` | Ms hasta expiración |
| `shouldRefreshToken()` | `Signal<boolean>` | true si <5min restantes |

#### Métodos (Mutations)

**setUser(user: User, tokenExpiry: number)**
- Establece usuario y metadata de token después de login exitoso
- Persiste en localStorage automáticamente

**clearUser()**
- Limpia usuario y resetea auth state
- Llamado en logout

**updateUser(updates: Partial<User>)**
- Merge de actualizaciones parciales del usuario
- Útil para actualizaciones de perfil

**updateTokenMetadata(tokenExpiry: number)**
- Actualiza solo metadata de token después de refresh
- No afecta los datos del usuario

**setRefreshStatus(status: 'idle' | 'refreshing' | 'error')**
- Actualiza estado del proceso de refresh de token

**updatePreferences(preferences: Partial<UserPreferences>)**
- Actualiza preferencias del usuario (tema, idioma, etc.)

**updateSettings(settings: Partial<UserSettings>)**
- Actualiza configuración del usuario (2FA, timeout, etc.)

---

## Uso en Componentes

### Inyección de Stores

```typescript
import { Component, inject } from '@angular/core';
import { UserStore, AuthStore } from '@core/store';

export class MyComponent {
  readonly userStore = inject(UserStore);
  readonly authStore = inject(AuthStore);
}
```

### Acceso a Estado de Usuario

```typescript
// En template
<h1>{{ userStore.fullName() }}</h1>
<p>{{ userStore.user()?.email }}</p>

@if (userStore.isAuthenticated()) {
  <div>Contenido autenticado</div>
}

// En clase
ngOnInit() {
  console.log('User:', this.userStore.user());
  console.log('Is authenticated:', this.userStore.isAuthenticated());
}
```

### Acceso a Estado de Auth

```typescript
// Verificar si puede hacer requests
@if (authStore.canAttemptAuthActions()) {
  <button (click)="saveData()">Guardar</button>
} @else {
  <p>Actualizando sesión...</p>
}

// Mostrar tiempo hasta refresh
<p>Token refresh en {{ authStore.timeUntilRefresh() / 1000 }}s</p>
```

### Computed Derivados

```typescript
export class DashboardComponent {
  readonly store = inject(UserStore);

  // Crear computed basado en store
  greeting = computed(() => {
    const time = new Date().getHours();
    const name = this.store.displayName();
    return time < 12 ? `Good morning, ${name}!` : `Hello, ${name}!`;
  });
}
```

### Actualización de Estado

```typescript
// Actualizar preferencias
toggleTheme() {
  const currentTheme = this.store.user()?.preferences.theme;
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  this.store.updatePreferences({ theme: newTheme });
}

// Actualizar configuración
enable2FA() {
  this.store.updateSettings({ twoFactorEnabled: true });
}

// Actualizar perfil completo
updateProfile(firstName: string, lastName: string) {
  this.store.updateUser({ firstName, lastName });
}
```

---

## Integración con AuthService

El UserStore está completamente integrado con el flujo de autenticación:

### Login Flow

```typescript
// AuthService.login()
login(data: LoginRequest) {
  return this.http.post('/auth/login', data).pipe(
    tap(response => {
      this.saveTokens(response.data);

      // Calcular expiry y fetch profile
      const tokenExpiry = this.calculateTokenExpiry(response.data.expiresIn);
      this.fetchAndSetUserProfile(tokenExpiry);
    })
  );
}

private fetchAndSetUserProfile(tokenExpiry: number) {
  this.http.get<User>('/users/profile').subscribe({
    next: (user) => this.userStore.setUser(user, tokenExpiry)
  });
}
```

### Logout Flow

```typescript
// AuthService.logout()
logout() {
  return this.http.post('/auth/logout', {}).pipe(
    tap(() => {
      this.clearTokens();
      this.userStore.clearUser(); // Limpia store
      this.router.navigate(['/auth/login']);
    })
  );
}
```

### Token Refresh Flow

```typescript
// AuthService.refreshToken()
refreshToken() {
  this.userStore.setRefreshStatus('refreshing');

  return this.http.post('/auth/refresh', { refreshToken }).pipe(
    tap(response => {
      this.saveTokens(response.data);
      const tokenExpiry = this.calculateTokenExpiry(response.data.expiresIn);
      this.userStore.updateTokenMetadata(tokenExpiry);
    }),
    catchError(error => {
      this.userStore.clearUser();
      this.userStore.setRefreshStatus('error');
      throw error;
    })
  );
}
```

---

## Persistencia

### Configuración

- **Storage**: localStorage
- **Key**: `'userStore'`
- **Campos excluidos**: `refreshStatus`, `lastRefreshAttempt` (estado transitorio)

### Comportamiento

1. **Auto-save**: Cada cambio de estado se persiste automáticamente
2. **Auto-load**: Al iniciar la app, el estado se hidrata desde localStorage
3. **Manejo de errores**: Si localStorage falla, la app funciona con estado en memoria

### Ejemplo de Estado Persistido

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "preferences": {
      "theme": "dark"
    }
  },
  "auth": {
    "tokenExpiry": 1699999999999,
    "tokenIssuedAt": 1699999999000
  }
}
```

---

## Testing

### Unit Tests del Store

```typescript
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { UserStore } from '@core/store';

describe('UserStore', () => {
  let store: InstanceType<typeof UserStore>;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        UserStore
      ]
    });

    store = TestBed.inject(UserStore);
  });

  it('should initialize with null user', () => {
    expect(store.user()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
  });

  it('should set user correctly', () => {
    const mockUser: User = { /* ... */ };
    store.setUser(mockUser, Date.now() + 60000);

    expect(store.user()).toEqual(mockUser);
    expect(store.isAuthenticated()).toBe(true);
  });
});
```

### Integration Tests

Ver `src/app/core/services/auth.service.spec.ts` para ejemplos de tests de integración entre AuthService y UserStore.

---

## Best Practices

### ✅ DO

- Inject store como `readonly`
- Usar computed signals para valores derivados
- Llamar métodos del store solo en respuesta a acciones del usuario o eventos
- Mantener actualizaciones de estado simples y predecibles

### ❌ DON'T

- Mutar directamente el objeto user: `store.user().firstName = 'x'` ❌
- Almacenar tokens en el store (usar AuthService)
- Llamar métodos del store dentro de computed signals
- Crear múltiples instancias del store

### Ejemplo Correcto

```typescript
// ✅ Correcto
const user = this.store.user();
if (user) {
  this.store.updateUser({ firstName: 'Jane' });
}

// ❌ Incorrecto
this.store.user()!.firstName = 'Jane';
```

---

## Arquitectura de Stores

### Principios de Diseño

1. **Separación de concerns**: Cada store tiene una responsabilidad única
2. **No cross-dependencies**: Los stores no se inyectan entre sí
3. **Services coordinan**: AuthService coordina AuthStore + UserStore
4. **Estado mínimo**: Solo datos que necesitan ser reactivos

### Diagrama de Flujo

```
┌─────────────────┐         ┌──────────────────┐
│   AuthStore     │         │    UserStore     │
│  (operacional)  │         │  (datos usuario) │
├─────────────────┤         ├──────────────────┤
│ isAuthenticated │         │ user             │
│ isRefreshing    │         │ auth.tokenExpiry │
│ refreshScheduled│         │ auth.refreshStatus│
│ nextRefreshAt   │         │ ...              │
└────────┬────────┘         └────────┬─────────┘
         │                           │
         └──────────┬────────────────┘
                    ▼
         ┌────────────────────┐
         │    AuthService     │
         │  (coordinador)     │
         ├────────────────────┤
         │ login()            │
         │ logout()           │
         │ refreshToken()     │
         └──────────┬─────────┘
                    │
         ┌──────────▼──────────────┐
         │ TokenRefreshService     │
         │ (programador)           │
         ├─────────────────────────┤
         │ scheduleTokenRefresh()  │
         └─────────────────────────┘
```

### Extensión Futura

En el futuro se pueden agregar stores adicionales:

- **ExpenseStore**: Estado de gastos y categorías
- **BudgetStore**: Estado de presupuestos
- **NotificationsStore**: Estado de notificaciones

Cada store debe:
- Seguir el mismo patrón de NgRx SignalStore
- Tener su propia responsabilidad única
- Ser independiente (no acceder a otros stores directamente)
- Incluir tests comprehensivos

---

**Última actualización**: 2025-10-09
**Versión**: @ngrx/signals v20.0.1
