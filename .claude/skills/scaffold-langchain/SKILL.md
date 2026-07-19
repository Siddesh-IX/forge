---
name: scaffold-langchain
description: Org scaffolding + enforced standards for Python + LangChain LLM/RAG/agent services exposed via FastAPI. Chains/agents in modules, service-layer logic, retrieval behind an interface, typed BaseSettings config, ruff/black/mypy enforcement.
---

# Scaffold: LangChain (Python + FastAPI)

Load alongside `org-standards-shared`. Python deps are unpinned or `>=` ranges in
`requirements.txt`/`pyproject.toml` (let pip resolve) — do not invent exact pins.

## Directory conventions

```
app/
  main.py                 # FastAPI() app + router includes + /health + exception handlers
  core/
    config.py             # pydantic-settings BaseSettings (env config + provider keys)
  api/routes/<domain>.py  # thin route handlers — no chain/business logic
  services/<domain>.py    # chains/agents + business logic
  retrieval/store.py      # vectorstore behind an interface (swap-able backend)
  prompts/                # versioned prompt templates — never inline/scattered
  models/                 # Pydantic request/response models
tests/
```

## Standards (enforce where marked)

- Type hints on every function. _Enforced by mypy (`mypy app`)._
- Chains/agents in modules; business logic in `services/`, not route handlers. _Review-only._
- Retrieval/vectorstore behind an interface (protocol/ABC). _Review-only._
- `BaseSettings` (pydantic-settings) for all config + provider keys; no bare `os.environ` in logic. _Review-only._
- **AI safety:** API keys/provider secrets **only via env** (server-side; never hardcoded). _Review-only._
- Never log secrets, prompts-with-PII, or tokens. _Review-only._
- Validate + bound user input; set token/cost limits + timeouts on every model call. _Review-only._
- Prompts kept versioned in `prompts/`, not scattered inline. _Review-only._
- Formatting via black + ruff; no unused imports. _Enforced by black (`--check`) + ruff._

## Enforcement tooling (emit)

`pyproject.toml` with `[tool.ruff]`, `[tool.black]`, `[tool.mypy]` (`disallow_untyped_defs`);
`requirements.txt`, `requirements-dev.txt`; `.pre-commit-config.yaml` (ruff + black + mypy hooks) —
the Python analog of husky/lint-staged; `.github/workflows/ci.yml` running `ruff check`,
`black --check`, `mypy`, and `pytest`; `.gitignore`; `.env.example` (e.g. `OPENAI_API_KEY=`).

## Dependency policy

Runtime: `langchain`, `langchain-core`, `fastapi`, `uvicorn[standard]`, `pydantic`,
`pydantic-settings`; a provider integration + vectorstore client if RAG. Dev: `ruff`, `black`,
`mypy`, `pytest`, `pre-commit`. Use unpinned or `>=` ranges — do not pin exact versions.

## Starter-code guidance (from detectedFeatures)

- Always: `app/main.py` with `/health`, `app/core/config.py` (BaseSettings + keys), one
  `services/<domain>.py` chain module reading a template from `prompts/`, a Pydantic request/response
  model, `tests/test_health.py`.
- `rag`/retrieval → a `retrieval/store.py` interface + one backend impl + an ingest/query service.
- `agent` → a tools registry + a bounded agent executor (max-iterations, timeout).
- Reflect the domain (chat → a `Message` schema + chat service + route).

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`, and
`.env.example` — per `org-standards-shared`. Include a `README` with `python -m venv` + install +
`uvicorn app.main:app --reload` steps.

## Scaffold checklist

- [ ] routes/services/prompts/retrieval split + BaseSettings config + keys via env only
- [ ] Token/cost limits + timeouts + input validation on model calls
- [ ] ruff/black/mypy wired to pre-commit + CI
- [ ] Feature-driven starter code + a passing test
- [ ] Deps unpinned/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `ruff check` + `black --check` + `mypy` + `pytest` green
