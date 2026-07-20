---
name: forge
description: Set up the INITIAL COMMIT of a new project from a plain-English description — standardized structure, enforced org standards, wired agent skills, and a stub. Deterministic + instant (no app is built). Use when the user wants to start/bootstrap/scaffold a new repo.
---

# Forge — headless project starter

You set up the **initial-commit-level** skeleton of a new project under `./output/<project-name>/`.
Your only reasoning job is **choosing the right stack from the description** — the actual file
generation is deterministic and instant via a script. No app is built; no API key is needed.

## How it works

The heavy lifting is a deterministic generator (`npm run forge:new`) that writes the standardized
skeleton, enforced-standards tooling (eslint/prettier/husky/lint-staged/commitlint/CI), the
dev-experience files (`.claude/` incl. wired org skills, `.github/`, `.cursor/`, `AGENTS.md`,
`CLAUDE.md`, `STANDARDS.md`), and one stub — identically every time. You do NOT hand-write these files.

**All 20 stacks are first-class** (each has its own template — no fallbacks):

- **Frontend:** `react-nextjs`, `react-vite`, `angular`, `vue-vite`, `sveltekit`
- **Backend:** `nestjs`, `express`, `fastify`, `django`, `go-gin`, `fastapi`
- **Full-stack:** `nuxt`, `t3`
- **Mobile:** `react-native`, `flutter`
- **Data/ML:** `streamlit`, `gradio`
- **AI/LLM:** `langchain`, `vercel-ai`, `mcp-server`

The generator also runs `git init` + an initial commit in the new repo (pass `--no-git` to skip).

## Optional DB / ORM / Auth (materialized into the scaffold)

Server-side and full-stack stacks can also wire a database, ORM, and auth strategy — this
materializes a real `.env` + `.env.example`, a `docker-compose.yml` DB service, the ORM
client/schema, and an auth stub. Ask for these only when the stack supports them:

- **Database + ORM + Auth:** `nestjs`, `express`, `fastify`, `nuxt`, `t3`, `react-nextjs`,
  `sveltekit`, `vercel-ai`, `fastapi`, `django`, `go-gin`, `langchain`
- **Pure SPAs / mobile / data-viz** (`react-vite`, `angular`, `vue-vite`, `react-native`,
  `flutter`, `streamlit`, `gradio`, `mcp-server`): **do not** ask — they don't own a DB.

Choices (pass whichever apply; omit or `none` to skip):

- `--db` → `postgres` | `mysql` | `mongodb` | `sqlite`
- `--orm` → Node: `prisma` | `drizzle` | `typeorm` | `mongoose` · Python: `sqlalchemy` |
  `django-orm` | `tortoise` | `beanie` · Go: `gorm` | `sqlc`
- `--auth` → `jwt` | `session` | `oauth`

## Flow (fast)

1. **Read the description** and propose a stack (one of the 20 above) + a one-sentence rationale +
   1–2 alternatives.
2. **One quick exchange:** confirm/override the tech, and ask for the **project name** and
   **package manager** (npm/yarn/pnpm). For a DB/Auth-capable stack, also ask **database**, **ORM**,
   and **auth strategy** (default any of them to "none"). Nothing else.
3. **Run the deterministic generator** from the repo root (writes everything in ~1 second):
   ```bash
   npm run forge:new -- --tech <tech> --name <project-name> --pm <pm> \
     [--db <db>] [--orm <orm>] [--auth <auth>] --out ./output/<project-name>
   ```
4. **Report** the script's output verbatim-ish: the location, file count, standards enforced vs
   review-only, dev-tooling wired, and any DB/ORM/auth materialized. Then offer (do NOT run) the
   proof step: *"cd into `./output/<project-name>` and run `npm install && npm run lint` to see the
   standards fail on a violation."*

## Rules

- Do the stack pick, then run the script. **Do not hand-write scaffold files** — the script is the
  single source of truth and keeps output deterministic.
- Never run `npm install`, lint, build, or `git` yourself — scaffolding only lays down files.
- Everything lands under `./output/<project-name>/` (git-ignored; never the Forge repo root).
- If the user gave a `project-forge.blueprint.json`, read its `stackSelection` + `configAnswers` for
  the tech/name/db/orm/auth and run the same script.
