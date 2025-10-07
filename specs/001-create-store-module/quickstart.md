# Quickstart Guide: Using the User Store

**Feature**: Global State Management Store
**Audience**: Developers integrating the UserStore into components
**Date**: 2025-10-07

---

## 📦 Installation

### 1. Install Dependencies

```bash
npm install @ngrx/signals @larscom/ngrx-signals-storage
```

### 2. Verify TypeScript Paths

Ensure `tsconfig.json` includes path aliases:

```json
{
  "compilerOptions": {
    "paths": {
      "@core/*": ["src/app/core/*"],
      "@shared/*": ["src/app/shared/*"]
    }
  }
}
```

---

## 🚀 Basic Usage

### Injecting the Store

```typescript
import { Component, inject } from '@angular/core';
import { UserStore } from '@core/store';

@Component({
  selector: 'app-dashboard',
  template: `
    <h1>Welcome, {{ store.fullName() }}!</h1>
  `
})
export class DashboardComponent {
  // Inject the store (globally provided)
  readonly store = inject(UserStore);
}
```

### Accessing User Data

```typescript
@Component({
  template: `
    @if (store.isAuthenticated()) {
      <div class="user-info">
        <h2>{{ store.fullName() }}</h2>
        <p>{{ store.user()?.email }}</p>
        <span class="avatar">{{ store.initials() }}</span>
      </div>
    } @else {
      <p>Please log in</p>
    }
  `
})
export class UserProfileComponent {
  readonly store = inject(UserStore);
}
```

### Updating User Data

```typescript
@Component({
  template: `
    <button (click)="toggleTheme()">
      Toggle Theme (Current: {{ store.currentTheme() }})
    </button>
  `
})
export class ThemeSwitcherComponent {
  readonly store = inject(UserStore);

  toggleTheme() {
    const currentTheme = this.store.user()?.preferences.theme;
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    this.store.updatePreferences({ theme: newTheme });
  }
}
```

---

## 🔐 Authentication Integration

### Login Flow

```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private store = inject(UserStore);

  async login(email: string, password: string): Promise<void> {
    // 1. Call backend API
    const response = await firstValueFrom(
      this.http.post<AuthResponse>('/api/auth/login', { email, password })
    );

    // 2. Store tokens securely (not in store!)
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);

    // 3. Fetch user profile
    const user = await firstValueFrom(
      this.http.get<User>('/api/auth/profile')
    );

    // 4. Calculate token expiry
    const expiryMs = Date.now() + (15 * 60 * 1000); // 15 minutes

    // 5. Update store with user and token metadata
    this.store.setUser(user, expiryMs);
  }
}
```

### Logout Flow

```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private store = inject(UserStore);

  async logout(): Promise<void> {
    try {
      // 1. Call backend to revoke tokens
      await firstValueFrom(
        this.http.post('/api/auth/logout', {})
      );
    } finally {
      // 2. Clear tokens from localStorage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');

      // 3. Clear user from store
      this.store.clearUser();
    }
  }
}
```

### Token Refresh with Store Integration

```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private store = inject(UserStore);

  constructor() {
    // Automatically refresh token when needed
    effect(() => {
      if (this.store.shouldRefreshToken()) {
        this.refreshToken();
      }
    });
  }

  private async refreshToken(): Promise<void> {
    // 1. Mark refresh as in progress
    this.store.setRefreshStatus('refreshing');

    try {
      // 2. Get refresh token from localStorage
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      // 3. Call refresh endpoint
      const response = await firstValueFrom(
        this.http.post<AuthResponse>('/api/auth/refresh', { refreshToken })
      );

      // 4. Update tokens in localStorage
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);

      // 5. Calculate new expiry and update store metadata
      const expiryMs = Date.now() + (15 * 60 * 1000); // 15 minutes
      this.store.updateTokenMetadata(expiryMs);

    } catch (error) {
      // 6. Mark refresh as failed
      this.store.setRefreshStatus('error');

      // 7. If refresh fails, logout user
      await this.logout();
      throw error;
    }
  }
}
```

---

## 🎨 UI Integration Patterns

### Theme Management

```typescript
@Component({
  selector: 'app-root',
  template: `
    <body [class.dark-mode]="store.currentTheme() === 'dark'">
      <router-outlet />
    </body>
  `
})
export class AppComponent {
  readonly store = inject(UserStore);

  constructor() {
    // Apply theme on load
    effect(() => {
      const theme = this.store.currentTheme();
      document.body.classList.toggle('dark-mode', theme === 'dark');
    });
  }
}
```

### Language/Locale Integration

```typescript
@Component({
  selector: 'app-settings',
  template: `
    <select [value]="store.user()?.preferences.language" (change)="changeLanguage($event)">
      <option value="en">English</option>
      <option value="es">Español</option>
      <option value="fr">Français</option>
    </select>
  `
})
export class SettingsComponent {
  readonly store = inject(UserStore);
  private translateService = inject(TranslateService);

  changeLanguage(event: Event) {
    const language = (event.target as HTMLSelectElement).value;

    // Update store
    this.store.updatePreferences({ language });

    // Update translation service
    this.translateService.use(language);
  }
}
```

### Conditional Rendering by Role

```typescript
@Component({
  template: `
    @if (store.user()?.role === 'admin') {
      <div class="admin-panel">
        <h2>Admin Panel</h2>
        <!-- Admin-only features -->
      </div>
    }
  `
})
export class AdminPanelComponent {
  readonly store = inject(UserStore);
}
```

---

## 🧪 Testing the Store

### Component Testing with Store

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserStore } from '@core/store';
import { patchState } from '@ngrx/signals';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let store: UserStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [UserStore]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(UserStore);
  });

  it('should display user full name', () => {
    // Arrange
    const mockUser: User = {
      id: 'test-id',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      // ... rest of user properties
    };

    // Act
    store.setUser(mockUser, Date.now() + 60000);
    fixture.detectChanges();

    // Assert
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('John Doe');
  });

  it('should show guest message when not authenticated', () => {
    // Arrange
    store.clearUser();
    fixture.detectChanges();

    // Assert
    const compiled = fixture.nativeElement;
    expect(compiled.textContent).toContain('Please log in');
  });
});
```

### Unit Testing Store Methods

```typescript
import { TestBed } from '@angular/core/testing';
import { UserStore } from '@core/store';

describe('UserStore', () => {
  let store: UserStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserStore]
    });
    store = TestBed.inject(UserStore);

    // Clear localStorage before each test
    localStorage.clear();
  });

  it('should initialize with null user', () => {
    expect(store.user()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
  });

  it('should set user and mark as authenticated', () => {
    const mockUser: User = {
      id: 'test-id',
      email: 'test@example.com',
      firstName: 'Jane',
      lastName: 'Smith',
      // ... rest of properties
    };

    store.setUser(mockUser, Date.now() + 60000);

    expect(store.user()).toEqual(mockUser);
    expect(store.isAuthenticated()).toBe(true);
    expect(store.fullName()).toBe('Jane Smith');
  });

  it('should update user preferences', () => {
    const mockUser: User = { /* ... */ };
    store.setUser(mockUser, Date.now() + 60000);

    store.updatePreferences({ theme: 'dark' });

    expect(store.user()?.preferences.theme).toBe('dark');
  });

  it('should clear user on logout', () => {
    const mockUser: User = { /* ... */ };
    store.setUser(mockUser, Date.now() + 60000);

    store.clearUser();

    expect(store.user()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
  });
});
```

---

## 🔍 Debugging

### Logging Store State

```typescript
@Component({
  selector: 'app-debug-panel',
  template: `
    <button (click)="logState()">Log Store State</button>
  `
})
export class DebugPanelComponent {
  readonly store = inject(UserStore);

  logState() {
    console.group('UserStore State');
    console.log('User:', this.store.user());
    console.log('Auth:', this.store.auth());
    console.log('Is Authenticated:', this.store.isAuthenticated());
    console.log('Full Name:', this.store.fullName());
    console.log('Token Expires In:', this.store.tokenExpiresIn(), 'ms');
    console.groupEnd();
  }
}
```

### Monitoring Token Expiry

```typescript
@Component({
  selector: 'app-token-monitor',
  template: `
    <div class="token-status">
      Token expires in: {{ timeRemaining() }}
      @if (store.shouldRefreshToken()) {
        <span class="warning">⚠️ Refreshing soon</span>
      }
    </div>
  `
})
export class TokenMonitorComponent {
  readonly store = inject(UserStore);

  timeRemaining = computed(() => {
    const ms = this.store.tokenExpiresIn();
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  });
}
```

---

## ⚠️ Common Pitfalls

### ❌ DON'T Store Tokens in the Store

```typescript
// ❌ WRONG - Never store actual tokens in the store
this.store.setUser(user, tokenExpiry, accessToken); // NO!

// ✅ CORRECT - Store tokens in localStorage or httpOnly cookies
localStorage.setItem('accessToken', response.accessToken);
this.store.setUser(user, tokenExpiry);
```

### ❌ DON'T Mutate User Object Directly

```typescript
// ❌ WRONG - Direct mutation won't trigger reactivity
const user = this.store.user();
if (user) {
  user.firstName = 'New Name'; // NO!
}

// ✅ CORRECT - Use updateUser method
this.store.updateUser({
  firstName: 'New Name'
});
```

### ❌ DON'T Call Store Methods in Computed Signals

```typescript
// ❌ WRONG - Side effects in computed signals
const userName = computed(() => {
  this.store.updateUser({ lastName: 'Test' }); // NO!
  return this.store.fullName();
});

// ✅ CORRECT - Computed signals are read-only
const userName = computed(() => this.store.fullName());
```

---

## 🎯 Best Practices

1. **Always inject as `readonly`**: Prevents accidental reassignment
2. **Use computed signals for derived values**: Don't recalculate in components
3. **Leverage `effect()` for side effects**: Auto-refresh token when needed
4. **Test with fresh store instances**: Use `TestBed` for isolation
5. **Mock localStorage in tests**: Avoid test pollution
6. **Handle null user gracefully**: Always check `isAuthenticated()` or use optional chaining

---

## 📚 Related Documentation

- [Data Model Documentation](./data-model.md)
- [Store Contract](./contracts/user-store.contract.ts)
- [Research: NgRx SignalStore](./research.md)
- [Backend API Documentation](../../../expense-tracker-api/docs/api/authentication.md)

---

**Status**: ✅ COMPLETE
**Last Updated**: 2025-10-07
