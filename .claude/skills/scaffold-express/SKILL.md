---
name: scaffold-express
description: Org scaffolding + enforced standards for Node.js + Express + TypeScript APIs. Router/controller/service layering, typed config, centralized error middleware, validation, ESLint/Prettier enforcement.
---

# Scaffold: Express + TypeScript

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  server.ts                 # app bootstrap, middleware, route mounting, listen
  config/env.ts             # typed, validated env (zod) — no raw process.env in logic
  routes/<domain>.routes.ts # thin routers
  controllers/              # HTTP only
  services/                 # business logic
  middleware/               # error handler, auth, rate limiter
  types/
tests/
```

## Standards (enforce where marked)

- Controllers/routers handle HTTP only; services hold business logic. _Review-only._
- Typed, validated config (zod) — no raw `process.env` in business logic. _eslint
  `no-restricted-properties` on `process.env` outside `src/config/**`._
- Centralized error-handling middleware; never leak stack traces in prod responses. _Review-only._
- Validate request bodies (zod) at the boundary. _Review-only._
- Security middleware: `helmet`, CORS allowlist, rate limiting on public routes. _Review-only._
- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`._

## Enforcement tooling (emit)

`.eslintrc.json` (`@typescript-eslint` recommended + `prettier`; `no-explicit-any: error`; the
`process.env` restriction), `.prettierrc`, husky + lint-staged + commitlint, `.github/workflows/ci.yml`
(install → lint → typecheck → build), `tsconfig.json` (strict), `tsx`/`tsup` for dev/build.

## Dependency policy

Runtime: `express`, `cors`, `helmet`, `zod`, `dotenv`; add `jsonwebtoken` if auth,
`express-rate-limit` for throttling, an ORM/driver if a database. Dev: `typescript`, `@types/*`,
`tsx`, `eslint`, `prettier`, husky, lint-staged, commitlint. **All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `server.ts` (helmet + CORS + json + error middleware + health route), `config/env.ts`
  (zod), one sample `routes/controllers/services` triple + a zod request schema.
- `auth` → JWT middleware + `JWT_SECRET` env + a protected route.
- a database → a typed data-access service from `DATABASE_URL` + one model + query example.
- Reflect the domain (chat → a messages router/service + `Message` type).

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`, `.env`
tier + `.env.example` — per `org-standards-shared`.

## Scaffold checklist

- [ ] Layered structure + typed env + error middleware + security middleware
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → typecheck → build` green
