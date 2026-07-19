---
name: forge
description: Set up the INITIAL COMMIT of a new project from a plain-English description — standardized structure, enforced org standards, wired agent skills, and a stub. Deterministic + instant (no app is built). Use when the user wants to start/bootstrap/scaffold a new repo.
---

# Project Forge — headless project starter

You set up the **initial-commit-level** skeleton of a new project under `./output/<project-name>/`.
Your only reasoning job is **choosing the right stack from the description** — the actual file
generation is deterministic and instant via a script. No app is built; no API key is needed.

## How it works

The heavy lifting is a deterministic generator (`npm run forge:new`) that writes the standardized
skeleton, enforced-standards tooling (eslint/prettier/husky/lint-staged/commitlint/CI), the
dev-experience files (`.claude/` incl. wired org skills, `.github/`, `.cursor/`, `AGENTS.md`,
`CLAUDE.md`, `STANDARDS.md`), and one stub — identically every time. You do NOT hand-write these files.

All seven stacks are first-class: `react-nextjs`, `react-vite`, `nestjs`, `express`, `fastapi`,
`react-native`, `flutter`. The generator also runs `git init` + an initial commit in the new repo
(pass `--no-git` to skip).

## Flow (fast)

1. **Read the description** and propose a stack: `tech` (one of `react-nextjs`, `react-vite`,
   `nestjs`, `express`, `fastapi`, `react-native`, `flutter`) + a one-sentence rationale + 1–2
   alternatives.
2. **One quick exchange:** let the user confirm or override the tech, and ask for the **project name**
   and **package manager** (npm/yarn/pnpm). Nothing else.
3. **Run the deterministic generator** from the repo root (this writes everything in ~1 second):
   ```bash
   npm run forge:new -- --tech <tech> --name <project-name> --pm <pm> --out ./output/<project-name>
   ```
4. **Report** the script's output verbatim-ish: the location, file count, standards enforced vs
   review-only, and dev-tooling wired. Then offer (do NOT run) the proof step:
   *"cd into `./output/<project-name>` and run `npm install && npm run lint` to see the standards fail
   on a violation."*

## Rules

- Do the stack pick, then run the script. **Do not hand-write scaffold files** — the script is the
  single source of truth and keeps output deterministic.
- Never run `npm install`, lint, build, or `git` yourself — scaffolding only lays down files.
- Everything lands under `./output/<project-name>/` (git-ignored; never the Forge repo root).
- If the user gave a `project-forge.blueprint.json`, read its `stackSelection` for the tech/name and
  run the same script.
