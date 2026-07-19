# Project Forge

**Organization's coding standards, scaffolded in seconds.**

You describe what you want to build, and Project Forge generates a complete, ready-to-use project — folder structure, config files, linting, coding standards — all wired up and working.

---

## How It Works

There are two ways to use Forge: a **Web UI** and a **CLI**. Both produce the exact same output.

### Flow 1 — Web UI

A 5-step wizard in the browser:

1. **Describe** — You type a plain-English description of your project (e.g. "a realtime chat app with auth and Postgres"). AI reads this and figures out the best tech stack for you.
2. **Confirm Stack** — Forge shows its recommendation (e.g. React + Next.js) with alternatives. You confirm or pick a different one.
3. **Configure** — A short form asks follow-up questions based on your stack: project name, database, auth, package manager, etc. Questions change depending on what you picked.
4. **Preview Standards** — Before anything is generated, you see the exact coding rules that will be enforced in your project (naming conventions, linting rules, folder structure, etc.). You can go back and change things if needed.
5. **Generate & Download** — Forge builds the project and gives you a ZIP file to download. You also see a folder tree of everything that was created.

Under the hood: the Next.js frontend talks to an Express backend. The backend calls a shared generation engine that either uses pre-built templates (for supported stacks — instant, no AI needed) or asks AI to author the scaffold (for custom/unusual stacks).

### Flow 2 — CLI

Same result, from your terminal:

```bash
# Interactive — asks you questions step by step
npm run forge -- --describe "a REST API for inventory management"

# Auto mode — accepts all defaults, no prompts
npm run forge -- --describe "a REST API" --yes

# Replay a previous project setup
npm run forge -- --blueprint project-forge.blueprint.json
```

The CLI walks through the same steps (analyze → pick stack → answer questions → generate), just as terminal prompts instead of a web form. At the end, files are written directly to disk and optionally self-verified (install → lint → typecheck → build).

There's also a quick offline-only mode for supported stacks:

```bash
npm run forge:new -- --tech react-nextjs --name my-app
```

This skips AI entirely and instantly generates a project from built-in templates.

---

## What Gets Generated

Every generated project includes:

- Complete folder structure following org conventions
- Linting & formatting pre-configured (ESLint, Prettier, Stylelint, ruff, etc.)
- Pre-commit hooks (Husky + lint-staged)
- Environment files (.env.development, .env.example, etc.)
- A `STANDARDS.md` documenting every enforced coding rule
- A blueprint file to recreate the same setup later

---

## Supported Stacks

| Category   | Technologies                                                  |
| ---------- | ------------------------------------------------------------- |
| Frontend   | React + Next.js, React + Vite, Angular, Vue + Vite, SvelteKit |
| Backend    | NestJS, Express, Fastify, Django, Go + Gin, FastAPI           |
| Full Stack | Nuxt, T3 (Next.js + tRPC + Prisma)                            |
| Mobile     | React Native (Expo), Flutter                                  |
| Data / ML  | Streamlit, Gradio, FastAPI                                    |
| AI / LLM   | LangChain, Vercel AI SDK, MCP Server                          |

Custom stacks not in this list are also supported — AI generates the scaffold on the fly.

---

## Getting Started

```bash
# Install dependencies
npm install

# Run both the web UI and backend together
npm run dev:all

# Web UI:  http://localhost:3000
# API:     http://localhost:3001
```

For the AI-powered flow (description analysis, custom stacks), set your `ANTHROPIC_API_KEY` in `.env.development`.
