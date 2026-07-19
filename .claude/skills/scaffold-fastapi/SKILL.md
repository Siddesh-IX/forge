---
name: scaffold-fastapi
description: Org scaffolding + enforced standards for Python + FastAPI services. Type hints everywhere, Pydantic models, service-layer business logic, BaseSettings config, ruff/black/mypy enforcement.
---

# Scaffold: FastAPI (Python)

Load alongside `org-standards-shared`. Python deps are unpinned or `>=` ranges in
`requirements.txt`/`pyproject.toml` (let pip resolve) — do not invent exact pins.

## Directory conventions

```
app/
  main.py                 # FastAPI() app + router includes + exception handlers
  core/
    config.py             # pydantic-settings BaseSettings (env config)
  api/routes/<domain>.py  # thin route handlers — no business logic
  services/<domain>.py    # business logic
  models/                 # Pydantic request/response models (schemas)
  db/                     # session/engine + models (if a database feature)
tests/
```

## Standards (enforce where marked)

- Type hints on every function. _Enforced by mypy (`mypy app`)._
- Pydantic models for all request/response shapes. _Review-only (+ FastAPI validation at runtime)._
- Business logic in `services/`, not in route handlers. _Review-only._
- `BaseSettings` (pydantic-settings) for all env config; no bare `os.environ` in logic. _ruff
  custom / review-only._
- `.env.example` always committed. _Review-only._
- Formatting via black + ruff; no unused imports. _Enforced by black (`--check`) + ruff._

## Enforcement tooling (emit)

`pyproject.toml` with `[tool.ruff]`, `[tool.black]`, `[tool.mypy]` (strict-ish: `disallow_untyped_defs`);
`.pre-commit-config.yaml` (ruff + black + mypy hooks) — the Python analog of husky/lint-staged;
`.github/workflows/ci.yml` running `ruff check`, `black --check`, `mypy`, and `pytest`.

## Dependency policy

Runtime: `fastapi`, `uvicorn[standard]`, `pydantic`, `pydantic-settings`; add `python-jose`/`passlib`
if auth; `sqlalchemy`+driver or `sqlmodel` if a database. Dev: `ruff`, `black`, `mypy`, `pytest`,
`pre-commit`. Use unpinned or `>=` ranges — do not pin exact versions.

## Starter-code guidance (from detectedFeatures)

- Always: `app/main.py` with a health route, `app/core/config.py` (BaseSettings), one sample
  `api/routes/<domain>.py` + `services/<domain>.py` + a Pydantic model, a `tests/test_health.py`.
- `auth` → an auth router + token util + `JWT_SECRET` setting + a protected route.
- a database → SQLAlchemy/SQLModel session from `DATABASE_URL` + one model + a sample query service.
- Reflect the domain (chat → a `Message` schema + messages service + route).

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`, and
`.env.example` — per `org-standards-shared`. Include a `README` with `python -m venv` + install +
`uvicorn app.main:app --reload` steps.

## Scaffold checklist

- [ ] routes/services/models split + BaseSettings config
- [ ] ruff/black/mypy wired to pre-commit + CI
- [ ] Feature-driven starter code + a passing test
- [ ] Deps unpinned/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `ruff check` + `black --check` + `mypy` + `pytest` green
