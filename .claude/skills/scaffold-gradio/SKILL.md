---
name: scaffold-gradio
description: Org scaffolding + enforced standards for Python + Gradio ML demos/apps. Inference logic in services, Blocks/Interface wires UI to service fns, models loaded once at startup, typed BaseSettings config, ruff/black/mypy enforcement.
---

# Scaffold: Gradio (Python ML demo/app)

Load alongside `org-standards-shared`. Python deps are unpinned or `>=` ranges in
`requirements.txt`/`requirements-dev.txt` (let pip resolve) — do not invent exact pins.

## Directory conventions

```
app.py                    # Gradio Blocks/Interface — UI wiring only, no logic
services/<domain>.py      # inference + business logic (pure fns)
core/
  config.py               # pydantic-settings BaseSettings (env config)
models/                   # Pydantic request/response shapes (optional)
tests/
```

## Standards (enforce where marked)

- Type hints on every function. _Enforced by mypy (`mypy .`)._
- Inference + business logic in `services/`; `Blocks`/`Interface` only wires UI to service fns.
  _Review-only._
- Load models ONCE at startup (module scope in `services/`), not per-request/per-call.
  _Review-only._
- `BaseSettings` (pydantic-settings) for config; secrets via env — never inline API keys/secrets,
  never commit them. _Review-only; `.env` in `.gitignore`._
- `.env.example` always committed; `.env` never. _Enforced by `.gitignore`._
- Formatting via black + ruff; no unused imports. _Enforced by black (`--check`) + ruff._

## Enforcement tooling (emit)

`pyproject.toml` with `[tool.ruff]`, `[tool.black]`, `[tool.mypy]` (strict-ish: `disallow_untyped_defs`);
`.pre-commit-config.yaml` (ruff + black + mypy hooks) — the Python analog of husky/lint-staged;
`.github/workflows/ci.yml` running `ruff check` → `black --check` → `mypy` (→ `pytest`).

## Dependency policy

Runtime (`requirements.txt`): `gradio`, `pydantic-settings`; add ML/inference libs the domain needs.
Dev (`requirements-dev.txt`): `ruff`, `black`, `mypy`, `pytest`, `pre-commit`. Use unpinned or `>=`
ranges — do not pin exact versions.

## Starter-code guidance (from detectedFeatures)

- Always: `app.py` stub (a `Blocks`/`Interface` calling one service fn), `core/config.py`
  (BaseSettings), one sample `services/<domain>.py` with a module-scope model load + a `predict` fn,
  `.env.example`.
- a model/inference → module-scope loader in `services/` + a typed `predict(input) -> output` fn.
- an external API → a typed client built from `BaseSettings` in `services/`.
- Reflect the domain in the input/output components (text → text, image → label, etc.).

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`, and
`.env.example` — per `org-standards-shared`. Include a `README` with `python -m venv` + install +
`python app.py` steps.

## Scaffold checklist

- [ ] app UI-only + services logic split + BaseSettings config
- [ ] Models loaded once at startup (module scope)
- [ ] ruff/black/mypy wired to pre-commit + CI
- [ ] Feature-driven starter code + `.env.example`
- [ ] Deps unpinned/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `ruff check` + `black --check` + `mypy` green
