---
name: scaffold-vercel-ai
description: Org scaffolding + enforced standards for TypeScript + Vercel AI SDK on Next.js 14 (App Router). Server-only AI calls, streaming via streamText, service-layer logic, typed env, SCSS-module + BEM, ESLint/Prettier/Stylelint enforcement.
---

# Scaffold: Vercel AI SDK (Next.js + TypeScript)

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
app/
  layout.tsx  page.tsx
  api/chat/route.ts         # server route handler — AI calls live here only
  actions/                  # server actions (optional)
components/<Name>/           # Name.tsx + Name.module.scss + index.ts
services/                   # provider/model wiring + business logic
lib/env.ts                  # typed, validated env (zod) — server-only keys
prompts/                    # versioned prompt templates — never inline/scattered
types/  styles/
```

## Standards (enforce where marked)

- **All AI calls server-side only** (route handlers / server actions); provider keys NEVER reach the
  client. _Review-only + eslint restriction on client components._
- **AI safety:** keys/secrets **only via env** (never hardcoded; never in `NEXT_PUBLIC_*`). _Review-only._
- Never log secrets, prompts-with-PII, or tokens. _Review-only._
- Validate + bound user input; set token/cost limits + timeouts on every model call. _Review-only._
- Prompts versioned in `prompts/`, not scattered inline. _Review-only._
- Streaming via the AI SDK (`streamText`); business logic in `services/`. _Review-only._
- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`; tsconfig strict._
- Named exports only; one component per file. _eslint `import/no-default-export` on `components/**`._
- Zero inline CSS; SCSS modules + BEM; no hardcoded hex; breakpoints/rem from tokens; no `!important`.
  _Stylelint (`color-no-hex`, `declaration-no-important`, `selector-class-pattern`) + `style=` restriction._

## Enforcement tooling (emit)

`.eslintrc.json` (`@typescript-eslint` + `import/no-default-export` on components + `prettier`),
`.stylelintrc.json` (`stylelint-config-standard-scss` + BEM/hex/important rules), `.prettierrc`,
husky + lint-staged + commitlint, `.github/workflows/ci.yml` (install → lint → typecheck → build),
`tsconfig.json` (strict), `lib/env.ts` (zod; server-only keys).

## Dependency policy

Runtime: `next`, `react`, `react-dom`, `ai`, `@ai-sdk/openai`, `zod`. Dev: `typescript`, `@types/*`,
`eslint`, `prettier`, `sass`, `stylelint`, `stylelint-config-standard-scss`, husky, lint-staged,
commitlint. **All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `app/api/chat/route.ts` streaming stub (`streamText`) calling a `services/` module that
  reads a template from `prompts/`, `lib/env.ts` (zod, server-only key), `styles/_variables.scss`.
- a chat UI → a client component posting to `/api/chat` + a `Name.module.scss`.
- `auth` → a gate on the route handler + `*_SECRET` env.
- Reflect the domain in a sample page + service.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` (server-only keys) — per `org-standards-shared`.

## Scaffold checklist

- [ ] Server-only AI calls + keys via env (never `NEXT_PUBLIC_*`) + `prompts/`
- [ ] Token/cost limits + timeouts + input validation on model calls
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → typecheck → build` green
