---
name: scaffold-flutter
description: Org scaffolding + enforced standards for Flutter (Dart) mobile apps. Feature-first structure, central routing, service-layer API access, analyzer + dart format enforcement.
---

# Scaffold: Flutter (Dart)

Load alongside `org-standards-shared`. Dart deps in `pubspec.yaml` use caret ranges (`^`) — let
`pub` resolve; do not invent exact pins.

## Directory conventions

```
lib/
  main.dart
  app/                      # app widget + router config (go_router)
  features/<feature>/       # screens + widgets + controllers per feature
  services/                 # api_service.dart + <domain>_service.dart
  models/  core/ (theme, config)  shared/widgets/
test/
```

## Standards (enforce where marked)

- Feature-first structure; routing centralized (go_router). _Review-only._
- API calls through the service layer only. _Review-only._
- Strong typing; no dynamic unless unavoidable; prefer `final`/`const`. _Enforced by the analyzer
  (`analysis_options.yaml`, `flutter_lints`)._
- Theming/tokens in `core/theme`; no hardcoded colors/sizes in widgets. _Review-only._

## Enforcement tooling (emit)

`analysis_options.yaml` (include `package:flutter_lints/flutter.yaml`; enable strict-ish lints),
`.github/workflows/ci.yml` (`dart format --set-exit-if-changed`, `flutter analyze`, `flutter test`),
a pre-commit hook (via a simple git hook or `lefthook`) running `dart format` + `flutter analyze`.

## Dependency policy

Runtime: `flutter`, `go_router`, `http` or `dio`; `flutter_riverpod`/`provider` if shared state.
Dev: `flutter_lints`, `flutter_test`. Use caret ranges — do not pin exact versions.

## Starter-code guidance (from detectedFeatures)

- Always: `main.dart` + app widget + router with 1–2 screens, `services/api_service.dart` (dio/http
  base client from config), `core/theme`, a sample model.
- `auth` → an auth controller + login screen stub + secure token storage note.
- an API/backend → a typed service + a screen listing data.
- Reflect the domain in a feature folder (chat → chat screen + messages service + `Message` model).

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md` — per
`org-standards-shared`. Include README with `flutter pub get` + `flutter run` steps.

## Scaffold checklist

- [ ] Feature-first structure + central routing + service layer
- [ ] analyzer + format wired to CI + pre-commit
- [ ] Feature-driven starter screens
- [ ] Deps as caret ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `dart format` + `flutter analyze` + `flutter test` green
