---
name: scaffold-react-nextjs
description: Org scaffolding + enforced coding standards for React + Next.js 14 (App Router) + TypeScript projects. Directory conventions, ESLint/Prettier/Stylelint enforcement, SCSS-module + BEM rules, service-layer API access, and feature-driven starter code.
---

# Scaffold: React + Next.js 14 (App Router) + TypeScript

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  app/                      # App Router pages/layouts
    layout.tsx
    page.tsx
    globals.scss
  components/<Name>/        # one component per folder: Name.tsx + Name.module.scss + index.ts
  services/                 # api.service.ts (axios instance) + <domain>.service.ts
  hooks/                    # use*.ts — all stateful logic
  store/                    # zustand stores (if state is shared across pages)
  types/                    # *.types.ts + index.ts barrel
  constants/                # *.constants.ts (routes, api endpoints)
  styles/                   # _variables.scss, _mixins.scss, global.scss
  utils/
```

## Standards (enforce where marked)

### TypeScript
- Strict mode on. _eslint `@typescript-eslint/no-explicit-any`: error; `tsconfig` `strict:true`._
- Named exports only; one component per file. _eslint `import/no-default-export` on `src/components/**`._
- Props interfaces named `<Component>Props`; API types in `src/types`. _Review-only._

### React / Next.js
- Functional components only; Server Components by default, `'use client'` only when interactive.
  _Review-only._
- No business logic in components; extract to `hooks/` and `services/`. _Review-only._
- No `fetch()` in components — all API calls via the service layer. _eslint `no-restricted-globals`
  / custom `no-restricted-syntax` on `src/components/**` + `src/app/**`._
- Axios instance centralized; base URL from env. _Review-only (pattern), plus the above lint._
- Loading + error states handled for every async operation. _Review-only._

### SCSS / Styling
- Zero inline CSS (`style={{}}`). _eslint `react/forbid-dom-props`/`react/no-unknown-property`
  config + Stylelint; flag `style=` in `.tsx` via `no-restricted-syntax` (JSXAttribute[name.name='style'])._
- Styles in `<Component>.module.scss`; BEM `.block__element--modifier`. _Stylelint
  `selector-class-pattern`._
- No hardcoded hex — use `_variables.scss`. _Stylelint `color-no-hex` (allow in `_variables.scss`)._
- Breakpoints only from `_variables.scss` (1200/900/600); rem for font-size; no `!important`.
  _Stylelint `declaration-no-important`; `unit-disallowed-list` for px on font-size._

## Enforcement tooling (emit)

- `.eslintrc.json` — extends `next/core-web-vitals`, `next/typescript`, `prettier`; rules:
  `@typescript-eslint/no-explicit-any: error`, the `no-restricted-syntax` for inline `style=` and
  in-component `fetch`, `import/no-default-export` scoped to `src/components/**`.
- `.stylelintrc.json` — extends `stylelint-config-standard-scss`; `color-no-hex`,
  `declaration-no-important`, `selector-class-pattern` (BEM), `unit-disallowed-list` px on font-size.
- `.prettierrc` — singleQuote, printWidth 100, trailingComma es5.
- husky + lint-staged (run eslint + stylelint + prettier on staged files), commitlint, CI — per
  `org-standards-shared`. `next.config.mjs` with `sassOptions.includePaths: ['./src/styles']`.

## Dependency policy

Runtime: `next`, `react`, `react-dom`, `axios`; add `zustand` if shared state, `next-auth` if
auth. Dev: `typescript`, `@types/*`, `eslint`, `eslint-config-next`, `prettier`,
`eslint-config-prettier`, `sass`, `stylelint`, `stylelint-config-standard-scss`, `husky`,
`lint-staged`, `@commitlint/{cli,config-conventional}`. **All as `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `src/styles/_variables.scss` (color/spacing/breakpoint tokens), `src/services/api.service.ts`
  (axios instance, baseURL from `NEXT_PUBLIC_API_URL`, error-normalizing interceptor), a typed
  `src/app/layout.tsx` + `page.tsx`, a `src/types/index.ts`.
- `auth` → `next-auth` route handler + a `useAuth` hook + `AUTH_SECRET` in `.env.example`.
- `realtime` → a client hook stub (`useRealtime`) + a documented WS/SSE service; note the transport.
- a database (`postgres`/`mysql`/`mongodb`) → a typed data-access service + `DATABASE_URL` env key +
  an example model/type; do not hardcode a DB client choice the user didn't ask for.
- Reflect the described domain (e.g. a chat app → a `Message` type + a messages service + a sample
  page rendering them).

## Dev-experience checklist

Emit `.claude/` (settings.json + project CLAUDE.md), `.github/` (CI + PR template), `.cursor/rules`,
root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md` — per `org-standards-shared`. The `.env` files per the
chosen environment tier; `.env.example` always.

## Scaffold checklist

- [ ] Folder structure above
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code (not empty)
- [ ] Deps as latest/ranges
- [ ] Dev-experience files + AGENTS.md/CLAUDE.md/STANDARDS.md + compliance report
- [ ] `install → lint → typecheck → build` green
