---
name: scaffold-vue-vite
description: Org scaffolding + enforced standards for Vue 3 + Vite + TypeScript SPAs. Composition API + `<script setup>`, Pinia state, service-layer API access, ESLint/Prettier/Stylelint enforcement.
---

# Scaffold: Vue 3 + Vite + TypeScript (SPA)

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  main.ts                    # app entry
  App.vue
  components/<Name>/          # Name.vue + index.ts
  pages/                     # route views (vue-router)
  services/                  # api.service.ts (axios) + <domain>.service.ts
  stores/                    # Pinia stores
  composables/  types/  constants/  styles/  utils/
```

## Standards (enforce where marked)

- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`; tsconfig strict._
- `<script setup lang="ts">` + Composition API; one component per file. _eslint-plugin-vue._
- Named exports; Pinia for shared state — no cross-page component state. _Review._
- API via axios service layer — no `fetch()`/axios calls in components. _eslint `no-restricted-syntax`._
- Zero inline CSS; scoped SCSS / SCSS modules + BEM; no hardcoded hex (tokens from `_variables.scss`);
  breakpoints from variables; rem for font-size; no `!important`. _Stylelint (`color-no-hex`,
  `declaration-no-important`, `selector-class-pattern`, `unit-disallowed-list`)._

## Enforcement tooling (emit)

`.eslintrc.cjs` (`eslint-plugin-vue` + `@typescript-eslint` + `prettier`; the rules above),
`.stylelintrc.json` (`stylelint-config-standard-scss` + BEM/hex/important rules), `.prettierrc`,
husky + lint-staged + commitlint, `.github/workflows/ci.yml` (install → lint → typecheck (`vue-tsc`)
→ build), `vite.config.ts`, `tsconfig.json` (strict), env via `import.meta.env` (`VITE_*`).

## Dependency policy

Runtime: `vue`, `vue-router`, `pinia`, `axios`. Dev: `vite`, `@vitejs/plugin-vue`, `typescript`,
`vue-tsc`, `eslint`, `eslint-plugin-vue`, `prettier`, `sass`, `stylelint`,
`stylelint-config-standard-scss`, husky, lint-staged, commitlint. **All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `main.ts` + `App.vue` + router, `services/api.service.ts` (axios, baseURL from
  `import.meta.env.VITE_API_URL`), a root Pinia store, `styles/_variables.scss`, `types/index.ts`.
- `auth` → an auth store + login page stub + `VITE_*` config.
- a backend/API → a typed domain service + example page consuming it.
- Reflect the domain in a sample page + component.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` (`VITE_*`) — per `org-standards-shared`.

## Scaffold checklist

- [ ] `<script setup>` components + Pinia + service layer + styles tokens
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → typecheck → build` green
