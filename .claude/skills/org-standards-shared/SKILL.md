---
name: org-standards-shared
description: Cross-cutting organization coding standards, enforcement tooling, dependency policy, and the dev-experience checklist applied to EVERY generated repo, regardless of stack. Loaded alongside the per-tech scaffold skill.
---

# Organization standards — shared across all stacks

## Scope — initial commit, not an application

Forge sets up the **initial commit** of a project: the standardized folder structure, config,
enforced-standards tooling, dev-experience/agent files, wired skills, and **at most a few tiny
illustrative stubs**. Do **not** implement features, business logic, real endpoints, schemas, or UI
screens, and keep the total to roughly 10–15 files. The deliverable is a project a team would start
from — not a finished product.

These apply to every generated repo. The per-tech `scaffold-<tech>` skill adds stack-specific rules
on top. When emitting `STANDARDS.md` and the compliance report, express each rule as a
`StandardRule`: `text`, `autoEnforced` (bool), and — when enforced — `tool` + `ruleId` + `file`.

## Standards (cross-cutting)

### Version control & commits
- Commit format `type(scope): description` (feat/fix/chore/style/refactor/docs/test).
  _Enforced by commitlint (`commitlint.config.js`) via a commit-msg husky hook._
- Never commit `.env` files; only `.env.example` is committed. _Enforced by `.gitignore`._

### Environment & config
- `.env.development`, `.env.staging`, `.env.production` present as needed; `.env.example` always
  committed and current. _Review-only (presence checked in CI optionally)._
- No hardcoded URLs, ports, or secrets in code — all via typed config / env. _Review-only._
- No secrets in client-exposed env vars. _Review-only._

### Formatting
- Prettier is the single formatter; no style debates. _Enforced by Prettier (`.prettierrc`) +
  `eslint-config-prettier`._
- Lint must pass before commit. _Enforced by husky `pre-commit` + lint-staged._

## Enforcement tooling (emit in every repo)

- **Prettier** — `.prettierrc` (singleQuote, printWidth 100, trailingComma per stack) + `.prettierignore`.
- **ESLint** — stack-appropriate config extending `prettier`; treat `no-unused-vars` and the
  stack's strictness rules as errors.
- **husky + lint-staged** — `.husky/pre-commit` → `npx lint-staged`; `lint-staged` runs
  `eslint --fix` + `prettier --write` on staged files. `prepare: "husky"` script.
- **commitlint** — `commitlint.config.js` (`@commitlint/config-conventional`) + `.husky/commit-msg`.
- **CI** — `.github/workflows/ci.yml` running install → lint → typecheck → build on push/PR.

## Dependency policy

- Use `latest` or caret (`^`) ranges in the manifest — do NOT pin exact versions or invent version
  numbers. The package manager resolves the newest compatible release at install time; the lockfile
  (created by `install`) freezes them thereafter.
- Prefer well-maintained, widely-used packages. Don't add a dependency the task doesn't need.

## Dev-experience checklist (always emit at repo root)

- `.claude/` — `settings.json` and a project `CLAUDE.md` so the repo is Claude-Code-ready.
- `.github/` — the CI workflow + `pull_request_template.md`.
- `.cursor/rules/standards.mdc` — the standards as Cursor rules (mirror `AGENTS.md`).
- `AGENTS.md` — canonical, tool-agnostic agent guide: what the repo is, structure, exact
  run/test/lint/build commands, the enforced conventions, and where standards live.
- `CLAUDE.md` — short Claude Code entry pointing at `AGENTS.md` as the source of truth.
- `STANDARDS.md` — the full standards list with per-rule enforcement notes.

## Verification (developer-run, not during scaffolding)

The generated repo ships its own gates (lint, typecheck, build, CI). A developer can later run
`npm install && npm run lint` to confirm the standards fail on a violation. **Forge does not run
install/lint/build while scaffolding** — scaffolding only lays down files at initial-commit quality.
