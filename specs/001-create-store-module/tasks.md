# Tasks: Global State Management Store

**Branch**: `001-create-store-module`
**Input**: Design documents from `/specs/001-create-store-module/`
**Prerequisites**: ✅ plan.md, research.md, data-model.md, contracts/, quickstart.md

---

## Execution Summary

This task list implements a global state management solution using NgRx SignalStore for Angular 20. Tasks follow TDD principles with tests written before implementation.

**Tech Stack**:
- TypeScript 5.9, Angular 20.2
- @ngrx/signals (SignalStore)
- @larscom/ngrx-signals-storage (persistence)
- Jasmine 5.9 + Karma 6.4 (testing)

**Total Tasks**: 19
**Estimated Time**: 6-8 hours

---

## Format: `[ID] [P?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- All file paths are absolute from repository root

---

## Phase 3.1: Setup & Dependencies

### T001 - Install NgRx SignalStore packages
**File**: `package.json`
**Command**:
```bash
npm install @ngrx/signals @larscom/ngrx-signals-storage
```
**Validation**: Verify packages appear in `package.json` dependencies
**Dependencies**: None
**Parallel**: No

---

### T002 - Verify TypeScript path aliases for @core/store
**File**: `tsconfig.json`
**Action**: Confirm `@core/*` path alias exists (should already be configured)
**Expected**:
```json
{
  "compilerOptions": {
    "paths": {
      "@core/*": ["src/app/core/*"]
    }
  }
}
```
**Validation**: Path alias resolution works
**Dependencies**: None
**Parallel**: No

---

## Phase 3.2: Data Models (Foundation)

### T003 [P] - Create User model interfaces
**File**: `src/app/core/models/user.model.ts`
**Action**: Create User, UserPreferences, and UserSettings interfaces
**Reference**: `specs/001-create-store-module/data-model.md` lines 23-98
**Must include**:
- `User` interface (id, email, firstName, lastName, role, avatar, isActive, isEmailVerified, locale, timezone, preferences, settings, timestamps)
- `UserPreferences` interface (theme, language, currency, dateFormat, numberFormat, notifications, privacy)
- `UserSettings` interface (twoFactorEnabled, sessionTimeout, autoLogout, backupFrequency, dataRetention)
**Validation**: File compiles without errors
**Dependencies**: None
**Parallel**: Yes (different file from T004, T005)

---

### T004 [P] - Create AuthState model
**File**: `src/app/core/models/auth-state.model.ts`
**Action**: Create AuthState interface
**Reference**: `specs/001-create-store-module/data-model.md` lines 100-114
**Must include**:
- `AuthState` interface (isAuthenticated, tokenExpiry, tokenIssuedAt, refreshStatus, lastRefreshAttempt)
- Type for refreshStatus: `'idle' | 'refreshing' | 'error'`
**Validation**: File compiles without errors
**Dependencies**: None
**Parallel**: Yes (different file from T003, T005)

---

### T005 [P] - Create AppState model
**File**: `src/app/core/models/app-state.model.ts`
**Action**: Create AppState interface combining User and AuthState
**Reference**: `specs/001-create-store-module/data-model.md` lines 116-125
**Must include**:
- `AppState` interface (user: User | null, auth: AuthState)
**Validation**: File compiles without errors
**Dependencies**: T003 (User), T004 (AuthState) for imports
**Parallel**: Yes (different file from T003, T004)

---

### T006 - Update core models barrel file
**File**: `src/app/core/models/index.ts`
**Action**: Export all new model interfaces
**Must include**:
```typescript
export * from './user.model';
export * from './auth-state.model';
export * from './app-state.model';
```
**Validation**: Import from `@core/models` works
**Dependencies**: T003, T004, T005 (must exist to export)
**Parallel**: No (depends on T003-T005)

---

## Phase 3.3: Storage Service Layer

### T007 [P] - Create StorageService wrapper
**File**: `src/app/core/services/storage.service.ts`
**Action**: Create service wrapping localStorage with error handling
**Must include**:
- Injectable with `providedIn: 'root'`
- `getItem<T>(key: string): T | null` - with try/catch
- `setItem<T>(key: string, value: T): void` - with try/catch
- `removeItem(key: string): void` - with try/catch
- `clear(): void` - with try/catch
- Handle localStorage disabled/quota exceeded errors gracefully
**Validation**: Service compiles and can be injected
**Dependencies**: None
**Parallel**: Yes (different file from T008)

---

### T008 [P] - Write StorageService unit tests
**File**: `src/app/core/services/storage.service.spec.ts`
**Action**: Write unit tests for StorageService error handling
**Test cases**:
- Should serialize and deserialize JSON correctly
- Should return null when key doesn't exist
- Should handle localStorage disabled error
- Should handle quota exceeded error
- Should clear all items
**Validation**: Tests run and PASS (service already implemented)
**Dependencies**: T007 (StorageService must exist)
**Parallel**: Yes (different file from T007, but needs it to exist)

---

## Phase 3.4: Store Tests (TDD - Write Tests First)

⚠️ **CRITICAL**: Tasks T009-T013 MUST be written and MUST FAIL before implementing T014

---

### T009 [P] - Write test: Store initializes with null user
**File**: `src/app/core/store/user.store.spec.ts`
**Action**: Write test validating initial state
**Test case**:
```typescript
it('should initialize with user as null', () => {
  expect(store.user()).toBeNull();
  expect(store.isAuthenticated()).toBe(false);
  expect(store.auth().refreshStatus).toBe('idle');
});
```
**Expected Result**: Test FAILS (store doesn't exist yet)
**Dependencies**: T003-T006 (models must exist)
**Parallel**: Yes (first test in file)

---

### T010 [P] - Write test: setUser updates state and computed signals
**File**: `src/app/core/store/user.store.spec.ts`
**Action**: Add test for setUser() method
**Test case**:
```typescript
it('should set user and mark as authenticated', () => {
  const mockUser: User = { /* full user object */ };
  const tokenExpiry = Date.now() + 60000;

  store.setUser(mockUser, tokenExpiry);

  expect(store.user()).toEqual(mockUser);
  expect(store.isAuthenticated()).toBe(true);
  expect(store.fullName()).toBe('FirstName LastName');
  expect(store.auth().tokenExpiry).toBe(tokenExpiry);
});
```
**Expected Result**: Test FAILS (setUser doesn't exist yet)
**Dependencies**: T009 (same file, sequential write)
**Parallel**: No (same file as T009)

---

### T011 [P] - Write test: clearUser resets to initial state
**File**: `src/app/core/store/user.store.spec.ts`
**Action**: Add test for clearUser() method
**Test case**:
```typescript
it('should clear user and reset auth state', () => {
  const mockUser: User = { /* full user object */ };
  store.setUser(mockUser, Date.now() + 60000);

  store.clearUser();

  expect(store.user()).toBeNull();
  expect(store.isAuthenticated()).toBe(false);
  expect(store.auth().tokenExpiry).toBeNull();
});
```
**Expected Result**: Test FAILS (clearUser doesn't exist yet)
**Dependencies**: T010 (same file, sequential write)
**Parallel**: No (same file as T009, T010)

---

### T012 [P] - Write test: updateUser merges partial updates
**File**: `src/app/core/store/user.store.spec.ts`
**Action**: Add test for updateUser() method
**Test case**:
```typescript
it('should merge partial updates into existing user', () => {
  const mockUser: User = { /* full user object */ };
  store.setUser(mockUser, Date.now() + 60000);

  store.updateUser({ firstName: 'NewName' });

  expect(store.user()?.firstName).toBe('NewName');
  expect(store.user()?.email).toBe(mockUser.email); // unchanged
});
```
**Expected Result**: Test FAILS (updateUser doesn't exist yet)
**Dependencies**: T011 (same file, sequential write)
**Parallel**: No (same file as T009-T011)

---

### T013 [P] - Write test: Token metadata updates correctly
**File**: `src/app/core/store/user.store.spec.ts`
**Action**: Add test for updateTokenMetadata() and setRefreshStatus() methods
**Test cases**:
```typescript
it('should update token metadata', () => {
  const mockUser: User = { /* full user object */ };
  store.setUser(mockUser, Date.now() + 60000);

  const newExpiry = Date.now() + 90000;
  store.updateTokenMetadata(newExpiry);

  expect(store.auth().tokenExpiry).toBe(newExpiry);
  expect(store.auth().refreshStatus).toBe('idle');
});

it('should update refresh status', () => {
  store.setRefreshStatus('refreshing');
  expect(store.auth().refreshStatus).toBe('refreshing');
});
```
**Expected Result**: Test FAILS (methods don't exist yet)
**Dependencies**: T012 (same file, sequential write)
**Parallel**: No (same file as T009-T012)

---

### ✅ Checkpoint: Run Tests (Should FAIL)
**Command**: `npm test -- --include='**/user.store.spec.ts'`
**Expected**: All tests FAIL because UserStore doesn't exist yet
**If tests pass**: Something is wrong, don't proceed to T014

---

## Phase 3.5: Core Store Implementation

### T014 - Implement UserStore with SignalStore
**File**: `src/app/core/store/user.store.ts`
**Action**: Implement complete UserStore using @ngrx/signals
**Reference**:
- Contract: `specs/001-create-store-module/contracts/user-store.contract.ts`
- Data Model: `specs/001-create-store-module/data-model.md`
- Research: `specs/001-create-store-module/research.md`

**Must include**:
1. **Initial State** (lines 149-165 in data-model.md):
   - user: null
   - auth: { isAuthenticated: false, tokenExpiry: null, tokenIssuedAt: null, refreshStatus: 'idle', lastRefreshAttempt: null }

2. **SignalStore Features**:
   - `withState()` - Define initial state
   - `withComputed()` - Implement 7 computed signals:
     - `isAuthenticated` (user !== null)
     - `fullName` (firstName + lastName)
     - `initials` (first letters of name)
     - `displayName` (firstName or "Guest")
     - `currentTheme` (resolve "auto" to system preference)
     - `tokenExpiresIn` (ms until expiry)
     - `shouldRefreshToken` (<5min remaining)
   - `withMethods()` - Implement 8 methods:
     - `setUser(user, tokenExpiry)`
     - `clearUser()`
     - `updateUser(updates)`
     - `updateTokenMetadata(tokenExpiry)`
     - `setRefreshStatus(status)`
     - `updatePreferences(preferences)`
     - `updateSettings(settings)`
   - `withStorage()` from @larscom/ngrx-signals-storage:
     - Key: 'userStore'
     - Storage: localStorage
     - excludeKeys: ['refreshStatus', 'lastRefreshAttempt']
   - `withHooks()` - onInit for logging

3. **Provide globally**: `{ providedIn: 'root' }`

**Validation**:
- All tests from T009-T013 now PASS
- Store compiles without errors
- Can inject UserStore in test

**Dependencies**: T003-T006 (models), T009-T013 (tests written)
**Parallel**: No (must come after tests)

---

### ✅ Checkpoint: Run Tests (Should PASS)
**Command**: `npm test -- --include='**/user.store.spec.ts'`
**Expected**: All tests PASS
**If tests fail**: Fix UserStore implementation before continuing

---

## Phase 3.6: Store Integration

### T015 - Create store barrel export
**File**: `src/app/core/store/index.ts`
**Action**: Create barrel file exporting UserStore
**Content**:
```typescript
export * from './user.store';
```
**Validation**: Can import with `import { UserStore } from '@core/store'`
**Dependencies**: T014 (UserStore must exist)
**Parallel**: No

---

### T016 - Update AuthService to use UserStore
**File**: `src/app/core/services/auth.service.ts`
**Action**: Integrate UserStore into existing AuthService
**Changes required**:
1. Inject UserStore: `private userStore = inject(UserStore)`
2. In `login()` method: Call `this.userStore.setUser(user, tokenExpiry)` after successful login
3. In `logout()` method: Call `this.userStore.clearUser()` after revoking tokens
4. In `refreshToken()` method:
   - Call `this.userStore.setRefreshStatus('refreshing')` at start
   - Call `this.userStore.updateTokenMetadata(newExpiry)` on success
   - Call `this.userStore.setRefreshStatus('error')` on failure

**Validation**:
- AuthService compiles
- Login/logout flow updates store
- Existing AuthService tests still pass

**Dependencies**: T014 (UserStore), T015 (barrel export)
**Parallel**: No

---

## Phase 3.7: Component Integration Tests

### T017 [P] - Write test: Dashboard displays user data from store
**File**: `src/app/dashboard/dashboard.component.spec.ts` (or create if doesn't exist)
**Action**: Write integration test for dashboard component using store
**Test case**:
```typescript
it('should display user full name from store', () => {
  const mockUser: User = { firstName: 'John', lastName: 'Doe', /* ... */ };
  store.setUser(mockUser, Date.now() + 60000);
  fixture.detectChanges();

  const compiled = fixture.nativeElement;
  expect(compiled.textContent).toContain('John Doe');
});
```
**Expected Result**: Test PASSES (store already implemented)
**Dependencies**: T014 (UserStore)
**Parallel**: Yes (different file from T018, T019)

---

### T018 [P] - Write test: Theme updates work via store
**File**: `src/app/dashboard/profile/profile.component.spec.ts` (or similar settings component)
**Action**: Write test for updating theme preference
**Test case**:
```typescript
it('should update theme preference via store', () => {
  const mockUser: User = { /* ... */ preferences: { theme: 'light', /* ... */ } };
  store.setUser(mockUser, Date.now() + 60000);

  component.toggleTheme(); // Component method that calls store.updatePreferences

  expect(store.user()?.preferences.theme).toBe('dark');
});
```
**Expected Result**: Test PASSES (if component exists and calls store correctly)
**Dependencies**: T014 (UserStore)
**Parallel**: Yes (different file from T017, T019)

---

### T019 [P] - Write test: Token refresh updates store metadata
**File**: `src/app/core/services/auth.service.spec.ts`
**Action**: Add test verifying AuthService updates store on token refresh
**Test case**:
```typescript
it('should update store metadata on successful token refresh', async () => {
  const mockUser: User = { /* ... */ };
  store.setUser(mockUser, Date.now() + 1000); // About to expire

  mockHttpClient.post.and.returnValue(of({ accessToken: 'new', refreshToken: 'new' }));

  await authService.refreshToken();

  expect(store.auth().tokenExpiry).toBeGreaterThan(Date.now());
  expect(store.auth().refreshStatus).toBe('idle');
});
```
**Expected Result**: Test PASSES
**Dependencies**: T016 (AuthService updated)
**Parallel**: Yes (different file from T017, T018)

---

## Phase 3.8: Documentation & Polish

### T020 - Update architecture documentation
**File**: `docs/architecture.md`
**Action**: Add section documenting UserStore usage patterns
**Must include**:
- Store purpose and responsibilities
- How to inject and use store in components
- State persistence strategy (localStorage)
- Integration with AuthService
- Best practices (don't store tokens, use computed signals, etc.)
- Code examples from quickstart.md

**Validation**: Documentation is clear and accurate
**Dependencies**: T014 (UserStore implemented)
**Parallel**: No

---

## Dependencies Graph

```
T001 (npm install)
  └─> T002 (verify paths)
       └─> T003 [P] (User model)
           T004 [P] (AuthState model)
           T005 [P] (AppState model)
            └─> T006 (barrel export models)
                 └─> T007 [P] (StorageService)
                     T008 [P] (StorageService tests)
                      └─> T009-T013 (Store tests - MUST FAIL)
                           └─> T014 (UserStore implementation - tests now PASS)
                                └─> T015 (barrel export store)
                                     └─> T016 (AuthService integration)
                                          └─> T017 [P] (Dashboard test)
                                              T018 [P] (Theme test)
                                              T019 [P] (Refresh test)
                                               └─> T020 (Documentation)
```

---

## Parallel Execution Examples

### Setup Phase (Sequential)
```bash
# T001-T002 run sequentially
npm install @ngrx/signals @larscom/ngrx-signals-storage
# Verify TypeScript paths
```

### Models Phase (Parallel - T003, T004, T005)
Launch 3 agents in parallel for model creation:
```bash
# Agent 1: T003
Task: "Create User, UserPreferences, UserSettings interfaces in src/app/core/models/user.model.ts per specs/001-create-store-module/data-model.md lines 23-98"

# Agent 2: T004
Task: "Create AuthState interface in src/app/core/models/auth-state.model.ts per specs/001-create-store-module/data-model.md lines 100-114"

# Agent 3: T005
Task: "Create AppState interface in src/app/core/models/app-state.model.ts per specs/001-create-store-module/data-model.md lines 116-125"
```

### Storage Phase (Parallel - T007, T008)
Note: T008 depends on T007 existing, but can be written immediately after
```bash
# Agent 1: T007
Task: "Create StorageService wrapper for localStorage in src/app/core/services/storage.service.ts with error handling"

# Agent 2: T008 (after T007 completes)
Task: "Write unit tests for StorageService in src/app/core/services/storage.service.spec.ts"
```

### Integration Tests Phase (Parallel - T017, T018, T019)
Launch 3 agents in parallel for integration tests:
```bash
# Agent 1: T017
Task: "Write integration test for Dashboard component displaying user data from UserStore"

# Agent 2: T018
Task: "Write integration test for theme preference updates via UserStore"

# Agent 3: T019
Task: "Write integration test for AuthService token refresh updating store metadata"
```

---

## Validation Checklist

Before marking tasks complete, verify:

- [ ] T001-T002: Packages installed and paths configured
- [ ] T003-T006: All model interfaces created and exported
- [ ] T007-T008: StorageService works and tests pass
- [ ] T009-T013: All store tests written and initially FAILED
- [ ] T014: UserStore implemented and all tests now PASS
- [ ] T015-T016: Store exported and integrated with AuthService
- [ ] T017-T019: All integration tests written and PASS
- [ ] T020: Documentation updated
- [ ] Run full test suite: `npm test` - all tests pass
- [ ] Run linter: `npm run lint` - no errors
- [ ] Run build: `npm run build` - succeeds
- [ ] Manual smoke test: Login/logout updates store correctly

---

## Task Execution Tips

1. **TDD is Critical**: Write tests T009-T013 first, verify they fail, then implement T014
2. **One Task at a Time**: Don't skip ahead, dependencies matter
3. **Commit After Each Task**: Good checkpoint if something breaks
4. **Test Frequently**: Run `npm test` after each implementation task
5. **Use the Contract**: `contracts/user-store.contract.ts` is the source of truth
6. **Follow Quickstart**: `quickstart.md` has example implementations
7. **Check Data Model**: `data-model.md` defines exact state shape

---

**Status**: ✅ Tasks generated and ready for execution
**Next Step**: Execute tasks T001-T020 in order, respecting dependencies
**Estimated Completion**: 6-8 hours for full implementation and testing
