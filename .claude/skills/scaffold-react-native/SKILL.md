---
name: scaffold-react-native
description: Org scaffolding + enforced standards for React Native (Expo) + TypeScript mobile apps. Feature-based structure, central navigation, service-layer API access, ESLint/Prettier enforcement.
---

# Scaffold: React Native (Expo) + TypeScript

Load alongside `org-standards-shared`. Emit dependency versions as `latest`/caret ranges.

## Directory conventions

```
src/
  navigation/               # central navigation config (react-navigation)
  features/<feature>/       # screens + components + hooks per feature
  components/               # shared UI
  services/                 # api.service.ts + <domain>.service.ts
  hooks/  store/  types/  constants/  theme/
App.tsx
```

## Standards (enforce where marked)

- Feature-based folder structure; navigation state managed centrally. _Review-only._
- All API calls through the service layer. _eslint `no-restricted-syntax` (no `fetch` in screens)._
- TypeScript strict; no `any`; named exports. _eslint `@typescript-eslint/no-explicit-any: error`;
  `import/no-default-export` on components (Expo Router screens may need default exports — scope
  accordingly)._
- Styles via `StyleSheet.create`, tokens from `theme/`; no magic numbers for spacing/colors.
  _Review-only._

## Enforcement tooling (emit)

`.eslintrc.js` (`@react-native`/`@typescript-eslint` + `prettier`), `.prettierrc`, husky +
lint-staged + commitlint, `.github/workflows/ci.yml` (install → lint → typecheck), `tsconfig.json`
(strict, extends `expo/tsconfig.base`), `app.json`/`app.config.ts`.

## Dependency policy

Runtime: `expo`, `react`, `react-native`, `@react-navigation/native` (+ stack/native-stack),
`axios`; `zustand` if shared state. Dev: `typescript`, `@types/*`, `eslint`, `prettier`, husky,
lint-staged, commitlint. **All `latest`/caret — never pinned** (or use `expo install` semantics).

## Starter-code guidance (from detectedFeatures)

- Always: `App.tsx` + navigation with 1–2 screens, `services/api.service.ts` (axios, base URL from
  Expo config), `theme/` tokens, `types/index.ts`.
- `auth` → an auth flow (login screen + token storage via `expo-secure-store`) stub.
- an API/backend → a typed domain service + a screen listing data.
- Reflect the domain in a feature folder (chat → a chat screen + messages service + `Message` type).

## Dev-experience checklist

Emit `.claude/`, `.github/`, `.cursor/rules`, root `AGENTS.md` + `CLAUDE.md`, `STANDARDS.md`,
`.env`/`.env.example` — per `org-standards-shared`.

## Scaffold checklist

- [ ] Feature-based structure + central navigation + service layer
- [ ] Enforcement configs wired to husky + CI
- [ ] Feature-driven starter screens
- [ ] Deps as latest/ranges
- [ ] Dev-experience + agent guides + compliance report
- [ ] `install → lint → typecheck` green
