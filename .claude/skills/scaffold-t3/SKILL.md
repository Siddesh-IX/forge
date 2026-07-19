---
name: scaffold-t3
description: Org scaffolding + enforced standards for the T3 stack — Next.js (App Router) + tRPC + Prisma + TypeScript. End-to-end type safety, router/service logic, typed env, SCSS + BEM, ESLint/Prettier/Stylelint enforcement.
---

# Scaffold: T3 — Next.js (App Router) + tRPC + Prisma + TypeScript

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  app/                      # App Router pages/layouts
  components/<Name>/        # Name.tsx + Name.module.scss + index.ts
  server/api/
    trpc.ts                 # tRPC init/context
    root.ts                 # app router
    routers/<domain>.ts     # procedures + business logic (or delegate to services/)
  server/db.ts              # Prisma client singleton
  services/                 # domain logic used by routers
  trpc/                     # client hooks (react-query provider)
  env.js                    # @t3-oss/env-nextjs schema
  types/  styles/  utils/
prisma/schema.prisma
```

## Standards (enforce where marked)

- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`; tsconfig strict._
- End-to-end type safety via tRPC — no untyped API layer. _Review-only._
- Business logic in tRPC routers/services — not in components. _Review-only._
- No `fetch()` in components — use tRPC client hooks. _eslint `no-restricted-syntax` on `src/components/**`/`src/app/**`._
- Prisma migration for every schema change (`prisma migrate`). _Review-only + CI note._
- Env validated via `@t3-oss/env-nextjs`; never raw `process.env`, never secrets in `NEXT_PUBLIC_*`. _Review-only (schema is the gate)._
- Named exports only on components. _eslint `import/no-default-export` on `src/components/**`._
- Zero inline CSS; SCSS modules + BEM; no hardcoded hex; rem for font-size; no `!important`.
  _Stylelint (`color-no-hex`, `declaration-no-important`, `selector-class-pattern`, `unit-disallowed-list`)._

## Enforcement tooling (emit)

`.eslintrc.cjs` (`next/core-web-vitals` + `@typescript-eslint` + `prettier`; rules above),
`.stylelintrc.json` (`stylelint-config-standard-scss` + BEM/hex/important rules), `.prettierrc`,
husky + lint-staged + commitlint, `.github/workflows/ci.yml` (install → lint → typecheck → build;
run `prisma generate` + `prisma migrate deploy` in CI).

## Dependency policy

Runtime: `next`, `react`, `react-dom`, `@trpc/server`, `@trpc/client`, `@trpc/react-query`,
`@tanstack/react-query`, `@prisma/client`, `zod`, `@t3-oss/env-nextjs`. Dev: `prisma`, `typescript`,
`@types/*`, `eslint`, `eslint-config-next`, `prettier`, `eslint-config-prettier`, `sass`, `stylelint`,
`stylelint-config-standard-scss`, `husky`, `lint-staged`, `@commitlint/{cli,config-conventional}`.
**All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `env.js` schema, `server/api/trpc.ts` + `root.ts` + one example router, `server/db.ts`,
  `trpc/` client provider, a minimal `prisma/schema.prisma`, `types/index.ts`, `styles/_variables.scss`.
- `auth` → NextAuth adapter + protected-procedure helper + `AUTH_SECRET` in `env.js`/`.env.example`.
- a database → the relevant Prisma model + a service + `DATABASE_URL` env key + an example query router.
- Reflect the described domain in a Prisma model + tRPC router + sample page consuming the hook.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` — per `org-standards-shared`.

## Scaffold checklist

- [ ] tRPC routers/services + Prisma + typed `env.js` + styles tokens
- [ ] Enforcement configs wired to husky + CI (with Prisma migrate)
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → typecheck → build` green
