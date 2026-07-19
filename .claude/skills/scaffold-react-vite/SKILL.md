---
name: scaffold-react-vite
description: Org scaffolding + enforced standards for React + Vite + TypeScript SPAs. Component-per-folder structure, SCSS-module + BEM, service-layer API access, ESLint/Prettier/Stylelint enforcement.
---

# Scaffold: React + Vite + TypeScript (SPA)

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  main.tsx                  # app entry
  App.tsx
  components/<Name>/         # Name.tsx + Name.module.scss + index.ts
  pages/                    # route views (react-router)
  services/                 # api.service.ts (axios) + <domain>.service.ts
  hooks/  store/  types/  constants/  styles/  utils/
```

## Standards (enforce where marked)

- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`; tsconfig strict._
- Named exports only; one component per file. _eslint `import/no-default-export` on `src/components/**`._
- No `fetch()` in components — service layer only. _eslint `no-restricted-syntax`._
- Zero inline CSS; SCSS modules + BEM; no hardcoded hex; breakpoints from `_variables.scss`; rem for
  font-size; no `!important`. _Stylelint (`color-no-hex`, `declaration-no-important`,
  `selector-class-pattern`, `unit-disallowed-list`) + `no-restricted-syntax` for `style=`._

## Enforcement tooling (emit)

`.eslintrc.cjs` (`@typescript-eslint` + `react-hooks` + `prettier`; the rules above),
`.stylelintrc.json` (`stylelint-config-standard-scss` + BEM/hex/important rules), `.prettierrc`,
husky + lint-staged + commitlint, `.github/workflows/ci.yml` (install → lint → typecheck → build),
`vite.config.ts`, `tsconfig.json` (strict), env via `import.meta.env` (`VITE_*`).

## Dependency policy

Runtime: `react`, `react-dom`, `react-router-dom`, `axios`; `zustand` if shared state. Dev: `vite`,
`@vitejs/plugin-react`, `typescript`, `@types/*`, `eslint`, `prettier`, `sass`, `stylelint`,
`stylelint-config-standard-scss`, husky, lint-staged, commitlint. **All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `main.tsx` + `App.tsx` + router, `services/api.service.ts` (axios, baseURL from
  `import.meta.env.VITE_API_URL`), `styles/_variables.scss`, `types/index.ts`.
- `auth` → an auth context/hook + login page stub + `VITE_*` config.
- a backend/API → a typed domain service + example page consuming it.
- Reflect the domain in a sample page + component.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` (`VITE_*`) — per `org-standards-shared`.

## Scaffold checklist

- [ ] Component-per-folder + service layer + styles tokens
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → typecheck → build` green
