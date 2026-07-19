---
name: scaffold-go-gin
description: Org scaffolding + enforced standards for Go + Gin HTTP APIs. Thin handlers, service-layer business logic, typed env config, centralized error middleware, context propagation, gofmt/go vet/golangci-lint enforcement.
---

# Scaffold: Go + Gin (HTTP API)

Load alongside `org-standards-shared`. Emit dependency versions as `latest` (resolved by `go get`).

## Directory conventions

```
cmd/server/main.go          # entrypoint: build config, wire router, listen
internal/
  config/config.go          # typed env config struct (no scattered os.Getenv)
  handlers/                  # thin HTTP handlers — parse, delegate, respond
  services/                  # all business logic; accept context.Context
  middleware/                # error handler, request logging
  router/                    # Gin engine assembly + route registration
go.mod
```

## Standards (enforce where marked)

- Handlers stay thin — no business logic; delegate to `services/`. _Review + `golangci-lint`._
- Business logic lives in `services/`; functions accept `context.Context` as first arg, propagated
  through all calls. _Review + `contextcheck` linter._
- Config from environment via one typed struct in `internal/config`; no scattered `os.Getenv`, no
  package-level globals. _Review + `gochecknoglobals`._
- Centralized error-handling middleware; handlers return errors, never `panic`. _`golangci-lint`
  (`govet`, no `panic` in handlers)._
- `gofmt`/`goimports` clean _(formatting)_; `go vet` clean; `golangci-lint` passes. _CI + pre-commit._

## Enforcement tooling (emit)

`go.mod`, `.golangci.yml` (enable `gofmt`, `goimports`, `govet`, `errcheck`, `gochecknoglobals`,
`contextcheck`, `staticcheck`), `.github/workflows/ci.yml` (`setup-go` → `gofmt -l` check →
`go vet ./...` → `golangci-lint run` → `go build ./...`), `.gitignore` (ignore `.env`, binaries),
`.env.example`, `cmd/server/main.go` (Gin router with `GET /health`),
`internal/config/config.go` (typed env config with defaults), and a plain-shell git pre-commit hook
at `scripts/pre-commit` (runs `gofmt -l` + `golangci-lint run`; install note: `ln -s
../../scripts/pre-commit .git/hooks/pre-commit`). **Go has no husky/eslint/prettier** — enforcement
is gofmt + go vet + golangci-lint only.

## Dependency policy

Runtime: `github.com/gin-gonic/gin`; config via `github.com/caarlos0/env` (or std `os`). Dev/CI:
`golangci-lint`. **All resolved to latest by `go get` — never hand-pin versions in `go.mod`.**

## Starter-code guidance (from detectedFeatures)

- Always: `cmd/server/main.go` (config → router → `:${PORT}`), `internal/config/config.go`,
  `internal/middleware/error.go`, `internal/router/router.go` with `/health`.
- `auth` → an auth middleware stub + `JWT_SECRET` in config + `.env.example`.
- a datastore → a typed config field + a `services/` stub taking `context.Context`.
- Reflect the domain in one sample handler + service pair.

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` — per `org-standards-shared`. Document `go run ./cmd/server`, `go test ./...`,
`golangci-lint run` in `AGENTS.md`.

## Scaffold checklist

- [ ] cmd/ + internal/ layout; thin handlers; services own logic
- [ ] Typed env config; no globals; context propagated
- [ ] Centralized error middleware; no panic in handlers
- [ ] gofmt + go vet + golangci-lint wired to CI + pre-commit
- [ ] Deps resolved to latest via go get
- [ ] Dev-experience + agent guides + compliance report
- [ ] `gofmt → go vet → golangci-lint → go build` green
