// Deterministic initial-commit skeletons per stack. No LLM — instant, identical every
// run, offline. Dependency versions use "latest" (package manager resolves at install).
import { TechOption, type TemplateFile } from './types';

export interface SkeletonOpts {
  projectName: string;
  packageManager: string;
}

const GITIGNORE_NODE = `node_modules
.next
dist
build
out
coverage
.env
.env.*
!.env.example
*.tsbuildinfo
`;

const PRETTIERRC = `{
  "singleQuote": true,
  "printWidth": 100,
  "trailingComma": "es5"
}
`;

const HUSKY_PRECOMMIT = `npx lint-staged
`;

// Shared stylelint config for org frontends: no hex, no !important, BEM class pattern.
const STYLELINT_SCSS =
  JSON.stringify(
    {
      extends: ['stylelint-config-standard-scss'],
      rules: {
        'color-no-hex': true,
        'declaration-no-important': true,
        'selector-class-pattern': '^[a-z][a-z0-9]*(__[a-z0-9]+)?(--[a-z0-9]+)?$',
      },
    },
    null,
    2
  ) + '\n';

const COMMITLINT = `module.exports = { extends: ['@commitlint/config-conventional'] };
`;

const COMMIT_MSG_HOOK = `npx --no-install commitlint --edit "$1"
`;

const NODE_CI = `name: CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm install
      - run: npm run lint
      - run: npm run build
`;

const PY_CI = `name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: pip install -r requirements.txt -r requirements-dev.txt
      - run: ruff check .
      - run: black --check .
      - run: mypy app
      - run: pytest
`;

const NODE_CI_LINT_TYPECHECK = `name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm install
      - run: npm run lint
      - run: npx tsc --noEmit
`;

const FLUTTER_CI = `name: CI
on: [push, pull_request]
jobs:
  analyze:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
      - run: flutter pub get
      - run: dart format --set-exit-if-changed .
      - run: flutter analyze
      - run: flutter test
`;

// ---------- React + Next.js ----------

function nextjs(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'next lint',
      format: 'prettier --write "src/**/*.{ts,tsx,scss}"',
      prepare: 'husky',
    },
    'lint-staged': {
      '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
      '*.scss': ['stylelint --fix', 'prettier --write'],
    },
    dependencies: { next: 'latest', react: 'latest', 'react-dom': 'latest', axios: 'latest' },
    devDependencies: {
      typescript: 'latest',
      '@types/node': 'latest',
      '@types/react': 'latest',
      '@types/react-dom': 'latest',
      eslint: 'latest',
      'eslint-config-next': 'latest',
      'eslint-config-prettier': 'latest',
      prettier: 'latest',
      sass: 'latest',
      stylelint: 'latest',
      'stylelint-config-standard-scss': 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };

  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              lib: ['dom', 'dom.iterable', 'esnext'],
              strict: true,
              noEmit: true,
              esModuleInterop: true,
              module: 'esnext',
              moduleResolution: 'bundler',
              jsx: 'preserve',
              incremental: true,
              plugins: [{ name: 'next' }],
              paths: { '@/*': ['./src/*'] },
            },
            include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
            exclude: ['node_modules'],
          },
          null,
          2
        ) + '\n',
    },
    {
      path: 'next.config.mjs',
      content: `/** @type {import('next').NextConfig} */\nconst nextConfig = {\n  sassOptions: { includePaths: ['./src/styles'] },\n};\nexport default nextConfig;\n`,
    },
    {
      path: '.eslintrc.json',
      content:
        JSON.stringify(
          {
            extends: ['next/core-web-vitals', 'next/typescript', 'prettier'],
            rules: {
              '@typescript-eslint/no-explicit-any': 'error',
              'no-restricted-syntax': [
                'error',
                {
                  selector: "JSXAttribute[name.name='style']",
                  message: 'No inline CSS — use SCSS modules.',
                },
              ],
            },
          },
          null,
          2
        ) + '\n',
    },
    {
      path: '.stylelintrc.json',
      content:
        JSON.stringify(
          {
            extends: ['stylelint-config-standard-scss'],
            rules: { 'color-no-hex': true, 'declaration-no-important': true },
          },
          null,
          2
        ) + '\n',
    },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.prettierignore', content: 'node_modules\n.next\ndist\n' },
    { path: '.gitignore', content: GITIGNORE_NODE + 'next-env.d.ts\n' },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI },
    {
      path: '.env.example',
      content: 'NEXT_PUBLIC_API_URL=http://localhost:3000\nNODE_ENV=development\n',
    },
    {
      path: 'src/app/layout.tsx',
      content: `import type { Metadata } from 'next';\nimport './globals.scss';\n\nexport const metadata: Metadata = {\n  title: '${opts.projectName}',\n  description: 'Generated by Project Forge',\n};\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  );\n}\n`,
    },
    {
      path: 'src/app/page.tsx',
      content: `import styles from './page.module.scss';\n\n// Stub entry point — replace with your first feature.\nexport default function HomePage() {\n  return <main className={styles.page}>Welcome to ${opts.projectName}</main>;\n}\n`,
    },
    { path: 'src/app/page.module.scss', content: `.page {\n  padding: 2rem;\n}\n` },
    {
      path: 'src/app/globals.scss',
      content: `@use '../styles/variables' as *;\n\nbody {\n  margin: 0;\n  font-family: $font-family;\n}\n`,
    },
    {
      path: 'src/styles/_variables.scss',
      content: `$font-family: 'Inter', sans-serif;\n$color-primary: #1976d2;\n$bp-sm: 600px;\n$bp-md: 900px;\n$bp-lg: 1200px;\n`,
    },
    {
      path: 'src/services/api.service.ts',
      content: `import axios from 'axios';\n\n// Centralized API client — all API calls go through the service layer.\nexport const apiClient = axios.create({\n  baseURL: process.env.NEXT_PUBLIC_API_URL,\n});\n`,
    },
    { path: 'src/components/.gitkeep', content: '' },
  ];
}

// ---------- NestJS ----------

function nestjs(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    scripts: {
      build: 'nest build',
      start: 'nest start',
      'start:dev': 'nest start --watch',
      lint: 'eslint "src/**/*.ts"',
      format: 'prettier --write "src/**/*.ts"',
      prepare: 'husky',
    },
    'lint-staged': { '*.ts': ['eslint --fix', 'prettier --write'] },
    dependencies: {
      '@nestjs/common': 'latest',
      '@nestjs/core': 'latest',
      '@nestjs/platform-express': 'latest',
      '@nestjs/config': 'latest',
      'class-validator': 'latest',
      'class-transformer': 'latest',
      'reflect-metadata': 'latest',
      rxjs: 'latest',
    },
    devDependencies: {
      '@nestjs/cli': 'latest',
      typescript: 'latest',
      '@types/node': 'latest',
      '@types/express': 'latest',
      eslint: 'latest',
      '@typescript-eslint/parser': 'latest',
      '@typescript-eslint/eslint-plugin': 'latest',
      'eslint-config-prettier': 'latest',
      prettier: 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };

  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              module: 'commonjs',
              target: 'ES2021',
              strict: true,
              emitDecoratorMetadata: true,
              experimentalDecorators: true,
              esModuleInterop: true,
              outDir: './dist',
              baseUrl: './',
              skipLibCheck: true,
            },
          },
          null,
          2
        ) + '\n',
    },
    {
      path: 'tsconfig.build.json',
      content:
        JSON.stringify(
          { extends: './tsconfig.json', exclude: ['node_modules', 'dist', 'test', '**/*spec.ts'] },
          null,
          2
        ) + '\n',
    },
    {
      path: 'nest-cli.json',
      content:
        JSON.stringify(
          {
            collection: '@nestjs/schematics',
            sourceRoot: 'src',
            compilerOptions: { deleteOutDir: true },
          },
          null,
          2
        ) + '\n',
    },
    {
      path: '.eslintrc.js',
      content: `module.exports = {\n  parser: '@typescript-eslint/parser',\n  parserOptions: { sourceType: 'module' },\n  plugins: ['@typescript-eslint'],\n  extends: ['plugin:@typescript-eslint/recommended', 'prettier'],\n  root: true,\n  env: { node: true },\n  rules: {\n    '@typescript-eslint/no-explicit-any': 'error',\n    'no-restricted-properties': [\n      'error',\n      { object: 'process', property: 'env', message: 'Use the typed config module, not raw process.env.' },\n    ],\n  },\n  ignorePatterns: ['src/config/**'],\n};\n`,
    },
    {
      path: '.prettierrc',
      content: `{\n  "singleQuote": true,\n  "trailingComma": "all",\n  "printWidth": 100\n}\n`,
    },
    { path: '.gitignore', content: GITIGNORE_NODE },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI },
    { path: '.env.example', content: 'PORT=3000\nNODE_ENV=development\n' },
    {
      path: 'src/main.ts',
      content: `import { NestFactory } from '@nestjs/core';\nimport { ValidationPipe } from '@nestjs/common';\nimport { AppModule } from './app.module';\n\nasync function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));\n  await app.listen(process.env.PORT ?? 3000);\n}\nbootstrap();\n`,
    },
    {
      path: 'src/app.module.ts',
      content: `import { Module } from '@nestjs/common';\nimport { ConfigModule } from '@nestjs/config';\nimport { AppController } from './app.controller';\nimport { AppService } from './app.service';\n\n@Module({\n  imports: [ConfigModule.forRoot({ isGlobal: true })],\n  controllers: [AppController],\n  providers: [AppService],\n})\nexport class AppModule {}\n`,
    },
    {
      path: 'src/app.controller.ts',
      content: `import { Controller, Get } from '@nestjs/common';\nimport { AppService } from './app.service';\n\n// Stub controller — replace with your first module.\n@Controller()\nexport class AppController {\n  constructor(private readonly appService: AppService) {}\n\n  @Get('health')\n  health() {\n    return this.appService.health();\n  }\n}\n`,
    },
    {
      path: 'src/app.service.ts',
      content: `import { Injectable } from '@nestjs/common';\n\n@Injectable()\nexport class AppService {\n  health() {\n    return { status: 'ok' };\n  }\n}\n`,
    },
  ];
}

// ---------- FastAPI ----------

function fastapi(opts: SkeletonOpts): TemplateFile[] {
  return [
    {
      path: 'pyproject.toml',
      content: `[project]\nname = "${opts.projectName}"\nversion = "0.1.0"\nrequires-python = ">=3.11"\n\n[tool.ruff]\nline-length = 100\n\n[tool.black]\nline-length = 100\n\n[tool.mypy]\ndisallow_untyped_defs = true\nignore_missing_imports = true\n`,
    },
    {
      path: 'requirements.txt',
      content: 'fastapi\nuvicorn[standard]\npydantic\npydantic-settings\n',
    },
    {
      path: 'requirements-dev.txt',
      content: 'ruff\nblack\nmypy\npytest\npre-commit\n',
    },
    {
      path: '.pre-commit-config.yaml',
      content: `repos:\n  - repo: https://github.com/astral-sh/ruff-pre-commit\n    rev: v0.6.0\n    hooks:\n      - id: ruff\n        args: [--fix]\n  - repo: https://github.com/psf/black\n    rev: 24.8.0\n    hooks:\n      - id: black\n`,
    },
    {
      path: '.gitignore',
      content: `__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.env\n.env.*\n!.env.example\n.mypy_cache/\n.ruff_cache/\n.pytest_cache/\n`,
    },
    { path: '.github/workflows/ci.yml', content: PY_CI },
    { path: '.env.example', content: 'APP_NAME=' + opts.projectName + '\nDEBUG=true\n' },
    {
      path: 'README.md',
      content: `# ${opts.projectName}\n\n\`\`\`bash\npython -m venv .venv && source .venv/bin/activate\npip install -r requirements.txt -r requirements-dev.txt\nuvicorn app.main:app --reload\n\`\`\`\n`,
    },
    { path: 'app/__init__.py', content: '' },
    {
      path: 'app/main.py',
      content: `from fastapi import FastAPI\nfrom app.core.config import settings\n\napp = FastAPI(title=settings.app_name)\n\n\n# Stub route — replace with your first router.\n@app.get("/health")\ndef health() -> dict[str, str]:\n    return {"status": "ok"}\n`,
    },
    { path: 'app/core/__init__.py', content: '' },
    {
      path: 'app/core/config.py',
      content: `from pydantic_settings import BaseSettings\n\n\nclass Settings(BaseSettings):\n    app_name: str = "${opts.projectName}"\n    debug: bool = True\n\n    class Config:\n        env_file = ".env"\n\n\nsettings = Settings()\n`,
    },
    { path: 'app/api/__init__.py', content: '' },
    { path: 'tests/__init__.py', content: '' },
    {
      path: 'tests/test_health.py',
      content: `from fastapi.testclient import TestClient\nfrom app.main import app\n\nclient = TestClient(app)\n\n\ndef test_health() -> None:\n    assert client.get("/health").json() == {"status": "ok"}\n`,
    },
  ];
}

// ---------- Express ----------

function express(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'tsx watch src/server.ts',
      build: 'tsc',
      start: 'node dist/server.js',
      lint: 'eslint "src/**/*.ts"',
      format: 'prettier --write "src/**/*.ts"',
      prepare: 'husky',
    },
    'lint-staged': { '*.ts': ['eslint --fix', 'prettier --write'] },
    dependencies: {
      express: 'latest',
      cors: 'latest',
      helmet: 'latest',
      zod: 'latest',
      dotenv: 'latest',
    },
    devDependencies: {
      typescript: 'latest',
      tsx: 'latest',
      '@types/node': 'latest',
      '@types/express': 'latest',
      '@types/cors': 'latest',
      eslint: 'latest',
      '@typescript-eslint/parser': 'latest',
      '@typescript-eslint/eslint-plugin': 'latest',
      'eslint-config-prettier': 'latest',
      prettier: 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              target: 'ES2021',
              module: 'commonjs',
              strict: true,
              esModuleInterop: true,
              outDir: './dist',
              rootDir: './src',
              skipLibCheck: true,
            },
            include: ['src'],
          },
          null,
          2
        ) + '\n',
    },
    {
      path: '.eslintrc.js',
      content: `module.exports = {\n  parser: '@typescript-eslint/parser',\n  plugins: ['@typescript-eslint'],\n  extends: ['plugin:@typescript-eslint/recommended', 'prettier'],\n  root: true,\n  env: { node: true },\n  rules: {\n    '@typescript-eslint/no-explicit-any': 'error',\n    'no-restricted-properties': [\n      'error',\n      { object: 'process', property: 'env', message: 'Use the typed config module (src/config/env.ts).' },\n    ],\n  },\n  ignorePatterns: ['src/config/**', 'dist'],\n};\n`,
    },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.gitignore', content: GITIGNORE_NODE },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI },
    { path: '.env.example', content: 'PORT=3000\nNODE_ENV=development\n' },
    {
      path: 'src/config/env.ts',
      content: `import { z } from 'zod';\nimport 'dotenv/config';\n\n// Typed, validated env — no raw process.env elsewhere.\nconst schema = z.object({ PORT: z.coerce.number().default(3000) });\nexport const env = schema.parse(process.env);\n`,
    },
    {
      path: 'src/middleware/error.ts',
      content: `import type { NextFunction, Request, Response } from 'express';\n\n// Centralized error handler — never leak stack traces in prod.\nexport function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {\n  const message = err instanceof Error ? err.message : 'Internal error';\n  res.status(500).json({ error: message });\n}\n`,
    },
    {
      path: 'src/server.ts',
      content: `import express from 'express';\nimport cors from 'cors';\nimport helmet from 'helmet';\nimport { env } from './config/env';\nimport { errorHandler } from './middleware/error';\n\nconst app = express();\napp.use(helmet());\napp.use(cors());\napp.use(express.json());\n\n// Stub route — replace with your first router.\napp.get('/health', (_req, res) => res.json({ status: 'ok' }));\n\napp.use(errorHandler);\napp.listen(env.PORT, () => console.log('listening on ' + env.PORT));\n`,
    },
    { path: 'src/routes/.gitkeep', content: '' },
  ];
}

// ---------- React + Vite ----------

function reactVite(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'tsc && vite build',
      preview: 'vite preview',
      lint: 'eslint "src/**/*.{ts,tsx}"',
      format: 'prettier --write "src/**/*.{ts,tsx,scss}"',
      prepare: 'husky',
    },
    'lint-staged': {
      '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
      '*.scss': ['stylelint --fix', 'prettier --write'],
    },
    dependencies: {
      react: 'latest',
      'react-dom': 'latest',
      'react-router-dom': 'latest',
      axios: 'latest',
    },
    devDependencies: {
      vite: 'latest',
      '@vitejs/plugin-react': 'latest',
      typescript: 'latest',
      '@types/react': 'latest',
      '@types/react-dom': 'latest',
      eslint: 'latest',
      'eslint-config-prettier': 'latest',
      prettier: 'latest',
      sass: 'latest',
      stylelint: 'latest',
      'stylelint-config-standard-scss': 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'vite.config.ts',
      content: `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({ plugins: [react()] });\n`,
    },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              target: 'ES2021',
              lib: ['dom', 'dom.iterable', 'esnext'],
              module: 'esnext',
              moduleResolution: 'bundler',
              jsx: 'react-jsx',
              strict: true,
              noEmit: true,
              esModuleInterop: true,
              paths: { '@/*': ['./src/*'] },
            },
            include: ['src'],
          },
          null,
          2
        ) + '\n',
    },
    {
      path: '.eslintrc.cjs',
      content: `module.exports = {\n  parser: '@typescript-eslint/parser',\n  plugins: ['@typescript-eslint'],\n  extends: ['plugin:@typescript-eslint/recommended', 'prettier'],\n  root: true,\n  env: { browser: true, es2021: true },\n  rules: {\n    '@typescript-eslint/no-explicit-any': 'error',\n    'no-restricted-syntax': [\n      'error',\n      { selector: "JSXAttribute[name.name='style']", message: 'No inline CSS — use SCSS modules.' },\n    ],\n  },\n};\n`,
    },
    {
      path: '.stylelintrc.json',
      content:
        JSON.stringify(
          {
            extends: ['stylelint-config-standard-scss'],
            rules: { 'color-no-hex': true, 'declaration-no-important': true },
          },
          null,
          2
        ) + '\n',
    },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.gitignore', content: GITIGNORE_NODE },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI },
    { path: '.env.example', content: 'VITE_API_URL=http://localhost:3000\n' },
    {
      path: 'index.html',
      content: `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <title>${opts.projectName}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`,
    },
    {
      path: 'src/main.tsx',
      content: `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport { App } from './App';\n\nReactDOM.createRoot(document.getElementById('root')!).render(<App />);\n`,
    },
    {
      path: 'src/App.tsx',
      content: `// Stub entry point — replace with your first feature.\nexport function App() {\n  return <main>Welcome to ${opts.projectName}</main>;\n}\n`,
    },
    { path: 'src/styles/_variables.scss', content: `$color-primary: #1976d2;\n$bp-md: 900px;\n` },
    {
      path: 'src/services/api.service.ts',
      content: `import axios from 'axios';\n\nexport const apiClient = axios.create({ baseURL: import.meta.env.VITE_API_URL });\n`,
    },
  ];
}

// ---------- React Native (Expo) ----------

function reactNative(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    scripts: {
      start: 'expo start',
      android: 'expo start --android',
      ios: 'expo start --ios',
      lint: 'eslint "**/*.{ts,tsx}"',
      typecheck: 'tsc --noEmit',
      format: 'prettier --write "**/*.{ts,tsx}"',
      prepare: 'husky',
    },
    'lint-staged': { '*.{ts,tsx}': ['eslint --fix', 'prettier --write'] },
    dependencies: {
      expo: 'latest',
      react: 'latest',
      'react-native': 'latest',
      '@react-navigation/native': 'latest',
      '@react-navigation/native-stack': 'latest',
      axios: 'latest',
    },
    devDependencies: {
      typescript: 'latest',
      '@types/react': 'latest',
      eslint: 'latest',
      '@typescript-eslint/parser': 'latest',
      '@typescript-eslint/eslint-plugin': 'latest',
      'eslint-config-prettier': 'latest',
      prettier: 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'app.json',
      content:
        JSON.stringify(
          { expo: { name: opts.projectName, slug: opts.projectName, version: '1.0.0' } },
          null,
          2
        ) + '\n',
    },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              strict: true,
              jsx: 'react-native',
              esModuleInterop: true,
              skipLibCheck: true,
            },
          },
          null,
          2
        ) + '\n',
    },
    {
      path: '.eslintrc.js',
      content: `module.exports = {\n  parser: '@typescript-eslint/parser',\n  plugins: ['@typescript-eslint'],\n  extends: ['plugin:@typescript-eslint/recommended', 'prettier'],\n  root: true,\n  rules: { '@typescript-eslint/no-explicit-any': 'error' },\n};\n`,
    },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.gitignore', content: GITIGNORE_NODE + '.expo/\n' },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI_LINT_TYPECHECK },
    { path: '.env.example', content: 'EXPO_PUBLIC_API_URL=http://localhost:3000\n' },
    {
      path: 'App.tsx',
      content: `import { Text, View } from 'react-native';\n\n// Stub entry point — replace with your navigation + first screen.\nexport default function App() {\n  return (\n    <View>\n      <Text>Welcome to ${opts.projectName}</Text>\n    </View>\n  );\n}\n`,
    },
    { path: 'src/features/.gitkeep', content: '' },
    {
      path: 'src/services/api.service.ts',
      content: `import axios from 'axios';\n\nexport const apiClient = axios.create({ baseURL: process.env.EXPO_PUBLIC_API_URL });\n`,
    },
  ];
}

// ---------- Flutter ----------

function flutter(opts: SkeletonOpts): TemplateFile[] {
  const name = opts.projectName.replace(/-/g, '_');
  return [
    {
      path: 'pubspec.yaml',
      content: `name: ${name}\ndescription: Generated by Project Forge.\npublish_to: 'none'\nversion: 0.1.0\n\nenvironment:\n  sdk: '>=3.4.0 <4.0.0'\n\ndependencies:\n  flutter:\n    sdk: flutter\n  go_router: ^14.0.0\n  http: ^1.2.0\n\ndev_dependencies:\n  flutter_test:\n    sdk: flutter\n  flutter_lints: ^4.0.0\n\nflutter:\n  uses-material-design: true\n`,
    },
    {
      path: 'analysis_options.yaml',
      content: `include: package:flutter_lints/flutter.yaml\n\nlinter:\n  rules:\n    prefer_const_constructors: true\n    always_declare_return_types: true\n`,
    },
    {
      path: '.gitignore',
      content: `.dart_tool/\n.packages\nbuild/\n.flutter-plugins\n.flutter-plugins-dependencies\n*.iml\n.idea/\n`,
    },
    { path: '.github/workflows/ci.yml', content: FLUTTER_CI },
    {
      path: 'lib/main.dart',
      content: `import 'package:flutter/material.dart';\n\nvoid main() => runApp(const App());\n\n// Stub entry point — replace with your router + first screen.\nclass App extends StatelessWidget {\n  const App({super.key});\n\n  @override\n  Widget build(BuildContext context) {\n    return const MaterialApp(\n      home: Scaffold(body: Center(child: Text('Welcome to ${opts.projectName}'))),\n    );\n  }\n}\n`,
    },
    {
      path: 'test/widget_test.dart',
      content: `import 'package:flutter_test/flutter_test.dart';\nimport 'package:${name}/main.dart';\n\nvoid main() {\n  testWidgets('renders welcome', (tester) async {\n    await tester.pumpWidget(const App());\n    expect(find.textContaining('Welcome'), findsOneWidget);\n  });\n}\n`,
    },
    {
      path: 'README.md',
      content: `# ${opts.projectName}\n\n\`\`\`bash\nflutter pub get\nflutter run\n\`\`\`\n`,
    },
  ];
}

// ==================== Expanded stack skeletons ====================
// Minimal-but-coherent starters, matching the density of the builders above.

// Shared Node dev-tooling files (formatter, git hooks, commitlint, gitignore).
const nodeDevFiles = (): TemplateFile[] => [
  { path: '.prettierrc', content: PRETTIERRC },
  { path: '.gitignore', content: GITIGNORE_NODE },
  { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
  { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
  { path: 'commitlint.config.js', content: COMMITLINT },
];

const TS_BACKEND_ESLINT = `module.exports = {
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  extends: ['plugin:@typescript-eslint/recommended', 'prettier'],
  root: true,
  env: { node: true },
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    'no-restricted-properties': [
      'error',
      { object: 'process', property: 'env', message: 'Use the typed config module (src/config/env.ts).' },
    ],
  },
  ignorePatterns: ['src/config/**', 'dist'],
};
`;

const TS_STRICT_TSCONFIG =
  JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2021',
        module: 'commonjs',
        strict: true,
        esModuleInterop: true,
        outDir: './dist',
        rootDir: './src',
        skipLibCheck: true,
      },
      include: ['src'],
    },
    null,
    2
  ) + '\n';

const TYPED_ENV_TS = `import { z } from 'zod';\nimport 'dotenv/config';\n\n// Typed, validated env — no raw process.env elsewhere.\nconst schema = z.object({ PORT: z.coerce.number().default(3000) });\nexport const env = schema.parse(process.env);\n`;

// Shared Python dev-tooling files.
const pyDevFiles = (): TemplateFile[] => [
  { path: 'requirements-dev.txt', content: 'ruff\nblack\nmypy\npytest\npre-commit\n' },
  {
    path: '.pre-commit-config.yaml',
    content: `repos:\n  - repo: https://github.com/astral-sh/ruff-pre-commit\n    rev: v0.6.0\n    hooks:\n      - id: ruff\n        args: [--fix]\n  - repo: https://github.com/psf/black\n    rev: 24.8.0\n    hooks:\n      - id: black\n`,
  },
  {
    path: '.gitignore',
    content: `__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.env\n.env.*\n!.env.example\n.mypy_cache/\n.ruff_cache/\n.pytest_cache/\n`,
  },
  { path: '.github/workflows/ci.yml', content: PY_CI },
];

const pyproject = (name: string): TemplateFile => ({
  path: 'pyproject.toml',
  content: `[project]\nname = "${name}"\nversion = "0.1.0"\nrequires-python = ">=3.11"\n\n[tool.ruff]\nline-length = 100\n\n[tool.black]\nline-length = 100\n\n[tool.mypy]\ndisallow_untyped_defs = true\nignore_missing_imports = true\n`,
});

// ---------- Fastify ----------

function fastify(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'tsx watch src/server.ts',
      build: 'tsc',
      start: 'node dist/server.js',
      lint: 'eslint "src/**/*.ts"',
      format: 'prettier --write "src/**/*.ts"',
      prepare: 'husky',
    },
    'lint-staged': { '*.ts': ['eslint --fix', 'prettier --write'] },
    dependencies: {
      fastify: 'latest',
      '@fastify/cors': 'latest',
      '@fastify/helmet': 'latest',
      zod: 'latest',
      dotenv: 'latest',
    },
    devDependencies: {
      typescript: 'latest',
      tsx: 'latest',
      '@types/node': 'latest',
      eslint: 'latest',
      '@typescript-eslint/parser': 'latest',
      '@typescript-eslint/eslint-plugin': 'latest',
      'eslint-config-prettier': 'latest',
      prettier: 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    { path: 'tsconfig.json', content: TS_STRICT_TSCONFIG },
    { path: '.eslintrc.js', content: TS_BACKEND_ESLINT },
    ...nodeDevFiles(),
    { path: '.github/workflows/ci.yml', content: NODE_CI },
    { path: '.env.example', content: 'PORT=3000\nNODE_ENV=development\n' },
    { path: 'src/config/env.ts', content: TYPED_ENV_TS },
    {
      path: 'src/services/.gitkeep',
      content: '',
    },
    {
      path: 'src/server.ts',
      content: `import Fastify from 'fastify';\nimport cors from '@fastify/cors';\nimport helmet from '@fastify/helmet';\nimport { env } from './config/env';\n\nconst app = Fastify({ logger: true });\nawait app.register(helmet);\nawait app.register(cors);\n\n// Centralized error handler.\napp.setErrorHandler((err, _req, reply) => {\n  reply.status(500).send({ error: err.message });\n});\n\n// Stub route — replace with your first plugin.\napp.get('/health', async () => ({ status: 'ok' }));\n\napp.listen({ port: env.PORT }).catch((e) => {\n  app.log.error(e);\n  process.exit(1);\n});\n`,
    },
  ];
}

// ---------- Angular ----------

function angular(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    scripts: {
      start: 'ng serve',
      build: 'ng build',
      lint: 'ng lint',
      format: 'prettier --write "src/**/*.{ts,html,scss}"',
      prepare: 'husky',
    },
    'lint-staged': {
      '*.ts': ['eslint --fix', 'prettier --write'],
      '*.scss': ['stylelint --fix', 'prettier --write'],
    },
    dependencies: {
      '@angular/core': 'latest',
      '@angular/common': 'latest',
      '@angular/platform-browser': 'latest',
      '@angular/router': 'latest',
      rxjs: 'latest',
    },
    devDependencies: {
      '@angular/cli': 'latest',
      '@angular/compiler-cli': 'latest',
      typescript: 'latest',
      'angular-eslint': 'latest',
      '@typescript-eslint/parser': 'latest',
      '@typescript-eslint/eslint-plugin': 'latest',
      eslint: 'latest',
      prettier: 'latest',
      stylelint: 'latest',
      'stylelint-config-standard-scss': 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              strict: true,
              target: 'ES2022',
              module: 'ES2022',
              moduleResolution: 'bundler',
              experimentalDecorators: true,
            },
          },
          null,
          2
        ) + '\n',
    },
    { path: '.stylelintrc.json', content: STYLELINT_SCSS },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.gitignore', content: GITIGNORE_NODE },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI },
    {
      path: 'src/environments/environment.ts',
      content: `export const environment = { production: false, apiUrl: 'http://localhost:3000' };\n`,
    },
    { path: 'src/app/services/.gitkeep', content: '' },
    {
      path: 'src/app/app.component.ts',
      content: `import { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-root',\n  standalone: true,\n  template: '<h1>{{ title }}</h1>',\n  styleUrls: ['./app.component.scss'],\n})\nexport class AppComponent {\n  title = '${opts.projectName}';\n}\n`,
    },
    { path: 'src/app/app.component.scss', content: `.app {\n  display: block;\n}\n` },
  ];
}

// ---------- Vue + Vite ----------

function vueVite(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'vue-tsc --noEmit && vite build',
      preview: 'vite preview',
      lint: 'eslint "src/**/*.{ts,vue}"',
      format: 'prettier --write "src/**/*.{ts,vue,scss}"',
      prepare: 'husky',
    },
    'lint-staged': {
      '*.{ts,vue}': ['eslint --fix', 'prettier --write'],
      '*.scss': ['stylelint --fix', 'prettier --write'],
    },
    dependencies: { vue: 'latest', 'vue-router': 'latest', pinia: 'latest', axios: 'latest' },
    devDependencies: {
      vite: 'latest',
      '@vitejs/plugin-vue': 'latest',
      typescript: 'latest',
      'vue-tsc': 'latest',
      eslint: 'latest',
      'eslint-plugin-vue': 'latest',
      '@typescript-eslint/parser': 'latest',
      prettier: 'latest',
      sass: 'latest',
      stylelint: 'latest',
      'stylelint-config-standard-scss': 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              strict: true,
              target: 'ESNext',
              module: 'ESNext',
              moduleResolution: 'bundler',
              jsx: 'preserve',
              types: ['vite/client'],
            },
            include: ['src'],
          },
          null,
          2
        ) + '\n',
    },
    {
      path: 'vite.config.ts',
      content: `import { defineConfig } from 'vite';\nimport vue from '@vitejs/plugin-vue';\n\nexport default defineConfig({ plugins: [vue()] });\n`,
    },
    {
      path: '.eslintrc.cjs',
      content: `module.exports = {\n  root: true,\n  extends: ['plugin:vue/vue3-recommended', 'prettier'],\n  parserOptions: { parser: '@typescript-eslint/parser' },\n  rules: { '@typescript-eslint/no-explicit-any': 'error' },\n};\n`,
    },
    { path: '.stylelintrc.json', content: STYLELINT_SCSS },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.gitignore', content: GITIGNORE_NODE },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI_LINT_TYPECHECK },
    { path: '.env.example', content: 'VITE_API_URL=http://localhost:3000\n' },
    {
      path: 'src/services/api.service.ts',
      content: `import axios from 'axios';\n\nexport const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });\n`,
    },
    {
      path: 'src/main.ts',
      content: `import { createApp } from 'vue';\nimport { createPinia } from 'pinia';\nimport App from './App.vue';\n\ncreateApp(App).use(createPinia()).mount('#app');\n`,
    },
    {
      path: 'src/App.vue',
      content: `<script setup lang="ts">\nconst title = '${opts.projectName}';\n</script>\n\n<template>\n  <h1 class="app__title">{{ title }}</h1>\n</template>\n\n<style scoped lang="scss">\n.app__title {\n  font-weight: 700;\n}\n</style>\n`,
    },
  ];
}

// ---------- SvelteKit ----------

function sveltekit(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite dev',
      build: 'vite build',
      check: 'svelte-check --tsconfig ./tsconfig.json',
      lint: 'eslint .',
      format: 'prettier --write .',
      prepare: 'husky',
    },
    'lint-staged': { '*.{ts,svelte}': ['eslint --fix', 'prettier --write'] },
    devDependencies: {
      '@sveltejs/kit': 'latest',
      '@sveltejs/adapter-auto': 'latest',
      '@sveltejs/vite-plugin-svelte': 'latest',
      svelte: 'latest',
      vite: 'latest',
      typescript: 'latest',
      'svelte-check': 'latest',
      eslint: 'latest',
      'eslint-plugin-svelte': 'latest',
      prettier: 'latest',
      'prettier-plugin-svelte': 'latest',
      sass: 'latest',
      stylelint: 'latest',
      'stylelint-config-standard-scss': 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          { extends: './.svelte-kit/tsconfig.json', compilerOptions: { strict: true } },
          null,
          2
        ) + '\n',
    },
    {
      path: 'svelte.config.js',
      content: `import adapter from '@sveltejs/adapter-auto';\n\nexport default { kit: { adapter: adapter() } };\n`,
    },
    {
      path: 'vite.config.ts',
      content: `import { sveltekit } from '@sveltejs/kit/vite';\nimport { defineConfig } from 'vite';\n\nexport default defineConfig({ plugins: [sveltekit()] });\n`,
    },
    {
      path: '.eslintrc.cjs',
      content: `module.exports = {\n  root: true,\n  extends: ['plugin:svelte/recommended', 'prettier'],\n  parser: '@typescript-eslint/parser',\n  rules: { '@typescript-eslint/no-explicit-any': 'error' },\n};\n`,
    },
    { path: '.stylelintrc.json', content: STYLELINT_SCSS },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.gitignore', content: GITIGNORE_NODE },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI_LINT_TYPECHECK },
    { path: '.env.example', content: 'PUBLIC_API_URL=http://localhost:3000\n' },
    {
      path: 'src/lib/services/api.ts',
      content: `import { PUBLIC_API_URL } from '$env/static/public';\n\nexport async function getJson<T>(path: string): Promise<T> {\n  const res = await fetch(PUBLIC_API_URL + path);\n  return res.json() as Promise<T>;\n}\n`,
    },
    {
      path: 'src/routes/+page.svelte',
      content: `<script lang="ts">\n  const title = '${opts.projectName}';\n</script>\n\n<h1 class="page__title">{title}</h1>\n\n<style lang="scss">\n  .page__title {\n    font-weight: 700;\n  }\n</style>\n`,
    },
  ];
}

// ---------- Nuxt ----------

function nuxt(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'nuxt dev',
      build: 'nuxt build',
      typecheck: 'nuxt typecheck',
      lint: 'eslint .',
      format: 'prettier --write .',
      prepare: 'husky',
    },
    'lint-staged': {
      '*.{ts,vue}': ['eslint --fix', 'prettier --write'],
      '*.scss': ['stylelint --fix', 'prettier --write'],
    },
    dependencies: { nuxt: 'latest', vue: 'latest', pinia: 'latest', '@pinia/nuxt': 'latest' },
    devDependencies: {
      typescript: 'latest',
      'vue-tsc': 'latest',
      eslint: 'latest',
      'eslint-plugin-vue': 'latest',
      '@typescript-eslint/parser': 'latest',
      prettier: 'latest',
      sass: 'latest',
      stylelint: 'latest',
      'stylelint-config-standard-scss': 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content: JSON.stringify({ extends: './.nuxt/tsconfig.json' }, null, 2) + '\n',
    },
    {
      path: 'nuxt.config.ts',
      content: `export default defineNuxtConfig({\n  modules: ['@pinia/nuxt'],\n  runtimeConfig: { apiSecret: '', public: { apiBase: '' } },\n});\n`,
    },
    {
      path: '.eslintrc.cjs',
      content: `module.exports = {\n  root: true,\n  extends: ['plugin:vue/vue3-recommended', 'prettier'],\n  parserOptions: { parser: '@typescript-eslint/parser' },\n  rules: { '@typescript-eslint/no-explicit-any': 'error' },\n};\n`,
    },
    { path: '.stylelintrc.json', content: STYLELINT_SCSS },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.gitignore', content: GITIGNORE_NODE },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI_LINT_TYPECHECK },
    {
      path: '.env.example',
      content: 'NUXT_API_SECRET=\nNUXT_PUBLIC_API_BASE=http://localhost:3000\n',
    },
    {
      path: 'server/api/health.get.ts',
      content: `export default defineEventHandler(() => ({ status: 'ok' }));\n`,
    },
    {
      path: 'composables/useApi.ts',
      content: `export const useApi = () => {\n  const config = useRuntimeConfig();\n  return { base: config.public.apiBase };\n};\n`,
    },
    {
      path: 'app.vue',
      content: `<template>\n  <h1 class="app__title">${opts.projectName}</h1>\n</template>\n\n<style scoped lang="scss">\n.app__title {\n  font-weight: 700;\n}\n</style>\n`,
    },
  ];
}

// ---------- T3 (Next + tRPC + Prisma) ----------

function t3(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'next lint',
      'db:migrate': 'prisma migrate dev',
      format: 'prettier --write "src/**/*.{ts,tsx,scss}"',
      prepare: 'husky',
    },
    'lint-staged': {
      '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
      '*.scss': ['stylelint --fix', 'prettier --write'],
    },
    dependencies: {
      next: 'latest',
      react: 'latest',
      'react-dom': 'latest',
      '@trpc/server': 'latest',
      '@trpc/client': 'latest',
      '@trpc/react-query': 'latest',
      '@tanstack/react-query': 'latest',
      '@prisma/client': 'latest',
      '@t3-oss/env-nextjs': 'latest',
      zod: 'latest',
    },
    devDependencies: {
      prisma: 'latest',
      typescript: 'latest',
      '@types/node': 'latest',
      '@types/react': 'latest',
      eslint: 'latest',
      'eslint-config-next': 'latest',
      'eslint-config-prettier': 'latest',
      prettier: 'latest',
      sass: 'latest',
      stylelint: 'latest',
      'stylelint-config-standard-scss': 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              strict: true,
              target: 'ES2022',
              module: 'esnext',
              moduleResolution: 'bundler',
              jsx: 'preserve',
              noEmit: true,
              esModuleInterop: true,
              paths: { '@/*': ['./src/*'] },
            },
            include: ['**/*.ts', '**/*.tsx'],
            exclude: ['node_modules'],
          },
          null,
          2
        ) + '\n',
    },
    {
      path: '.eslintrc.cjs',
      content: `module.exports = {\n  root: true,\n  extends: ['next/core-web-vitals', 'prettier'],\n  rules: { '@typescript-eslint/no-explicit-any': 'error' },\n};\n`,
    },
    { path: '.stylelintrc.json', content: STYLELINT_SCSS },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.gitignore', content: GITIGNORE_NODE },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI },
    { path: '.env.example', content: 'DATABASE_URL="postgresql://user:pass@localhost:5432/db"\n' },
    {
      path: 'prisma/schema.prisma',
      content: `datasource db {\n  provider = "postgresql"\n  url      = env("DATABASE_URL")\n}\n\ngenerator client {\n  provider = "prisma-client-js"\n}\n`,
    },
    {
      path: 'src/env.ts',
      content: `import { createEnv } from '@t3-oss/env-nextjs';\nimport { z } from 'zod';\n\nexport const env = createEnv({\n  server: { DATABASE_URL: z.string().url() },\n  client: {},\n  runtimeEnv: { DATABASE_URL: process.env.DATABASE_URL },\n});\n`,
    },
    {
      path: 'src/server/api/root.ts',
      content: `import { initTRPC } from '@trpc/server';\n\nconst t = initTRPC.create();\n\n// Business logic belongs in routers/services — not in components.\nexport const appRouter = t.router({\n  health: t.procedure.query(() => ({ status: 'ok' })),\n});\n\nexport type AppRouter = typeof appRouter;\n`,
    },
  ];
}

// ---------- Vercel AI SDK (Next.js) ----------

function vercelAi(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'next lint',
      format: 'prettier --write "src/**/*.{ts,tsx,scss}"',
      prepare: 'husky',
    },
    'lint-staged': {
      '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
      '*.scss': ['stylelint --fix', 'prettier --write'],
    },
    dependencies: {
      next: 'latest',
      react: 'latest',
      'react-dom': 'latest',
      ai: 'latest',
      '@ai-sdk/openai': 'latest',
      zod: 'latest',
    },
    devDependencies: {
      typescript: 'latest',
      '@types/node': 'latest',
      '@types/react': 'latest',
      eslint: 'latest',
      'eslint-config-next': 'latest',
      'eslint-config-prettier': 'latest',
      prettier: 'latest',
      sass: 'latest',
      stylelint: 'latest',
      'stylelint-config-standard-scss': 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              strict: true,
              target: 'ES2022',
              module: 'esnext',
              moduleResolution: 'bundler',
              jsx: 'preserve',
              noEmit: true,
              esModuleInterop: true,
              paths: { '@/*': ['./src/*'] },
            },
            include: ['**/*.ts', '**/*.tsx'],
            exclude: ['node_modules'],
          },
          null,
          2
        ) + '\n',
    },
    {
      path: '.eslintrc.cjs',
      content: `module.exports = {\n  root: true,\n  extends: ['next/core-web-vitals', 'prettier'],\n  rules: { '@typescript-eslint/no-explicit-any': 'error' },\n};\n`,
    },
    { path: '.stylelintrc.json', content: STYLELINT_SCSS },
    { path: '.prettierrc', content: PRETTIERRC },
    { path: '.gitignore', content: GITIGNORE_NODE },
    { path: '.husky/pre-commit', content: HUSKY_PRECOMMIT },
    { path: '.husky/commit-msg', content: COMMIT_MSG_HOOK },
    { path: 'commitlint.config.js', content: COMMITLINT },
    { path: '.github/workflows/ci.yml', content: NODE_CI },
    {
      path: '.env.example',
      content: '# Server-only — never expose as NEXT_PUBLIC_*\nOPENAI_API_KEY=\n',
    },
    {
      path: 'src/services/chat.service.ts',
      content: `import { openai } from '@ai-sdk/openai';\nimport { streamText } from 'ai';\n\n// Server-side only. Keys come from env; never sent to the client.\nexport function streamChat(messages: { role: 'user' | 'assistant'; content: string }[]) {\n  return streamText({ model: openai('gpt-4o-mini'), messages });\n}\n`,
    },
    {
      path: 'src/app/api/chat/route.ts',
      content: `import { streamChat } from '@/services/chat.service';\n\nexport const runtime = 'edge';\n\nexport async function POST(req: Request) {\n  const { messages } = await req.json();\n  const result = streamChat(messages);\n  return result.toDataStreamResponse();\n}\n`,
    },
  ];
}

// ---------- MCP Server ----------

function mcpServer(opts: SkeletonOpts): TemplateFile[] {
  const pkg = {
    name: opts.projectName,
    version: '0.1.0',
    private: true,
    type: 'module',
    bin: { [opts.projectName]: 'dist/server.js' },
    scripts: {
      dev: 'tsx watch src/server.ts',
      build: 'tsc',
      start: 'node dist/server.js',
      lint: 'eslint "src/**/*.ts"',
      format: 'prettier --write "src/**/*.ts"',
      prepare: 'husky',
    },
    'lint-staged': { '*.ts': ['eslint --fix', 'prettier --write'] },
    dependencies: { '@modelcontextprotocol/sdk': 'latest', zod: 'latest' },
    devDependencies: {
      typescript: 'latest',
      tsx: 'latest',
      '@types/node': 'latest',
      eslint: 'latest',
      '@typescript-eslint/parser': 'latest',
      '@typescript-eslint/eslint-plugin': 'latest',
      'eslint-config-prettier': 'latest',
      prettier: 'latest',
      husky: 'latest',
      'lint-staged': 'latest',
      '@commitlint/cli': 'latest',
      '@commitlint/config-conventional': 'latest',
    },
  };
  return [
    { path: 'package.json', content: JSON.stringify(pkg, null, 2) + '\n' },
    {
      path: 'tsconfig.json',
      content:
        JSON.stringify(
          {
            compilerOptions: {
              target: 'ES2022',
              module: 'ESNext',
              moduleResolution: 'bundler',
              strict: true,
              esModuleInterop: true,
              outDir: './dist',
              rootDir: './src',
              skipLibCheck: true,
            },
            include: ['src'],
          },
          null,
          2
        ) + '\n',
    },
    { path: '.eslintrc.js', content: TS_BACKEND_ESLINT },
    ...nodeDevFiles(),
    { path: '.github/workflows/ci.yml', content: NODE_CI },
    { path: '.env.example', content: '# Secrets for tools — never log these\nAPI_KEY=\n' },
    { path: 'src/services/.gitkeep', content: '' },
    {
      path: 'src/tools/echo.tool.ts',
      content: `import { z } from 'zod';\n\n// Every tool has a typed input schema; logic delegates to services.\nexport const echoInput = z.object({ message: z.string() });\n\nexport function echo(input: z.infer<typeof echoInput>): string {\n  return input.message;\n}\n`,
    },
    {
      path: 'src/server.ts',
      content: `import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';\nimport { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';\nimport { echo, echoInput } from './tools/echo.tool';\n\nconst server = new McpServer({ name: '${opts.projectName}', version: '0.1.0' });\n\nserver.tool('echo', echoInput.shape, async (args) => ({\n  content: [{ type: 'text', text: echo(args) }],\n}));\n\nawait server.connect(new StdioServerTransport());\n`,
    },
  ];
}

// ---------- Django ----------

function django(opts: SkeletonOpts): TemplateFile[] {
  return [
    pyproject(opts.projectName),
    { path: 'requirements.txt', content: 'django\ndjangorestframework\ndjango-environ\n' },
    ...pyDevFiles(),
    {
      path: '.env.example',
      content: 'DEBUG=true\nSECRET_KEY=change-me\nDATABASE_URL=sqlite:///db.sqlite3\n',
    },
    {
      path: 'README.md',
      content: `# ${opts.projectName}\n\n\`\`\`bash\npython -m venv .venv && source .venv/bin/activate\npip install -r requirements.txt -r requirements-dev.txt\npython manage.py migrate && python manage.py runserver\n\`\`\`\n`,
    },
    {
      path: 'manage.py',
      content: `#!/usr/bin/env python\nimport os\nimport sys\n\nif __name__ == "__main__":\n    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")\n    from django.core.management import execute_from_command_line\n\n    execute_from_command_line(sys.argv)\n`,
    },
    { path: 'config/__init__.py', content: '' },
    {
      path: 'config/settings.py',
      content: `import environ\n\nenv = environ.Env(DEBUG=(bool, False))\nenviron.Env.read_env()\n\n# Settings from environment — never hardcode secrets.\nSECRET_KEY = env("SECRET_KEY", default="change-me")\nDEBUG = env("DEBUG")\nINSTALLED_APPS = [\n    "django.contrib.contenttypes",\n    "django.contrib.auth",\n    "rest_framework",\n    "api",\n]\nROOT_URLCONF = "config.urls"\n`,
    },
    {
      path: 'config/urls.py',
      content: `from django.urls import path\nfrom api.views import health\n\nurlpatterns = [path("health/", health)]\n`,
    },
    { path: 'api/__init__.py', content: '' },
    {
      path: 'api/services.py',
      content: `# Business logic lives here — keep views thin.\ndef health_status() -> dict[str, str]:\n    return {"status": "ok"}\n`,
    },
    {
      path: 'api/views.py',
      content: `from rest_framework.decorators import api_view\nfrom rest_framework.response import Response\n\nfrom api.services import health_status\n\n\n@api_view(["GET"])\ndef health(_request) -> Response:\n    return Response(health_status())\n`,
    },
  ];
}

// ---------- Streamlit ----------

function streamlit(opts: SkeletonOpts): TemplateFile[] {
  return [
    pyproject(opts.projectName),
    { path: 'requirements.txt', content: 'streamlit\npandas\npydantic-settings\n' },
    ...pyDevFiles(),
    { path: '.env.example', content: 'APP_NAME=' + opts.projectName + '\n' },
    {
      path: 'README.md',
      content: `# ${opts.projectName}\n\n\`\`\`bash\npython -m venv .venv && source .venv/bin/activate\npip install -r requirements.txt -r requirements-dev.txt\nstreamlit run app.py\n\`\`\`\n`,
    },
    {
      path: 'settings.py',
      content: `from pydantic_settings import BaseSettings\n\n\nclass Settings(BaseSettings):\n    app_name: str = "${opts.projectName}"\n\n    class Config:\n        env_file = ".env"\n\n\nsettings = Settings()\n`,
    },
    { path: 'services/__init__.py', content: '' },
    {
      path: 'services/data.py',
      content: `import pandas as pd\nimport streamlit as st\n\n\n# Data/model logic lives in services — cache expensive calls.\n@st.cache_data\ndef load_sample() -> pd.DataFrame:\n    return pd.DataFrame({"x": [1, 2, 3], "y": [4, 5, 6]})\n`,
    },
    {
      path: 'app.py',
      content: `import streamlit as st\n\nfrom services.data import load_sample\nfrom settings import settings\n\nst.title(settings.app_name)\nst.dataframe(load_sample())\n`,
    },
  ];
}

// ---------- Gradio ----------

function gradio(opts: SkeletonOpts): TemplateFile[] {
  return [
    pyproject(opts.projectName),
    { path: 'requirements.txt', content: 'gradio\npydantic-settings\n' },
    ...pyDevFiles(),
    { path: '.env.example', content: 'APP_NAME=' + opts.projectName + '\n' },
    {
      path: 'README.md',
      content: `# ${opts.projectName}\n\n\`\`\`bash\npython -m venv .venv && source .venv/bin/activate\npip install -r requirements.txt -r requirements-dev.txt\npython app.py\n\`\`\`\n`,
    },
    {
      path: 'settings.py',
      content: `from pydantic_settings import BaseSettings\n\n\nclass Settings(BaseSettings):\n    app_name: str = "${opts.projectName}"\n\n    class Config:\n        env_file = ".env"\n\n\nsettings = Settings()\n`,
    },
    { path: 'services/__init__.py', content: '' },
    {
      path: 'services/inference.py',
      content: `# Inference/business logic lives in services; load models once at import.\ndef predict(text: str) -> str:\n    return text[::-1]\n`,
    },
    {
      path: 'app.py',
      content: `import gradio as gr\n\nfrom services.inference import predict\nfrom settings import settings\n\ndemo = gr.Interface(fn=predict, inputs="text", outputs="text", title=settings.app_name)\n\nif __name__ == "__main__":\n    demo.launch()\n`,
    },
  ];
}

// ---------- LangChain (FastAPI-served) ----------

function langchain(opts: SkeletonOpts): TemplateFile[] {
  return [
    pyproject(opts.projectName),
    {
      path: 'requirements.txt',
      content: 'langchain\nlangchain-core\nfastapi\nuvicorn[standard]\npydantic-settings\n',
    },
    ...pyDevFiles(),
    { path: '.env.example', content: 'APP_NAME=' + opts.projectName + '\nOPENAI_API_KEY=\n' },
    {
      path: 'README.md',
      content: `# ${opts.projectName}\n\n\`\`\`bash\npython -m venv .venv && source .venv/bin/activate\npip install -r requirements.txt -r requirements-dev.txt\nuvicorn app.main:app --reload\n\`\`\`\n`,
    },
    { path: 'app/__init__.py', content: '' },
    { path: 'app/core/__init__.py', content: '' },
    {
      path: 'app/core/config.py',
      content: `from pydantic_settings import BaseSettings\n\n\nclass Settings(BaseSettings):\n    app_name: str = "${opts.projectName}"\n    openai_api_key: str = ""\n\n    class Config:\n        env_file = ".env"\n\n\nsettings = Settings()\n`,
    },
    { path: 'app/prompts/system.txt', content: 'You are a helpful assistant.\n' },
    { path: 'app/services/__init__.py', content: '' },
    {
      path: 'app/services/chain.py',
      content: `from pathlib import Path\n\n\n# Chains/agents live in services; prompts are versioned in app/prompts.\ndef load_system_prompt() -> str:\n    return (Path(__file__).parent.parent / "prompts" / "system.txt").read_text()\n`,
    },
    {
      path: 'app/main.py',
      content: `from fastapi import FastAPI\n\nfrom app.core.config import settings\nfrom app.services.chain import load_system_prompt\n\napp = FastAPI(title=settings.app_name)\n\n\n@app.get("/health")\ndef health() -> dict[str, str]:\n    return {"status": "ok", "prompt_len": str(len(load_system_prompt()))}\n`,
    },
  ];
}

// ---------- Go + Gin ----------

function goGin(opts: SkeletonOpts): TemplateFile[] {
  const mod = opts.projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  return [
    {
      path: 'go.mod',
      content: `module ${mod}\n\ngo 1.22\n\nrequire github.com/gin-gonic/gin latest\n`,
    },
    {
      path: '.golangci.yml',
      content: `linters:\n  enable:\n    - govet\n    - errcheck\n    - staticcheck\n    - gofmt\n`,
    },
    {
      path: '.github/workflows/ci.yml',
      content: `name: CI\non: [push, pull_request]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-go@v5\n        with:\n          go-version: '1.22'\n      - run: test -z "$(gofmt -l .)"\n      - run: go vet ./...\n      - run: go build ./...\n`,
    },
    { path: '.gitignore', content: `/bin/\n*.exe\n.env\n.env.*\n!.env.example\n` },
    { path: '.env.example', content: 'PORT=3000\n' },
    {
      path: 'internal/config/config.go',
      content: `package config\n\nimport "os"\n\n// Typed config from env — no scattered os.Getenv elsewhere.\ntype Config struct {\n\tPort string\n}\n\nfunc Load() Config {\n\tport := os.Getenv("PORT")\n\tif port == "" {\n\t\tport = "3000"\n\t}\n\treturn Config{Port: port}\n}\n`,
    },
    {
      path: 'internal/services/health.go',
      content: `package services\n\n// Business logic lives in services; handlers stay thin.\nfunc HealthStatus() map[string]string {\n\treturn map[string]string{"status": "ok"}\n}\n`,
    },
    {
      path: 'cmd/server/main.go',
      content: `package main\n\nimport (\n\t"net/http"\n\n\t"github.com/gin-gonic/gin"\n\n\t"${mod}/internal/config"\n\t"${mod}/internal/services"\n)\n\nfunc main() {\n\tcfg := config.Load()\n\tr := gin.Default()\n\tr.GET("/health", func(c *gin.Context) {\n\t\tc.JSON(http.StatusOK, services.HealthStatus())\n\t})\n\t_ = r.Run(":" + cfg.Port)\n}\n`,
    },
  ];
}

const REGISTRY: Partial<Record<TechOption, (o: SkeletonOpts) => TemplateFile[]>> = {
  [TechOption.REACT_NEXTJS]: nextjs,
  [TechOption.NESTJS]: nestjs,
  [TechOption.FASTAPI]: fastapi,
  [TechOption.EXPRESS]: express,
  [TechOption.REACT_VITE]: reactVite,
  [TechOption.REACT_NATIVE]: reactNative,
  [TechOption.FLUTTER]: flutter,
  [TechOption.FASTIFY]: fastify,
  [TechOption.DJANGO]: django,
  [TechOption.GO_GIN]: goGin,
  [TechOption.ANGULAR]: angular,
  [TechOption.VUE_VITE]: vueVite,
  [TechOption.SVELTEKIT]: sveltekit,
  [TechOption.NUXT]: nuxt,
  [TechOption.T3]: t3,
  [TechOption.STREAMLIT]: streamlit,
  [TechOption.GRADIO]: gradio,
  [TechOption.LANGCHAIN]: langchain,
  [TechOption.VERCEL_AI]: vercelAi,
  [TechOption.MCP_SERVER]: mcpServer,
};

/** True when a first-class deterministic template exists for this tech. */
export function hasTemplate(tech: TechOption): boolean {
  return tech in REGISTRY;
}

/** Get the skeleton for a tech; falls back to the Next.js skeleton if unknown. */
export function getSkeleton(tech: TechOption, opts: SkeletonOpts): TemplateFile[] {
  return (REGISTRY[tech] ?? nextjs)(opts);
}
