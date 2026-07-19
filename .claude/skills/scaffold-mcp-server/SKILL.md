---
name: scaffold-mcp-server
description: Org scaffolding + enforced standards for TypeScript MCP (Model Context Protocol) servers using @modelcontextprotocol/sdk. One tool/resource per module, zod input schemas, service-layer logic, least-privilege tool design, typed env, ESLint/Prettier enforcement.
---

# Scaffold: MCP Server (TypeScript)

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  server.ts                 # stdio MCP server bootstrap + tool/resource registration
  config/env.ts             # typed, validated env (zod) — no raw process.env in logic
  tools/<name>.ts           # one tool per module — zod input schema + thin handler
  resources/<name>.ts       # one resource per module
  services/                 # business logic — not in tool handlers
  prompts/                  # versioned prompt templates (if any) — never inline/scattered
  types/
tests/
```

## Standards (enforce where marked)

- One tool/resource per module; business logic in `services/`, not tool handlers. _Review-only._
- **Every tool has a typed `zod` input schema**; validate all tool inputs at the boundary. _Review-only._
- Least-privilege tool design; bound + validate every input. _Review-only._
- **AI safety:** secrets **only via env** (server-side; never hardcoded; never in client-exposed vars).
  _Review-only._
- Never log secrets, prompts-with-PII, or tokens. _Review-only._
- Set token/cost limits + timeouts on any model/network call a tool makes. _Review-only._
- Prompts versioned in `prompts/`, not scattered inline. _Review-only._
- TypeScript strict; no `any`. _eslint `@typescript-eslint/no-explicit-any: error`; tsconfig strict._

## Enforcement tooling (emit)

`.eslintrc.js` (`@typescript-eslint` recommended + `eslint-config-prettier`; `no-explicit-any: error`;
`process.env` restricted outside `config/**`), `.prettierrc`, husky + lint-staged + commitlint,
`.github/workflows/ci.yml` (install → lint → build), `tsconfig.json` (strict), `config/env.ts` (zod).

## Dependency policy

Runtime: `@modelcontextprotocol/sdk`, `zod`. Dev: `typescript`, `tsx`, `@types/node`, `eslint`,
`@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`, `eslint-config-prettier`, `prettier`,
husky, lint-staged, commitlint. **All `latest`/caret — never pinned.**

## Starter-code guidance (from detectedFeatures)

- Always: `src/server.ts` (stdio transport, registers one example tool), `src/tools/<name>.ts` with a
  zod input schema delegating to `src/services/`, `src/config/env.ts` (zod), a `tests/` stub.
- a data source → a service reading it + a `resources/<name>.ts` exposing it read-only.
- an external API tool → keys via `config/env.ts`, timeout + bounded input on the call.
- Reflect the domain (name the example tool after it).

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` — per `org-standards-shared`. Include a `README` with build + stdio-launch steps.

## Scaffold checklist

- [ ] One tool/resource per module + zod input schema on every tool + service-layer logic
- [ ] Least-privilege design + input validation + secrets via env only
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter code
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → build` green
