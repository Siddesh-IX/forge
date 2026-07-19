---
name: scaffold-fastify
description: Org scaffolding + enforced standards for Node.js + Fastify + TypeScript APIs. Plugin-based routing, thin handlers, service-layer business logic, schema-validated I/O, typed config, centralized error handler, ESLint/Prettier enforcement.
---

# Scaffold: Node.js + Fastify + TypeScript (API)

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  server.ts                 # app factory + listen; /health route stub
  plugins/                  # Fastify plugins (cors, helmet, error handler)
  routes/<domain>/          # route plugin — registers handlers, thin
  controllers/              # request/reply handlers — no business logic
  services/                 # business logic lives here
  schemas/                  # JSON Schema / zod request+response shapes
  config/env.ts             # typed, validated config (zod + dotenv)
  types/  utils/
```

## Standards (enforce where marked)

- Routes registered as Fastify plugins; handlers/controllers stay thin; business logic in services.
  _Directory layering + review._
- Request/response validated via schema (JSON Schema or zod through a type provider). _Fastify schema
  on every route; review._
- Typed, validated config — no raw `process.env` in logic. _zod-parsed `config/env.ts`; eslint
  `no-restricted-syntax` on `process.env` outside that module._
- Centralized error handling via `setErrorHandler`. _Single error plugin; review._
- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`; tsconfig strict._

## Enforcement tooling (emit)

`.eslintrc.js` (`@typescript-eslint` + `prettier`; the rules above), `.prettierrc`,
husky + lint-staged + commitlint, `.github/workflows/ci.yml` (install → lint → build),
`tsconfig.json` (strict), typed env module (`config/env.ts` via zod + dotenv),
`src/server.ts` with a `/health` route stub.

## Dependency policy

Runtime: `fastify`, `@fastify/cors`, `@fastify/helmet`, `zod`, `dotenv`. Dev: `typescript`, `tsx`,
`@types/node`, `eslint`, `@typescript-eslint/*`, `eslint-config-prettier`, `prettier`, `husky`,
`lint-staged`, `@commitlint/*`. **All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `server.ts` app factory + `/health`, error-handler plugin, `config/env.ts` (zod-validated),
  one `routes/<domain>` plugin + matching service + schema.
- `auth` → a JWT plugin/hook stub + protected route example + config keys.
- a database → a typed service accessing it + connection config in `env.ts`.
- Reflect the domain in a sample route + service + schema.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` — per `org-standards-shared`.

## Scaffold checklist

- [ ] Plugin routes + thin handlers + service layer + schemas
- [ ] Typed env + centralized error handler
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → build` green
