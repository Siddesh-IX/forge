---
name: scaffold-nuxt
description: Org scaffolding + enforced standards for Nuxt 3 (Vue) + TypeScript fullstack apps. Thin server/api routes, composable/service logic, Pinia state, runtimeConfig env, SCSS + BEM, ESLint/Prettier/Stylelint enforcement.
---

# Scaffold: Nuxt 3 (Vue) + TypeScript (fullstack)

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
app.vue                     # root
pages/                      # file-based routes
components/<Name>/          # Name.vue + optional Name.module.scss + index.ts
composables/                # use*.ts — typed service composables + stateful logic
services/                   # <domain>.service.ts ($fetch wrappers, typed)
server/api/                 # thin route handlers → delegate to composables/services
stores/                     # Pinia stores (shared state)
types/  assets/styles/  utils/
nuxt.config.ts
```

## Standards (enforce where marked)

- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`; `nuxt.config` `typescript.strict: true`._
- `server/api` handlers stay thin — logic in `composables/`/`services/`. _Review-only._
- Data via `useFetch`/`$fetch` wrapped in typed service composables — not raw in components. _Review-only._
- Env via `runtimeConfig` only; never raw `process.env` in components. _eslint `no-restricted-properties` on `process.env` in `components/**`/`pages/**`._
- Pinia for shared state; store per domain. _Review-only._
- Zero inline CSS; scoped SCSS / SCSS modules + BEM; no hardcoded hex; rem for font-size; no `!important`.
  _Stylelint (`color-no-hex`, `declaration-no-important`, `selector-class-pattern`, `unit-disallowed-list`)._

## Enforcement tooling (emit)

`eslint.config.mjs` (`@nuxt/eslint` + `eslint-plugin-vue` + `@typescript-eslint` + `prettier`; rules above),
`.stylelintrc.json` (`stylelint-config-standard-scss` + BEM/hex/important rules), `.prettierrc`,
husky + lint-staged + commitlint, `.github/workflows/ci.yml` (install → lint → typecheck (`nuxi typecheck`/`vue-tsc`) → build).

## Dependency policy

Runtime: `nuxt`, `vue`, `pinia`. Dev: `typescript`, `vue-tsc`, `@nuxt/eslint`, `eslint`, `eslint-plugin-vue`,
`@typescript-eslint/*`, `prettier`, `eslint-config-prettier`, `sass`, `stylelint`, `stylelint-config-standard-scss`,
`husky`, `lint-staged`, `@commitlint/{cli,config-conventional}`. **All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `app.vue` + a sample `pages/index.vue`, a typed service composable (`composables/useApi.ts`
  wrapping `$fetch`, baseURL from `runtimeConfig.public.apiBase`), one thin `server/api/` handler, `types/index.ts`.
- `auth` → an auth composable/Pinia store + login page stub + `runtimeConfig` secret in `.env.example`.
- a backend/API → a typed domain service composable + example page consuming it.
- a database → a typed data-access service + `runtimeConfig` DB key + example model/type.
- Reflect the described domain in a sample page + component.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` — per `org-standards-shared`.

## Scaffold checklist

- [ ] Thin `server/api` + composable/service layer + Pinia + styles tokens
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → typecheck → build` green
