# Project Forge — Master Development Prompt

## What We Are Building

**Project Forge** — An internal developer tool that generates
production-ready, organization-standard-compliant project
scaffolds through a guided setup flow.

A developer answers a few questions (stack, config, environment
needs), and Project Forge generates a complete base repository —
folder structure, config files, environment setup, coding
standards enforced via linting, and a living STANDARDS.md file.

**Tagline:** _Organization's coding standards, scaffolded
in seconds._

---

## Tech Stack for THIS Application (Project Forge itself)

### Frontend

- Next.js 14 (App Router)
- TypeScript (strict mode)
- Material UI v5 (component library)
- SCSS Modules with BEM naming convention
- Zustand (lightweight state management)
- Axios (API calls via service layer)

### Backend

- Node.js with Express
- TypeScript
- File system operations (for scaffold generation)
- Archiver (ZIP generation for download)

### Dev Tools

- ESLint + Prettier
- Husky (pre-commit hooks)
- lint-staged
- dotenv for environment config

### Folder Structure of Project Forge

```
/project-forge
  /src
    /app                        ← Next.js App Router pages
      /page.tsx                 ← Landing / Stack Selector
      /configure/page.tsx       ← Configuration Interview
      /preview/page.tsx         ← Scaffold Preview
      /generate/page.tsx        ← Download / Generate
      layout.tsx
    /components
      /common
        /Button
          Button.tsx
          Button.module.scss
          index.ts
        /Card
        /StepIndicator
        /Modal
      /forge
        /StackSelector
        /ConfigForm
        /ScaffoldPreview
        /StandardsViewer
    /services
      api.service.ts            ← Axios instance, base config
      forge.service.ts          ← Scaffold generation API calls
    /hooks
      useForge.ts
      useStackConfig.ts
    /store
      forgeStore.ts             ← Zustand store
    /types
      forge.types.ts
      stack.types.ts
    /constants
      stacks.constants.ts
      routes.constants.ts
      api.constants.ts
    /styles
      _variables.scss           ← ALL colors, breakpoints, spacing
      _mixins.scss
      _reset.scss
      global.scss
    /utils
      validator.utils.ts
  /server
    /routes
      forge.routes.ts
    /services
      scaffold.service.ts       ← Core generation logic
      zip.service.ts
    /templates                  ← All scaffold templates per stack
      /react-nextjs
      /nestjs
      /react-vite
      /fastapi
      /react-native
    /standards
      frontend.standards.ts
      backend.standards.ts
      python.standards.ts
    server.ts
  .env.development
  .env.staging
  .env.production
  .env.example
  CLAUDE.md
  STANDARDS.md
  README.md
```

---

## Application Flow (5 Steps)

### Step 1 — Stack Selector (Landing Page)

Display 5 large clickable cards:

- Frontend
- Backend
- Full Stack
- Mobile
- Data / ML Service

Each card shows: icon, title, short description, and available
technology options underneath.

Selecting a card highlights it and shows the tech options for
that type. User picks one tech option (e.g. React + Next.js).
A "Next →" button activates once a selection is made.

### Step 2 — Configuration Interview

Smart form — questions change based on stack selected.
Show a progress indicator at the top.
Group questions in sections (Project Config, Auth, Database,
Environment, Deployment).
All questions are either select dropdowns, radio buttons, or
toggles — no free text except project name.

### Step 3 — Standards Preview

Before generating, show the user exactly what standards will be
enforced in their project. Displayed as a clean readable list
grouped by category (Styling, Components, API, Environment, etc).
User can review and go back if needed.

### Step 4 — Generate & Download

Show a generation progress animation.
Generate the scaffold as a ZIP file.
Provide download button.
Also show the complete folder tree of what was generated.

---

## Coding Standards for PROJECT FORGE ITSELF

(These apply to how we write Project Forge's own code)

### TypeScript

- Strict mode enabled in tsconfig.json
- No use of `any` type — ever
- All props interfaces named [ComponentName]Props
- All API response types declared in /types
- Enums for all fixed option sets (stack types, env types, etc)
- Type exports from a central index.ts in /types

### React / Next.js

- Functional components only
- One component per file
- Named exports only — no anonymous default exports
- Custom hooks for all stateful logic — extracted to /hooks
- No business logic inside components
- No direct fetch() calls — all API calls through /services
- Server Components where possible, Client Components only when
  interactivity is needed (mark with 'use client')
- Loading and error states handled for every async operation

### SCSS / Styling

- Zero inline CSS — no style={{}} anywhere
- All styles in [ComponentName].module.scss
- BEM naming: .block\_\_element--modifier
- Zero hardcoded hex colors — all from \_variables.scss
- New color needed? Declare in \_variables.scss FIRST
- Standard breakpoints only:
  $bp-lg: 1200px
  $bp-md: 900px  
   $bp-sm: 600px
- No px for font sizes — use rem
- No !important anywhere
- Responsive design mobile-first

### \_variables.scss must contain:

```scss
// Breakpoints
$bp-lg: 1200px;
$bp-md: 900px;
$bp-sm: 600px;

// Brand Colors
$color-primary: #1976d2;
$color-primary-dark: #115293;
$color-primary-light: #4791db;
$color-secondary: #dc004e;
$color-background: #0a0a0a;
$color-surface: #1a1a1a;
$color-surface-elevated: #242424;
$color-text-primary: #ffffff;
$color-text-secondary: #aaaaaa;
$color-border: #333333;
$color-success: #4caf50;
$color-warning: #ff9800;
$color-error: #f44336;

// Spacing scale
$spacing-xs: 0.25rem;
$spacing-sm: 0.5rem;
$spacing-md: 1rem;
$spacing-lg: 1.5rem;
$spacing-xl: 2rem;
$spacing-2xl: 3rem;

// Typography
$font-family-primary: 'Inter', sans-serif;
$font-size-xs: 0.75rem;
$font-size-sm: 0.875rem;
$font-size-md: 1rem;
$font-size-lg: 1.25rem;
$font-size-xl: 1.5rem;
$font-size-2xl: 2rem;
$font-size-3xl: 3rem;

// Border radius
$radius-sm: 4px;
$radius-md: 8px;
$radius-lg: 16px;
$radius-full: 9999px;
```

### State Management (Zustand)

- One store file per domain in /store
- No component state for data that is shared across pages
- Store actions co-located with state in same file
- Store typed fully with TypeScript interfaces

### API / Services

- All API calls in /services — never directly in components
- Axios instance configured once in api.service.ts
- Base URL always from environment variable
- All errors caught and normalized before reaching components
- Loading, success, error states always handled

### Environment

- .env.development, .env.staging, .env.production — all present
- .env.example always committed and always up to date
- No hardcoded URLs, ports, or secrets anywhere in code
- All env access through a typed config object —
  never raw process.env in business logic

### File Naming

- Components: PascalCase (StackSelector.tsx)
- Hooks: camelCase prefixed with use (useForge.ts)
- Services: camelCase suffixed with .service (forge.service.ts)
- Constants: camelCase suffixed with .constants (stacks.constants.ts)
- Types: camelCase suffixed with .types (forge.types.ts)
- SCSS modules: match component name (StackSelector.module.scss)

### Git

- Commit message format: type(scope): description
  Types: feat / fix / chore / style / refactor / docs / test
  Example: feat(stack-selector): add mobile card layout
- One feature per commit
- Never commit .env files — only .env.example

---

## Standards That Project Forge GENERATES for Others

### For Generated Frontend Projects (React + Next.js)

1. No inline CSS — all styles in component .scss file
2. BEM naming for all SCSS classes
3. No hardcoded hex colors — all from \_variables.scss
4. Standard breakpoints: 1200 / 900 / 600 from \_variables.scss
5. All API calls through service layer — no fetch in components
6. Axios instance centralized — base URL from env vars
7. .env.development, .env.staging, .env.production always present
8. .env.example always committed
9. No secrets in frontend env vars
10. TypeScript strict mode — no any types
11. Named exports only
12. One component per file

### For Generated Backend Projects (Node.js + NestJS)

1. Controllers handle HTTP only — no business logic
2. Services contain all business logic
3. DTOs for every request body with class-validator
4. Global exception filter for all unhandled errors
5. Never return raw DB entities — use response DTOs
6. All DB config from environment variables
7. Migrations for every schema change
8. JWT guard on all protected routes
9. Rate limiting on all public endpoints
10. Never log passwords, tokens, or PII
11. Typed config module — no raw process.env in logic
12. Separate config files per domain

### For Generated Python Projects (FastAPI)

1. Type hints on every function
2. Pydantic models for all request/response shapes
3. Business logic in /services — not in route handlers
4. BaseSettings for all environment config
5. .env.example always committed

---

## UI Design Direction

- Dark theme by default
- Clean, minimal, developer-tool aesthetic
- Material UI components as base — customized via theme
- Generous whitespace
- Monospace font for any code/folder previews
- Step indicator always visible during the flow
- Smooth transitions between steps
- Mobile responsive

---

## Development Rules for Claude Code

1. Never write inline CSS — use SCSS modules
2. After every component, confirm no TypeScript errors exist
3. Always create the .scss file alongside every component
4. Never use hardcoded strings for routes — use constants
5. Always handle loading and error states
6. After completing each step, run a lint check
7. Keep components small and focused — extract if > 150 lines
8. Ask before making any architectural decision not covered here
9. Commit message for every completed feature
10. Always update .env.example when a new env var is added

---

## Build Order (Follow This Sequence)

### Phase 1 — Foundation

1. Initialize Next.js 14 with TypeScript and App Router
2. Install and configure all dependencies
3. Set up \_variables.scss with full token set
4. Configure ESLint, Prettier, and Stylelint
5. Create base folder structure
6. Set up Zustand store skeleton
7. Set up Axios service skeleton
8. Set up Express backend skeleton
9. Configure all three .env files + .env.example
10. Confirm dev server runs clean

### Phase 2 — Stack Selector (Step 1 UI)

11. Build StackSelector component with 5 cards
12. Build TechOptionSelector sub-component
13. Wire to Zustand store
14. Add routing to /configure on selection

### Phase 3 — Configuration Interview (Step 2 UI)

15. Build ConfigForm with dynamic questions per stack
16. Build form field components (Select, Toggle, Radio group)
17. Add progress indicator component
18. Wire all answers to Zustand store

### Phase 4 — Standards Preview (Step 3 UI)

19. Build StandardsViewer component
20. Pull standards from constants based on selected stack
21. Display grouped, readable list

### Phase 5 — Generation Engine (Backend)

22. Build scaffold template files for React + Next.js
23. Build scaffold template files for NestJS
24. Build scaffold.service.ts generation logic
25. Build zip.service.ts
26. Build /api/generate route
27. Build STANDARDS.md auto-generator

### Phase 6 — Generate & Download (Step 4 UI)

28. Build generation progress UI
29. Build folder tree preview component
30. Wire download button to API
31. Test full end-to-end flow
