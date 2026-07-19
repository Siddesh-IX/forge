---
name: scaffold-angular
description: Org scaffolding + enforced standards for Angular + TypeScript SPAs. Standalone components, smart/presentational split, DI service-layer API access, angular-eslint/Prettier/Stylelint enforcement.
---

# Scaffold: Angular + TypeScript (SPA)

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  main.ts                    # bootstrapApplication entry
  app/
    app.component.ts          # standalone root
    app.routes.ts             # central routing
    components/<name>/         # name.component.ts + .html + .scss
    pages/                    # smart/container views
    services/                 # api.service.ts (HttpClient) + <domain>.service.ts
    models/  guards/  interceptors/
  environments/              # environment.ts + environment.prod.ts
  styles/                    # _variables.scss + global.scss
```

## Standards (enforce where marked)

- TypeScript strict; no `any`; strict templates. _tsconfig `strict` + `strictTemplates`; eslint
  `@typescript-eslint/no-explicit-any: error`._
- Standalone components only; smart/presentational split. _angular-eslint component conventions._
- API via DI service layer wrapping `HttpClient` — never scattered `HttpClient` calls in components.
  _Review + eslint `no-restricted-syntax`._
- Named exports; one component per file. _eslint._
- Zero inline CSS; SCSS + BEM; no hardcoded hex (tokens from `_variables.scss`); breakpoints from
  variables; rem for font-size; no `!important`. _Stylelint (`color-no-hex`, `declaration-no-important`,
  `selector-class-pattern`, `unit-disallowed-list`)._

## Enforcement tooling (emit)

`.eslintrc.json` (`angular-eslint` + `@typescript-eslint` + `prettier`; the rules above),
`.stylelintrc.json` (`stylelint-config-standard-scss` + BEM/hex/important rules), `.prettierrc`,
husky + lint-staged + commitlint, `.github/workflows/ci.yml` (install → lint → build),
`angular.json`, `tsconfig.json` (strict), env via `environment.ts` files.

## Dependency policy

Runtime: `@angular/*` (core, common, router, forms, platform-browser). Dev: `@angular/cli`,
`angular-eslint`, `typescript`, `eslint`, `prettier`, `stylelint`, `stylelint-config-standard-scss`,
husky, lint-staged, commitlint. **All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `main.ts` bootstrap + `app.routes.ts`, `services/api.service.ts` (HttpClient wrapper,
  baseURL from `environment.apiUrl`), `styles/_variables.scss`, a `models/index.ts`.
- `auth` → an auth service + guard + login page stub + `environment` config.
- a backend/API → a typed domain service + example page consuming it.
- Reflect the domain in a sample page + presentational component.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` mirrored into `environment.ts` — per `org-standards-shared`.

## Scaffold checklist

- [ ] Standalone components + smart/presentational + DI service layer
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → build` green
