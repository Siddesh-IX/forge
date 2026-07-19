---
name: scaffold-streamlit
description: Org scaffolding + enforced standards for Python + Streamlit data/ML apps. UI in app.py/pages, data + model logic in services, cached expensive calls, typed BaseSettings config, ruff/black/mypy enforcement.
---

# Scaffold: Streamlit (Python data/ML app)

Load alongside `org-standards-shared`. Python deps are unpinned or `>=` ranges in
`requirements.txt`/`requirements-dev.txt` (let pip resolve) — do not invent exact pins.

## Directory conventions

```
app.py                    # Streamlit entry — UI wiring only, no logic
pages/                    # multi-page views (st native) — UI only
services/<domain>.py      # data access + model/business logic
core/
  config.py               # pydantic-settings BaseSettings (env config)
models/                   # Pydantic request/response shapes (optional)
tests/
```

## Standards (enforce where marked)

- Type hints on every function. _Enforced by mypy (`mypy .`)._
- Data + ML/business logic in `services/`, never in `app.py`/`pages/`. _Review-only._
- Cache expensive calls: `st.cache_data` for data, `st.cache_resource` for models/clients.
  _Review-only._
- `BaseSettings` (pydantic-settings) for config; secrets via `st.secrets` or env — never inline
  API keys/secrets, never commit them. _Review-only; `.env` in `.gitignore`._
- `.env.example` always committed; `.env` never. _Enforced by `.gitignore`._
- Formatting via black + ruff; no unused imports. _Enforced by black (`--check`) + ruff._

## Enforcement tooling (emit)

`pyproject.toml` with `[tool.ruff]`, `[tool.black]`, `[tool.mypy]` (strict-ish: `disallow_untyped_defs`);
`.pre-commit-config.yaml` (ruff + black + mypy hooks) — the Python analog of husky/lint-staged;
`.github/workflows/ci.yml` running `ruff check` → `black --check` → `mypy` (→ `pytest`).

## Dependency policy

Runtime (`requirements.txt`): `streamlit`, `pandas`, `pydantic-settings`; add data/ML libs the domain
needs. Dev (`requirements-dev.txt`): `ruff`, `black`, `mypy`, `pytest`, `pre-commit`. Use unpinned or
`>=` ranges — do not pin exact versions.

## Starter-code guidance (from detectedFeatures)

- Always: `app.py` stub (title + calls one service fn), `core/config.py` (BaseSettings), one sample
  `services/<domain>.py` with a `@st.cache_data`-wrapped load fn, `.env.example`.
- a dataset/data source → a cached loader in `services/` + a table/chart view in `app.py`.
- a model/inference → `st.cache_resource` model loader in `services/` + an input → predict view.
- Reflect the domain in a sample page under `pages/`.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`, and
`.env.example` — per `org-standards-shared`. Include a `README` with `python -m venv` + install +
`streamlit run app.py` steps.

## Scaffold checklist

- [ ] app/pages UI-only + services logic split + BaseSettings config
- [ ] Cached expensive calls (`st.cache_data`/`st.cache_resource`)
- [ ] ruff/black/mypy wired to pre-commit + CI
- [ ] Feature-driven starter code + `.env.example`
- [ ] Deps unpinned/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `ruff check` + `black --check` + `mypy` green
