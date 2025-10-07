
# Implementation Plan: Global State Management Store

**Branch**: `001-create-store-module` | **Date**: 2025-10-07 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-create-store-module/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from file system structure or context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code, or `AGENTS.md` for all other agents).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Implement a global state management solution using NgRx SignalStore to provide reactive, centralized access to user data and authentication state across the entire Angular application. The store will manage user profile information (id, name, email, theme, language, settings), authentication metadata (isAuthenticated, tokenExpiry, refreshStatus), and persist data to localStorage to survive page refreshes. The implementation will leverage Angular 20's signal-based reactivity and be designed for extensibility to support additional state domains in the future.

## Technical Context
**Language/Version**: TypeScript 5.9, Angular 20.2
**Primary Dependencies**: @ngrx/signals (SignalStore), RxJS 7.8, Angular Core 20.2
**Storage**: Browser localStorage (for state persistence across sessions)
**Testing**: Jasmine 5.9 + Karma 6.4 (unit tests for store logic and state management)
**Target Platform**: Modern browsers (Chrome, Firefox, Safari, Edge) supporting ES2022+
**Project Type**: Single (Angular web application)
**Performance Goals**: Instant state access (<1ms), reactive updates propagating within 10ms
**Constraints**: Lightweight bundle size (<10KB for store), zero external API dependencies, localStorage fallback for storage errors
**Scale/Scope**: Initial store for user + auth state (~10 properties), designed for future expansion to handle app settings, cached data, UI state

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Initial Assessment (Pre-Research)

**I. Standalone Components First**: ✅ PASS
- Store will be provided as a singleton service using `providedIn: 'root'`
- No NgModules required
- Will use Angular 20 signal-based APIs

**II. Modern Template Syntax**: ✅ N/A
- Store implementation is service-based (no templates)

**III. Reactive Forms with Custom Components**: ✅ N/A
- No forms involved in store implementation

**IV. Hybrid Styling Approach**: ✅ N/A
- No UI components in store implementation

**V. Path Aliases and Barrel Files**: ✅ PASS
- Store will be placed in `@core/store/` following path alias conventions
- Will create barrel export in `@core/models/index.ts` for state interfaces

**VI. Dependency Injection with inject()**: ✅ PASS
- Will use `inject()` function for any service dependencies
- Store will be singleton with `providedIn: 'root'`

**VII. Test-First Development**: ✅ PASS
- Will create unit tests for store methods and computed signals
- Will validate state persistence and retrieval

**VIII. Backend API Integration**: ✅ PASS
- User model will align with backend User entity structure
- Authentication metadata matches JWT token management strategy
- Will use existing backend API documentation as reference for data shapes

**Constitutional Compliance**: ✅ ALL CHECKS PASSED - Ready for Phase 0

### Post-Design Assessment (After Phase 1)

**I. Standalone Components First**: ✅ PASS
- Store implemented as singleton service with `providedIn: 'root'`
- Uses signalStore() from @ngrx/signals
- No NgModules created or required

**II. Modern Template Syntax**: ✅ N/A
- No templates in store implementation

**III. Reactive Forms with Custom Components**: ✅ N/A
- No forms in store implementation

**IV. Hybrid Styling Approach**: ✅ N/A
- No UI components in store

**V. Path Aliases and Barrel Files**: ✅ PASS
- Store exports from `@core/store/index.ts`
- Models exported from `@core/models/index.ts`
- Clean imports: `import { UserStore } from '@core/store'`

**VI. Dependency Injection with inject()**: ✅ PASS
- Store uses `inject()` for StorageService dependency
- No constructor injection used

**VII. Test-First Development**: ✅ PASS
- Contract defines test scenarios before implementation
- Unit tests for store methods planned
- Integration tests for component usage planned

**VIII. Backend API Integration**: ✅ PASS
- User model exactly matches backend User entity schema
- Authentication metadata aligns with JWT token structure
- Preferences/settings structure mirrors backend JSONB fields

**Constitutional Compliance**: ✅ ALL CHECKS PASSED - Design approved for implementation

## Project Structure

### Documentation (this feature)
```
specs/[###-feature]/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
src/app/
├── core/
│   ├── models/
│   │   ├── user.model.ts           # User and AuthState interfaces
│   │   ├── store.model.ts          # AppState interface
│   │   └── index.ts                # Barrel export (updated)
│   ├── services/
│   │   └── storage.service.ts      # localStorage wrapper
│   └── store/
│       ├── user.store.ts           # SignalStore implementation
│       ├── user.store.spec.ts      # Unit tests
│       └── index.ts                # Barrel export (new)
├── auth/
│   └── [existing auth components will integrate with store]
└── dashboard/
    └── [existing dashboard will consume store]

tests/
└── integration/
    └── user-store.integration.spec.ts  # Integration tests
```

**Structure Decision**: Single Angular project structure. Store implementation will be placed in `src/app/core/store/` following the existing project organization. Models will extend the existing `core/models/` directory. The store will be accessible application-wide via the `@core/store` path alias.

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `.specify/scripts/bash/update-agent-context.sh claude`
     **IMPORTANT**: Execute it exactly as specified above. Do not add or remove any arguments.
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:

The /tasks command will create an ordered, dependency-aware task list following TDD principles:

1. **Setup & Dependencies** (2 tasks):
   - Install @ngrx/signals and @larscom/ngrx-signals-storage packages
   - Configure TypeScript paths for @core/store barrel export

2. **Data Models** (3 tasks - can run in parallel):
   - [P] Create User, UserPreferences, UserSettings interfaces in user.model.ts
   - [P] Create AuthState interface in auth-state.model.ts
   - [P] Create AppState interface in app-state.model.ts
   - Update @core/models/index.ts barrel file to export all models

3. **Storage Service** (2 tasks):
   - [P] Create StorageService wrapper for localStorage operations
   - [P] Write unit tests for StorageService (error handling, serialization)

4. **Store Contract Tests** (5 tasks - write tests first):
   - Write test: Store initializes with null user
   - Write test: setUser() updates state and computed signals
   - Write test: clearUser() resets to initial state
   - Write test: updateUser() merges partial updates
   - Write test: Token metadata updates correctly

5. **Store Implementation** (1 task):
   - Implement UserStore using signalStore() with:
     - withState() for initial state
     - withComputed() for derived signals (isAuthenticated, fullName, etc.)
     - withMethods() for mutations (setUser, clearUser, updateUser)
     - withStorage() for localStorage persistence
     - withHooks() for initialization

6. **Store Integration** (2 tasks):
   - Create @core/store/index.ts barrel export
   - Update AuthService to use UserStore (setUser on login, clearUser on logout)

7. **Component Integration Tests** (3 tasks):
   - Write test: Dashboard component displays user data from store
   - Write test: Theme switcher updates preferences via store
   - Write test: Token refresh updates store metadata

8. **Documentation** (1 task):
   - Update /docs/architecture.md with store usage patterns

**Ordering Strategy**:
- **TDD Order**: Tests before implementation (all test tasks precede implementation)
- **Dependency Order**: Models → Storage → Store Tests → Store → Integration Tests
- **Parallel Execution**: Mark tasks with [P] that can run independently (no dependencies)
- **Validation**: Each phase ends with tests passing

**Estimated Task Count**: 19 numbered, ordered tasks

**Task Categories**:
- Setup: 2 tasks
- Models: 4 tasks (3 implementation + 1 barrel)
- Services: 2 tasks
- Tests: 8 tasks (5 store + 2 storage + 3 integration)
- Implementation: 1 task (store)
- Integration: 1 task (AuthService)
- Documentation: 1 task

**Dependencies Flow**:
```
Setup (1-2)
  └─> Models (3-6)
       └─> Storage Service (7-8)
            └─> Store Tests (9-13)
                 └─> Store Implementation (14)
                      └─> Integration (15)
                           └─> Integration Tests (16-18)
                                └─> Documentation (19)
```

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [x] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented (none - no deviations)

**Artifacts Generated**:
- [x] research.md - NgRx SignalStore research and decisions
- [x] data-model.md - State structure and entities
- [x] contracts/user-store.contract.ts - Store API contract
- [x] quickstart.md - Developer integration guide
- [x] CLAUDE.md updated with store context
- [x] tasks.md - 20 implementation tasks with dependencies

**Next Command**: Execute tasks T001-T020 to implement the feature

---
*Based on Constitution v2.1.1 - See `/memory/constitution.md`*
