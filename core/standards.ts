// Canned, deterministic org standards per stack — used by the deterministic engine
// (no LLM/API needed). Mirrors the `## Standards` sections of the scaffold skills.
import { TechOption, type StandardRule, type StandardsGroup } from './types';

const rule = (text: string, tool = '', ruleId = '', file = ''): StandardRule => ({
  text,
  autoEnforced: Boolean(tool),
  tool,
  ruleId,
  file,
});

const SHARED: StandardsGroup = {
  category: 'Formatting & Commits',
  rules: [
    rule('Prettier is the single formatter', 'prettier', 'prettier/prettier', '.prettierrc'),
    rule('Lint must pass before commit', 'husky', 'pre-commit', '.husky/pre-commit'),
    rule(
      'Conventional commit messages',
      'commitlint',
      'config-conventional',
      'commitlint.config.js'
    ),
    rule('Never commit .env files', 'gitignore', '', '.gitignore'),
  ],
};

const REACT_NEXTJS: StandardsGroup[] = [
  {
    category: 'TypeScript',
    rules: [
      rule('No `any` types', 'eslint', '@typescript-eslint/no-explicit-any', '.eslintrc.json'),
      rule(
        'Named exports only in components',
        'eslint',
        'import/no-default-export',
        '.eslintrc.json'
      ),
      rule('Strict mode enabled', 'tsc', 'strict', 'tsconfig.json'),
    ],
  },
  {
    category: 'Styling & Structure',
    rules: [
      rule('No inline CSS — use SCSS modules', 'eslint', 'no-restricted-syntax', '.eslintrc.json'),
      rule(
        'No hardcoded hex colors — use _variables.scss',
        'stylelint',
        'color-no-hex',
        '.stylelintrc.json'
      ),
      rule('No API calls in components — use the service layer'),
    ],
  },
  SHARED,
];

const NESTJS: StandardsGroup[] = [
  {
    category: 'Architecture',
    rules: [
      rule('Controllers handle HTTP only; services hold business logic'),
      rule(
        'DTOs validated with class-validator via a global ValidationPipe',
        'nestjs',
        'ValidationPipe',
        'src/main.ts'
      ),
      rule(
        'Typed config — no raw process.env in logic',
        'eslint',
        'no-restricted-properties',
        '.eslintrc.js'
      ),
    ],
  },
  {
    category: 'TypeScript',
    rules: [
      rule('No `any` types', 'eslint', '@typescript-eslint/no-explicit-any', '.eslintrc.js'),
      rule('Strict mode enabled', 'tsc', 'strict', 'tsconfig.json'),
    ],
  },
  SHARED,
];

const FASTAPI: StandardsGroup[] = [
  {
    category: 'Type Safety',
    rules: [
      rule('Type hints on every function', 'mypy', 'disallow_untyped_defs', 'pyproject.toml'),
      rule('Pydantic models for request/response shapes'),
    ],
  },
  {
    category: 'Architecture & Config',
    rules: [
      rule('Business logic in services, not route handlers'),
      rule('BaseSettings for env config', '', '', 'app/core/config.py'),
      rule('Lint + format enforced', 'ruff', 'ruff', 'pyproject.toml'),
      rule('Formatting via black', 'black', 'black', 'pyproject.toml'),
    ],
  },
];

const EXPRESS: StandardsGroup[] = [
  {
    category: 'Architecture',
    rules: [
      rule('Routers/controllers handle HTTP only; services hold logic'),
      rule(
        'Typed, validated config — no raw process.env in logic',
        'eslint',
        'no-restricted-properties',
        '.eslintrc.js'
      ),
      rule('Centralized error-handling middleware', '', '', 'src/middleware/error.ts'),
      rule('Validate request bodies with zod'),
    ],
  },
  {
    category: 'TypeScript',
    rules: [
      rule('No `any` types', 'eslint', '@typescript-eslint/no-explicit-any', '.eslintrc.js'),
      rule('Strict mode enabled', 'tsc', 'strict', 'tsconfig.json'),
    ],
  },
  SHARED,
];

const REACT_VITE: StandardsGroup[] = [
  {
    category: 'TypeScript',
    rules: [
      rule('No `any` types', 'eslint', '@typescript-eslint/no-explicit-any', '.eslintrc.cjs'),
      rule('Strict mode enabled', 'tsc', 'strict', 'tsconfig.json'),
    ],
  },
  {
    category: 'Styling & Structure',
    rules: [
      rule('No inline CSS — use SCSS modules', 'eslint', 'no-restricted-syntax', '.eslintrc.cjs'),
      rule('No hardcoded hex colors', 'stylelint', 'color-no-hex', '.stylelintrc.json'),
      rule('API calls via the service layer'),
    ],
  },
  SHARED,
];

const REACT_NATIVE: StandardsGroup[] = [
  {
    category: 'TypeScript',
    rules: [
      rule('No `any` types', 'eslint', '@typescript-eslint/no-explicit-any', '.eslintrc.js'),
      rule('Strict mode enabled', 'tsc', 'strict', 'tsconfig.json'),
    ],
  },
  {
    category: 'Structure',
    rules: [
      rule('Feature-based folders; navigation managed centrally'),
      rule('API calls via the service layer'),
    ],
  },
  SHARED,
];

const FLUTTER: StandardsGroup[] = [
  {
    category: 'Type Safety',
    rules: [
      rule(
        'Always declare return types',
        'analyzer',
        'always_declare_return_types',
        'analysis_options.yaml'
      ),
      rule(
        'Prefer const constructors',
        'analyzer',
        'prefer_const_constructors',
        'analysis_options.yaml'
      ),
    ],
  },
  {
    category: 'Structure & Format',
    rules: [
      rule('Feature-first structure; central routing'),
      rule('API calls via the service layer'),
      rule('Formatting via dart format', 'dart', 'format', ''),
    ],
  },
];

// ---------- Expanded stack support ----------

// Shared styling+structure block for org frontend frameworks (strategy is identical
// across React/Vue/Svelte/Angular — only the component kit differs).
const FE_STYLING = (eslintFile: string): StandardsGroup => ({
  category: 'Styling & Structure',
  rules: [
    rule(
      'No inline CSS — use SCSS modules/scoped SCSS',
      'eslint',
      'no-restricted-syntax',
      eslintFile
    ),
    rule(
      'No hardcoded hex colors — use _variables.scss',
      'stylelint',
      'color-no-hex',
      '.stylelintrc.json'
    ),
    rule('BEM class naming', 'stylelint', 'selector-class-pattern', '.stylelintrc.json'),
    rule('API calls via the service layer — never in components'),
  ],
});

const TS_STRICT = (eslintFile: string): StandardsGroup => ({
  category: 'TypeScript',
  rules: [
    rule('No `any` types', 'eslint', '@typescript-eslint/no-explicit-any', eslintFile),
    rule('Strict mode enabled', 'tsc', 'strict', 'tsconfig.json'),
  ],
});

// Shared lint/format block for Python stacks (ruff + black + mypy via pre-commit).
const PY_QUALITY: StandardsGroup = {
  category: 'Type Safety & Format',
  rules: [
    rule('Type hints on every function', 'mypy', 'disallow_untyped_defs', 'pyproject.toml'),
    rule('Lint enforced', 'ruff', 'ruff', 'pyproject.toml'),
    rule('Formatting via black', 'black', 'black', 'pyproject.toml'),
    rule('Never commit .env / secrets', 'gitignore', '', '.gitignore'),
  ],
};

const FASTIFY: StandardsGroup[] = [
  {
    category: 'Architecture',
    rules: [
      rule('Routes registered as plugins; handlers thin; services hold logic'),
      rule('Schema-validated request/response (JSON Schema or zod type provider)'),
      rule(
        'Typed, validated config — no raw process.env in logic',
        'eslint',
        'no-restricted-properties',
        '.eslintrc.js'
      ),
      rule('Centralized error handler via setErrorHandler', '', '', 'src/server.ts'),
    ],
  },
  TS_STRICT('.eslintrc.js'),
  SHARED,
];

const DJANGO: StandardsGroup[] = [
  {
    category: 'Architecture',
    rules: [
      rule('Thin views; business logic in services/managers'),
      rule('DRF serializers for every request/response — never expose ORM models raw'),
      rule('Settings from environment — no hardcoded secrets', '', '', 'settings.py'),
      rule('A migration for every schema change'),
    ],
  },
  PY_QUALITY,
];

const GO_GIN: StandardsGroup[] = [
  {
    category: 'Architecture',
    rules: [
      rule('Handlers thin; business logic in the services package'),
      rule('Typed config struct from env — no scattered os.Getenv/globals'),
      rule('Centralized error-handling middleware; never panic in handlers'),
    ],
  },
  {
    category: 'Quality & Format',
    rules: [
      rule('Formatting via gofmt', 'gofmt', 'gofmt', ''),
      rule('go vet clean', 'go', 'vet', ''),
      rule('Lint passes', 'golangci-lint', 'golangci-lint', '.golangci.yml'),
    ],
  },
];

const ANGULAR: StandardsGroup[] = [
  TS_STRICT('.eslintrc.json'),
  FE_STYLING('.eslintrc.json'),
  SHARED,
];
const VUE_VITE: StandardsGroup[] = [
  TS_STRICT('.eslintrc.cjs'),
  FE_STYLING('.eslintrc.cjs'),
  SHARED,
];
const SVELTEKIT: StandardsGroup[] = [
  TS_STRICT('.eslintrc.cjs'),
  FE_STYLING('.eslintrc.cjs'),
  SHARED,
];

const NUXT: StandardsGroup[] = [
  TS_STRICT('.eslintrc.cjs'),
  {
    category: 'Architecture & Styling',
    rules: [
      rule('server/api routes thin; logic in composables/services'),
      rule('Env via runtimeConfig — no raw process.env in components'),
      rule(
        'No hardcoded hex — use _variables.scss',
        'stylelint',
        'color-no-hex',
        '.stylelintrc.json'
      ),
      rule('BEM class naming', 'stylelint', 'selector-class-pattern', '.stylelintrc.json'),
    ],
  },
  SHARED,
];

const T3: StandardsGroup[] = [
  {
    category: 'Architecture',
    rules: [
      rule('End-to-end type safety via tRPC — no untyped API layer'),
      rule('Business logic in tRPC routers/services — not in components'),
      rule('No fetch in components — use tRPC client hooks'),
      rule('Prisma migration for every schema change'),
      rule('Typed env via @t3-oss/env — no raw process.env, no secrets in NEXT_PUBLIC_*'),
    ],
  },
  {
    category: 'TypeScript & Styling',
    rules: [
      rule('No `any` types', 'eslint', '@typescript-eslint/no-explicit-any', '.eslintrc.cjs'),
      rule(
        'No inline CSS — SCSS modules + BEM',
        'stylelint',
        'selector-class-pattern',
        '.stylelintrc.json'
      ),
    ],
  },
  SHARED,
];

const STREAMLIT: StandardsGroup[] = [
  {
    category: 'Architecture & Config',
    rules: [
      rule('UI in app/pages; data + model logic in services/'),
      rule('Cache expensive calls (st.cache_data / st.cache_resource)'),
      rule('Secrets via st.secrets/env — never inline, never committed'),
    ],
  },
  PY_QUALITY,
];

const GRADIO: StandardsGroup[] = [
  {
    category: 'Architecture & Config',
    rules: [
      rule('Inference/business logic in services/; Blocks only wire UI'),
      rule('Load models once at startup — not per request'),
      rule('Config/secrets via env/BaseSettings — never inline'),
    ],
  },
  PY_QUALITY,
];

const LANGCHAIN: StandardsGroup[] = [
  {
    category: 'Architecture',
    rules: [
      rule('Chains/agents in modules; business logic in services/'),
      rule('Retrieval/vectorstore behind an interface'),
      rule('Prompts versioned in a prompts/ dir — not scattered inline'),
    ],
  },
  {
    category: 'AI Safety & Config',
    rules: [
      rule('API keys via env/BaseSettings — never hardcoded'),
      rule('Never log secrets, tokens, or PII'),
      rule('Validate/bound user input; set token/cost limits + timeouts'),
    ],
  },
  PY_QUALITY,
];

const VERCEL_AI: StandardsGroup[] = [
  {
    category: 'AI Safety & Architecture',
    rules: [
      rule('AI calls server-side only — provider keys never reach the client'),
      rule('No secrets in NEXT_PUBLIC_* env vars'),
      rule('Business logic in services/; validate + bound inputs; no PII in logs'),
    ],
  },
  TS_STRICT('.eslintrc.json'),
  SHARED,
];

const MCP_SERVER: StandardsGroup[] = [
  {
    category: 'Architecture & Safety',
    rules: [
      rule('One tool/resource per module; logic in services/ not handlers'),
      rule('Every tool has a typed zod input schema; validate all inputs'),
      rule('Least-privilege tools; secrets via env; never log secrets'),
    ],
  },
  TS_STRICT('.eslintrc.js'),
  SHARED,
];

const BY_TECH: Partial<Record<TechOption, StandardsGroup[]>> = {
  [TechOption.REACT_NEXTJS]: REACT_NEXTJS,
  [TechOption.NESTJS]: NESTJS,
  [TechOption.FASTAPI]: FASTAPI,
  [TechOption.EXPRESS]: EXPRESS,
  [TechOption.REACT_VITE]: REACT_VITE,
  [TechOption.REACT_NATIVE]: REACT_NATIVE,
  [TechOption.FLUTTER]: FLUTTER,
  [TechOption.FASTIFY]: FASTIFY,
  [TechOption.DJANGO]: DJANGO,
  [TechOption.GO_GIN]: GO_GIN,
  [TechOption.ANGULAR]: ANGULAR,
  [TechOption.VUE_VITE]: VUE_VITE,
  [TechOption.SVELTEKIT]: SVELTEKIT,
  [TechOption.NUXT]: NUXT,
  [TechOption.T3]: T3,
  [TechOption.STREAMLIT]: STREAMLIT,
  [TechOption.GRADIO]: GRADIO,
  [TechOption.LANGCHAIN]: LANGCHAIN,
  [TechOption.VERCEL_AI]: VERCEL_AI,
  [TechOption.MCP_SERVER]: MCP_SERVER,
};

export function getStandards(tech: TechOption): StandardsGroup[] {
  return BY_TECH[tech] ?? REACT_NEXTJS;
}
