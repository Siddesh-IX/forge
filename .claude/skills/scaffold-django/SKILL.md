---
name: scaffold-django
description: Org scaffolding + enforced standards for Python + Django + Django REST Framework web/API projects. Thin views, service-layer business logic, DRF serializers for every shape, env-driven settings, ruff/black/mypy enforcement.
---

# Scaffold: Django + DRF (Python)

Load alongside `org-standards-shared`. Python deps are unpinned or `>=` ranges in
`requirements.txt`/`requirements-dev.txt` (let pip resolve) — do not invent exact pins.

## Directory conventions

```
manage.py
config/
  settings.py             # reads env (django-environ / os.environ) — no hardcoded secrets
  urls.py                 # root URLConf + router includes
  wsgi.py  asgi.py
apps/<domain>/
  views.py                # thin views/viewsets — no business logic
  services.py             # business logic
  serializers.py          # DRF serializers for every request/response shape
  models.py  managers.py  # ORM models + custom managers
  migrations/             # a migration for every schema change
tests/
```

## Standards (enforce where marked)

- Thin views; business logic in `services.py`/model managers. _Review-only._
- DRF serializer for every request/response shape — never expose ORM models raw. _Review-only
  (+ DRF validation at runtime)._
- Settings read from env (django-environ / `os.environ` via a typed settings module); no hardcoded
  secrets. _Review-only._
- A migration for every schema change. _Review-only (CI `makemigrations --check --dry-run`)._
- Type hints on functions. _Enforced by mypy (`disallow_untyped_defs`)._
- Formatting via black + ruff; no unused imports; never commit `.env`. _Enforced by black (`--check`)
  + ruff; `.gitignore`._

## Enforcement tooling (emit)

`pyproject.toml` with `[tool.ruff]`, `[tool.black]`, `[tool.mypy]` (`disallow_untyped_defs`, django
plugin); `.pre-commit-config.yaml` (ruff + black hooks) — the Python analog of husky/lint-staged;
`.github/workflows/ci.yml` running `ruff check`, `black --check`, `mypy`, `pytest`, and
`makemigrations --check`; `.gitignore`; `.env.example`.

## Dependency policy

Runtime (`requirements.txt`): `django`, `djangorestframework`, `django-environ`. Dev
(`requirements-dev.txt`): `ruff`, `black`, `mypy`, `pytest`, `pre-commit`. Use unpinned or `>=`
ranges — do not pin exact versions.

## Starter-code guidance (from detectedFeatures)

- Always: `config/settings.py` reading env via django-environ, `config/urls.py`, one stub
  `apps/<domain>/` with a `/health` endpoint (view + serializer + service), `tests/test_health.py`.
- `auth` → DRF auth (token/JWT) + a `JWT_SECRET`/`SECRET_KEY` env setting + a protected view.
- a database → `DATABASE_URL` via django-environ + one model + a manager + initial migration.
- Reflect the domain (chat → a `Message` model + serializer + messages service + viewset).

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`, and
`.env.example` — per `org-standards-shared`. Include a `README` with `python -m venv` + install +
`python manage.py migrate` + `python manage.py runserver` steps.

## Scaffold checklist

- [ ] views/services/serializers/models split + env-driven settings
- [ ] ruff/black/mypy wired to pre-commit + CI (+ `makemigrations --check`)
- [ ] Feature-driven starter code + a passing test + `/health` endpoint
- [ ] Deps unpinned/ranges across `requirements.txt` + `requirements-dev.txt`
- [ ] Dev-experience + agent guides + compliance report
- [ ] `ruff check` + `black --check` + `mypy` + `pytest` green
