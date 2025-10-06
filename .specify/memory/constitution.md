# Expense Tracker Constitution

<!--
SYNC IMPACT REPORT:
Version change: Initial constitution → 1.0.0
Created sections:
  - Core Principles (7 principles)
  - Code Quality Standards
  - Testing Requirements
  - Governance

Templates requiring updates:
  ✅ plan-template.md - Constitution Check section aligned
  ✅ spec-template.md - Requirements align with Angular standards
  ✅ tasks-template.md - Task categorization reflects principles
  ✅ Commands validated for generic guidance

Follow-up TODOs: None
-->

## Core Principles

### I. Standalone Components First (NON-NEGOTIABLE)

Every Angular component MUST be standalone without NgModules. Components MUST use modern Angular 20 APIs:
- Use `input()` and `output()` functions instead of decorators
- Use signals for state management with `signal()`, `computed()`, and `effect()`
- Set `changeDetection: ChangeDetectionStrategy.OnPush`
- Do NOT explicitly set `standalone: true` (it's the default)

**Rationale:** Standalone components are the future of Angular, providing better tree-shaking, faster compilation, and clearer dependency graphs. This ensures the codebase stays maintainable and leverages Angular 20's zoneless architecture.

### II. Modern Template Syntax (NON-NEGOTIABLE)

Templates MUST use Angular's native control flow syntax:
- Use `@if`, `@for`, `@switch` instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use `class` bindings instead of `ngClass`
- Use `style` bindings instead of `ngStyle`
- Avoid complex logic in templates; extract to component methods or computed signals

**Rationale:** Built-in control flow provides better type safety, performance, and developer experience. Angular 20 optimizes these constructs for zoneless change detection.

### III. Reactive Forms with Custom Components

Forms MUST use Reactive Forms with custom reusable components:
- Use `app-input` component with built-in labels and error detection
- Wrap form fields with `app-form-field` for consistent error handling and spacing
- Required field detection is automatic from `Validators.required`
- Leverage FormControl and FormGroup with typed forms

**Rationale:** Reactive Forms provide better testability, type safety, and predictable state management. Custom components ensure UI consistency across the application.

### IV. Hybrid Styling Approach

Styling MUST follow the Tailwind + Angular Material hybrid approach:
- Use Tailwind CSS for layouts, spacing, colors, and simple elements
- Use Angular Material for complex components (tables, modals, dialogs, date pickers)
- Use `!` prefix to override Material styles when necessary
- Follow the financial color palette defined in `docs/theme.md`
- Prioritize Material icons with `mat-icon`; only create custom SVG components if unavailable

**Rationale:** Tailwind provides utility-first rapid development while Material provides battle-tested complex components. This combination maximizes productivity without reinventing the wheel.

### V. Path Aliases and Barrel Files

Imports MUST use TypeScript path aliases and barrel files:
- `@shared/*` → `src/app/shared/*` (for UI components, icons, validators)
- `@core/*` → `src/app/core/*` (for services, models, guards, interceptors)
- `@auth/*` → `src/app/auth/*` (for authentication features)
- `@app/*` → `src/app/*` (for root-level files)
- Export grouped functionality through `index.ts` barrel files
- Avoid relative imports (`../../`) in favor of path aliases

**Rationale:** Path aliases improve code readability, make refactoring easier, and prevent import path breakage when files move. Barrel files provide clean, organized exports.

### VI. Dependency Injection with inject()

Services MUST use modern Angular dependency injection:
- Use `providedIn: 'root'` for singleton services
- Use `inject()` function instead of constructor injection
- Keep services focused on single responsibility
- Design services around domain concepts (AuthService, StorageService)

**Rationale:** The `inject()` function enables cleaner code, better type inference, and functional composition. It's the recommended pattern in Angular 20.

### VII. Test-First Development (RECOMMENDED)

New features SHOULD follow test-first development:
- Write integration tests for user flows before implementation
- Write unit tests for complex business logic
- Use Jasmine/Karma for unit testing
- Ensure tests are meaningful and not just coverage metrics

**Rationale:** Tests document expected behavior, prevent regressions, and enable confident refactoring. Test-first thinking leads to better API design.

### VIII. Backend API Integration

Frontend development MUST align with the backend API contracts and documentation:
- **API Documentation Location:** `../expense-tracker-api/docs`
- **Backend Stack:** NestJS 11, TypeScript 5.7, PostgreSQL 16, TypeORM 0.3.27
- **API Development Server:** http://localhost:3000
- **Swagger/OpenAPI Documentation:** http://localhost:3000/api
- **Key Documentation Files:**
  - `../expense-tracker-api/docs/README.md` - Complete documentation index
  - `../expense-tracker-api/docs/api/authentication.md` - Auth flows and JWT handling
  - `../expense-tracker-api/docs/02-architecture.md` - Backend architecture and module structure
  - `../expense-tracker-api/docs/schemas/README.md` - Data models and validation schemas

**Integration Requirements:**
- Use TypeScript interfaces that match backend DTOs and response types
- Follow backend naming conventions for models (User, Transaction, Category, etc.)
- Implement JWT token management aligned with backend authentication strategy
- Handle API responses using the standardized `ApiResponse<T>` wrapper format
- Respect backend validation rules when building forms
- Start backend with `pnpm run start:dev` for local development

**Rationale:** Maintaining alignment between frontend and backend ensures type safety, reduces integration bugs, and enables efficient full-stack development. Shared understanding of data contracts is critical for API reliability.

## Code Quality Standards

### Linting and Formatting

All code MUST pass:
- ESLint with Angular, TypeScript, and accessibility rules (`npm run lint`)
- Prettier formatting for TypeScript, HTML, SCSS, and JSON (`npm run prettier:check`)
- Pre-commit hooks automatically fix and format staged files
- No warnings or errors allowed in production builds

### TypeScript Configuration

- Strict mode enabled (already configured)
- Prefer type inference when obvious
- Avoid `any`; use `unknown` when type is uncertain
- Leverage Angular's typed forms for compile-time safety

### Documentation Maintenance

Documentation MUST be updated when:
- Adding new components or architectural patterns
- Making configuration changes
- Introducing new dependencies or tools
- Discovering patterns worth documenting

Update the appropriate file:
- Component documentation → `docs/components.md`
- Architecture decisions → `docs/architecture.md`
- Styling/theming → `docs/theme.md`
- Authentication/security → `docs/authentication.md`

Keep documentation concise and relevant; avoid excessive detail that creates maintenance burden.

## Testing Requirements

### Required Test Coverage

- Authentication flows MUST have integration tests
- Custom UI components SHOULD have unit tests
- Critical business logic MUST have unit tests
- Form validation logic SHOULD have unit tests

### Test Organization

- Tests co-located with source files or in parallel structure
- Use descriptive test names that document behavior
- Follow AAA pattern: Arrange, Act, Assert
- Mock external dependencies (HTTP, localStorage)

## Governance

### Amendment Process

1. **Proposal:** Document the proposed change with rationale
2. **Review:** Validate against existing architecture and dependencies
3. **Impact Analysis:** Assess which templates and code require updates
4. **Approval:** Obtain stakeholder sign-off
5. **Migration:** Update affected code, templates, and documentation
6. **Version Bump:** Increment constitution version semantically

### Versioning Policy

Constitution follows semantic versioning (MAJOR.MINOR.PATCH):
- **MAJOR:** Backward-incompatible principle removals or redefinitions
- **MINOR:** New principles added or materially expanded guidance
- **PATCH:** Clarifications, wording improvements, non-semantic refinements

### Compliance Review

- All pull requests MUST verify compliance with constitutional principles
- Use `CLAUDE.md` for runtime development guidance aligned with this constitution
- Complexity that violates principles MUST be justified in implementation plans
- Unjustifiable complexity indicates over-engineering; simplify approach

### Constitutional Authority

This constitution supersedes all other practices and conventions. When conflicts arise between this document and other guidance, the constitution takes precedence.

**Version**: 1.0.0 | **Ratified**: 2025-10-06 | **Last Amended**: 2025-10-06
