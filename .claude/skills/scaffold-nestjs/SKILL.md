---
name: scaffold-nestjs
description: Org scaffolding + enforced standards for Node.js + NestJS + TypeScript backends. Controller/service/DTO layering, class-validator, global exception filter, typed config, JWT guards, and feature-driven starter modules.
---

# Scaffold: NestJS + TypeScript

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  main.ts                    # bootstrap + global ValidationPipe + global exception filter
  app.module.ts
  config/                    # typed config module (@nestjs/config) — no raw process.env in logic
  common/
    filters/                 # global exception filter
    guards/                  # JwtAuthGuard, etc.
    interceptors/
  modules/<domain>/
    <domain>.module.ts
    <domain>.controller.ts   # HTTP only, no business logic
    <domain>.service.ts      # business logic
    dto/                     # request/response DTOs with class-validator
    entities/
  main.ts
test/
```

## Standards (enforce where marked)

- Controllers handle HTTP only; services hold business logic. _Review-only._
- A DTO with `class-validator` for every request body; global `ValidationPipe`
  (`whitelist`, `forbidNonWhitelisted`, `transform`). _Enforced at runtime by the pipe; shape
  review-only._
- Global exception filter for unhandled errors; never return raw DB entities — use response DTOs.
  _Review-only._
- Typed config module (`@nestjs/config`) — no raw `process.env` in business logic. _eslint
  `no-restricted-properties` on `process.env` outside `src/config/**`._
- JWT guard on protected routes; rate limiting on public endpoints. _Review-only (+ `@nestjs/throttler`)._
- Never log passwords, tokens, or PII. _Review-only._
- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`; tsconfig strict._

## Enforcement tooling (emit)

`.eslintrc.js` (parser `@typescript-eslint/parser`, extends `plugin:@typescript-eslint/recommended`,
`plugin:prettier/recommended`; `no-explicit-any: error`; the `process.env` restriction),
`.prettierrc` (singleQuote, trailingComma all, printWidth 100), husky + lint-staged + commitlint,
`.github/workflows/ci.yml` (install → lint → build), `tsconfig.json` (strict, decorators),
`nest-cli.json`.

## Dependency policy

Runtime: `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/config`,
`class-validator`, `class-transformer`, `reflect-metadata`, `rxjs`; add `@nestjs/jwt` +
`@nestjs/passport` + `passport` + `passport-jwt` if auth; `@nestjs/throttler` for rate limiting; a
DB/ORM (e.g. `@nestjs/typeorm`+driver or `prisma`) only if a database feature is present. Dev:
`@nestjs/cli`, `typescript`, `@types/*`, `eslint`, `prettier`, husky, lint-staged, commitlint.
**All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `main.ts` (ValidationPipe + exception filter), a typed `config` module, a health controller,
  one sample `modules/<domain>` with controller + service + DTO.
- `auth` → an auth module (JWT), `JwtAuthGuard`, `JWT_SECRET`/`JWT_EXPIRATION` env keys, a protected
  sample route.
- a database → an ORM module wired from `DATABASE_URL`, one entity + repository + a migration stub.
- Reflect the domain (chat → a `messages` module with a `MessageDto` + service + controller).

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`, and the
`.env` tier + `.env.example` — per `org-standards-shared`.

## Scaffold checklist

- [ ] Layered structure (controller/service/DTO) + global filter + ValidationPipe
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter module(s)
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → build` green
