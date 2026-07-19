---
name: scaffold-sveltekit
description: Org scaffolding + enforced standards for SvelteKit + TypeScript apps. `load`-function data fetching, service-layer API access, Svelte stores, ESLint/Prettier/Stylelint enforcement.
---

# Scaffold: SvelteKit + TypeScript

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  app.html
  routes/                    # +page.svelte, +page.ts (load), +layout.svelte
  lib/
    components/<Name>/         # Name.svelte + index.ts
    services/                 # api.service.ts (fetch wrapper) + <domain>.service.ts
    stores/                   # Svelte stores for shared state
    types/  utils/
  styles/                    # _variables.scss + global.scss
```

## Standards (enforce where marked)

- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`; tsconfig strict._
- Data fetching in `load` functions; components stay presentational. _Review._
- API/service access in `src/lib/services` — no ad-hoc fetch in components. _eslint `no-restricted-syntax`._
- Named exports; Svelte stores for shared state. _eslint-plugin-svelte._
- Zero inline CSS; SCSS + BEM; no hardcoded hex (tokens from `_variables.scss`); breakpoints from
  variables; rem for font-size; no `!important`. _Stylelint (`color-no-hex`, `declaration-no-important`,
  `selector-class-pattern`, `unit-disallowed-list`)._

## Enforcement tooling (emit)

`.eslintrc.cjs` (`eslint-plugin-svelte` + `@typescript-eslint` + `prettier`; the rules above),
`.stylelintrc.json` (`stylelint-config-standard-scss` + BEM/hex/important rules), `.prettierrc`
(+ `prettier-plugin-svelte`), husky + lint-staged + commitlint, `.github/workflows/ci.yml`
(install → lint → `svelte-check` → build), `svelte.config.js`, `vite.config.ts`, `tsconfig.json`
(strict), env via `$env/static/*` (`PUBLIC_*` for client).

## Dependency policy

Runtime: `@sveltejs/kit`, `svelte`. Dev: `vite`, `@sveltejs/adapter-auto`, `typescript`,
`svelte-check`, `eslint`, `eslint-plugin-svelte`, `prettier`, `prettier-plugin-svelte`, `sass`,
`stylelint`, `stylelint-config-standard-scss`, husky, lint-staged, commitlint.
**All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: a root `+layout.svelte` + sample `+page.svelte`/`+page.ts`, `lib/services/api.service.ts`
  (fetch wrapper, baseURL from `$env/static/public`), a store, `styles/_variables.scss`, `lib/types`.
- `auth` → an auth store + login route stub + `PUBLIC_*` config.
- a backend/API → a typed domain service + example route with a `load` consuming it.
- Reflect the domain in a sample route + component.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` (`PUBLIC_*`) — per `org-standards-shared`.

## Scaffold checklist

- [ ] `load`-based fetching + service layer + stores + styles tokens
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → svelte-check → build` green
