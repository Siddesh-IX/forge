// Materialize the developer's OPTIONAL Database / ORM / Auth choices into the scaffold:
// ready `.env` + documented `.env.example`, a docker-compose service for the DB, the
// matching dependencies, and connection/auth stubs. "none"/absent choices are skipped —
// nothing is forced. This is what makes a generated repo run without manual wiring.
import { TechOption, type ConfigAnswers, type TemplateFile } from './types';

const NODE_TECHS = new Set<TechOption>([
  TechOption.NESTJS,
  TechOption.EXPRESS,
  TechOption.FASTIFY,
  TechOption.NUXT,
  TechOption.T3,
  TechOption.REACT_NEXTJS,
  TechOption.SVELTEKIT,
  TechOption.VERCEL_AI,
]);
const PY_TECHS = new Set<TechOption>([TechOption.FASTAPI, TechOption.DJANGO, TechOption.LANGCHAIN]);

interface Choices {
  database: string;
  orm: string;
  auth: string;
}

function parseChoices(answers?: ConfigAnswers): Choices {
  const s = (k: string) => String(answers?.[k] ?? 'none').trim() || 'none';
  return { database: s('database'), orm: s('orm'), auth: s('authStrategy') };
}

// ---- small file helpers (operate on a mutable copy of the file set) ----

function find(files: TemplateFile[], path: string): TemplateFile | undefined {
  return files.find((f) => f.path === path);
}

function addFile(files: TemplateFile[], path: string, content: string): void {
  if (!find(files, path)) files.push({ path, content });
}

interface EnvVar {
  key: string;
  value: string;
  secret?: boolean; // secrets are blank in .env.example, real (dev) value in .env
}

function upsertEnv(files: TemplateFile[], vars: EnvVar[]): void {
  const ensure = (name: string, forExample: boolean) => {
    let f = find(files, name);
    if (!f) {
      f = { path: name, content: '' };
      files.push(f);
    }
    for (const v of vars) {
      if (new RegExp(`^${v.key}=`, 'm').test(f.content)) continue;
      const val = forExample && v.secret ? '' : v.value;
      f.content += (f.content && !f.content.endsWith('\n') ? '\n' : '') + `${v.key}=${val}\n`;
    }
  };
  ensure('.env.example', true);
  ensure('.env', false);
}

function mergePackageJson(
  files: TemplateFile[],
  deps: Record<string, string> = {},
  devDeps: Record<string, string> = {},
  scripts: Record<string, string> = {}
): void {
  const f = find(files, 'package.json');
  if (!f) return;
  try {
    const pkg = JSON.parse(f.content);
    pkg.dependencies = { ...(pkg.dependencies || {}), ...deps };
    if (Object.keys(devDeps).length)
      pkg.devDependencies = { ...(pkg.devDependencies || {}), ...devDeps };
    if (Object.keys(scripts).length) pkg.scripts = { ...(pkg.scripts || {}), ...scripts };
    f.content = JSON.stringify(pkg, null, 2) + '\n';
  } catch {
    /* leave package.json untouched if it isn't parseable */
  }
}

function appendRequirements(files: TemplateFile[], pkgs: string[]): void {
  const f = find(files, 'requirements.txt');
  if (!f) return;
  for (const p of pkgs) {
    if (new RegExp(`^${p}( |$|==|>=|~=)`, 'm').test(f.content)) continue;
    f.content += (f.content.endsWith('\n') || !f.content ? '' : '\n') + p + '\n';
  }
}

// ---- database metadata (compose service + connection URL) ----

interface DbMeta {
  url: (name: string) => string;
  compose?: (name: string) => string;
}

const DB: Record<string, DbMeta> = {
  postgres: {
    url: (n) => `postgresql://postgres:postgres@localhost:5432/${n}`,
    compose: (n) =>
      `  db:\n    image: postgres:16-alpine\n    restart: unless-stopped\n    environment:\n      POSTGRES_USER: postgres\n      POSTGRES_PASSWORD: postgres\n      POSTGRES_DB: ${n}\n    ports:\n      - '5432:5432'\n    volumes:\n      - dbdata:/var/lib/postgresql/data\n`,
  },
  mysql: {
    url: (n) => `mysql://root:root@localhost:3306/${n}`,
    compose: (n) =>
      `  db:\n    image: mysql:8\n    restart: unless-stopped\n    environment:\n      MYSQL_ROOT_PASSWORD: root\n      MYSQL_DATABASE: ${n}\n    ports:\n      - '3306:3306'\n    volumes:\n      - dbdata:/var/lib/mysql\n`,
  },
  mongodb: {
    url: (n) => `mongodb://localhost:27017/${n}`,
    compose: () =>
      `  db:\n    image: mongo:7\n    restart: unless-stopped\n    ports:\n      - '27017:27017'\n    volumes:\n      - dbdata:/data/db\n`,
  },
  sqlite: {
    url: () => 'file:./dev.db',
  },
};

function addCompose(files: TemplateFile[], dbKey: string, projectName: string): void {
  const meta = DB[dbKey];
  if (!meta?.compose) return; // sqlite / unknown → no service
  addFile(
    files,
    'docker-compose.yml',
    `services:\n${meta.compose(projectName)}\nvolumes:\n  dbdata:\n`
  );
}

// ---- ORM materialization ----

const PRISMA_PROVIDER: Record<string, string> = {
  postgres: 'postgresql',
  mysql: 'mysql',
  mongodb: 'mongodb',
  sqlite: 'sqlite',
};

function materializeOrm(files: TemplateFile[], database: string, orm: string): void {
  switch (orm) {
    case 'prisma': {
      const provider = PRISMA_PROVIDER[database] || 'postgresql';
      addFile(
        files,
        'prisma/schema.prisma',
        `datasource db {\n  provider = "${provider}"\n  url      = env("DATABASE_URL")\n}\n\ngenerator client {\n  provider = "prisma-client-js"\n}\n\n// Sample model — replace with your domain.\nmodel Example {\n  id   Int    @id @default(autoincrement())\n  name String\n}\n`
      );
      addFile(
        files,
        'src/lib/prisma.ts',
        `import { PrismaClient } from '@prisma/client';\n\n// Single shared client — import this everywhere.\nexport const prisma = new PrismaClient();\n`
      );
      mergePackageJson(
        files,
        { '@prisma/client': 'latest' },
        { prisma: 'latest' },
        { 'db:generate': 'prisma generate', 'db:migrate': 'prisma migrate dev' }
      );
      break;
    }
    case 'drizzle':
      addFile(
        files,
        'src/db/schema.ts',
        `import { pgTable, serial, text } from 'drizzle-orm/pg-core';\n\n// Sample table — replace with your domain.\nexport const example = pgTable('example', {\n  id: serial('id').primaryKey(),\n  name: text('name').notNull(),\n});\n`
      );
      addFile(
        files,
        'src/db/index.ts',
        `import { drizzle } from 'drizzle-orm/node-postgres';\nimport { Pool } from 'pg';\n\nconst pool = new Pool({ connectionString: process.env.DATABASE_URL });\nexport const db = drizzle(pool);\n`
      );
      mergePackageJson(
        files,
        { 'drizzle-orm': 'latest', pg: 'latest' },
        { 'drizzle-kit': 'latest', '@types/pg': 'latest' }
      );
      break;
    case 'typeorm':
      addFile(
        files,
        'src/data-source.ts',
        `import 'reflect-metadata';\nimport { DataSource } from 'typeorm';\n\nexport const AppDataSource = new DataSource({\n  type: '${database === 'mysql' ? 'mysql' : 'postgres'}',\n  url: process.env.DATABASE_URL,\n  entities: ['src/entities/*.ts'],\n  synchronize: false,\n});\n`
      );
      mergePackageJson(files, { typeorm: 'latest', 'reflect-metadata': 'latest' });
      break;
    case 'mongoose':
      addFile(
        files,
        'src/db/mongoose.ts',
        `import mongoose from 'mongoose';\n\nexport async function connectDb(): Promise<void> {\n  await mongoose.connect(process.env.DATABASE_URL as string);\n}\n`
      );
      mergePackageJson(files, { mongoose: 'latest' });
      break;
    case 'sqlalchemy': {
      const driver =
        database === 'postgres' ? 'psycopg2-binary' : database === 'mysql' ? 'pymysql' : '';
      addFile(
        files,
        'app/db.py',
        `from sqlalchemy import create_engine\nfrom sqlalchemy.orm import declarative_base, sessionmaker\nimport os\n\nengine = create_engine(os.environ["DATABASE_URL"])\nSessionLocal = sessionmaker(bind=engine)\nBase = declarative_base()\n`
      );
      appendRequirements(files, ['sqlalchemy', driver].filter(Boolean));
      break;
    }
    case 'tortoise':
      appendRequirements(files, ['tortoise-orm']);
      addFile(
        files,
        'app/db.py',
        `# Configure Tortoise ORM with DATABASE_URL. See tortoise-orm docs.\nTORTOISE_ORM = {"connections": {"default": __import__("os").environ["DATABASE_URL"]}}\n`
      );
      break;
    case 'beanie':
      appendRequirements(files, ['beanie', 'motor']);
      break;
    case 'django-orm':
      addFile(
        files,
        'config/database_note.md',
        `# Database\n\nDjango reads \`DATABASE_URL\` from the environment (django-environ). Add to settings.py:\n\n\`\`\`python\nDATABASES = {"default": env.db_url("DATABASE_URL")}\n\`\`\`\n`
      );
      break;
    default:
      break;
  }
}

// ---- Auth materialization ----

function materializeAuth(
  files: TemplateFile[],
  auth: string,
  isNode: boolean,
  isPy: boolean
): void {
  if (auth === 'jwt') {
    upsertEnv(files, [{ key: 'JWT_SECRET', value: 'dev-secret-change-me', secret: true }]);
    if (isNode) {
      addFile(
        files,
        'src/auth/jwt.ts',
        `import jwt from 'jsonwebtoken';\n\nconst secret = process.env.JWT_SECRET as string;\n\nexport function signToken(payload: object): string {\n  return jwt.sign(payload, secret, { expiresIn: '1h' });\n}\n\nexport function verifyToken<T>(token: string): T {\n  return jwt.verify(token, secret) as T;\n}\n`
      );
      mergePackageJson(files, { jsonwebtoken: 'latest' }, { '@types/jsonwebtoken': 'latest' });
    } else if (isPy) {
      addFile(
        files,
        'app/auth.py',
        `import os\nimport jwt\n\n_SECRET = os.environ["JWT_SECRET"]\n\n\ndef sign_token(payload: dict) -> str:\n    return jwt.encode(payload, _SECRET, algorithm="HS256")\n\n\ndef verify_token(token: str) -> dict:\n    return jwt.decode(token, _SECRET, algorithms=["HS256"])\n`
      );
      appendRequirements(files, ['pyjwt']);
    }
  } else if (auth === 'session') {
    upsertEnv(files, [{ key: 'SESSION_SECRET', value: 'dev-secret-change-me', secret: true }]);
    if (isNode)
      mergePackageJson(
        files,
        { 'express-session': 'latest' },
        { '@types/express-session': 'latest' }
      );
    else if (isPy) appendRequirements(files, ['itsdangerous']);
  } else if (auth === 'oauth') {
    upsertEnv(files, [
      { key: 'OAUTH_CLIENT_ID', value: '', secret: true },
      { key: 'OAUTH_CLIENT_SECRET', value: '', secret: true },
    ]);
    if (isNode) mergePackageJson(files, { passport: 'latest' });
    else if (isPy) appendRequirements(files, ['authlib']);
  }
}

/**
 * Layer the optional DB/ORM/Auth config onto a base skeleton. No-op when nothing is
 * selected. Returns a new file array; never mutates the input.
 */
export function materializeConfig(
  files: TemplateFile[],
  tech: TechOption,
  projectName: string,
  answers?: ConfigAnswers
): TemplateFile[] {
  const { database, orm, auth } = parseChoices(answers);
  const hasDb = database !== 'none';
  const hasAuth = auth !== 'none';
  if (!hasDb && !hasAuth) return files;

  const out = files.map((f) => ({ ...f }));
  const isNode = NODE_TECHS.has(tech);
  const isPy = PY_TECHS.has(tech);
  const dbName = projectName.toLowerCase().replace(/[^a-z0-9_]/g, '_') || 'app';

  if (hasDb) {
    const meta = DB[database];
    if (meta) {
      upsertEnv(out, [{ key: 'DATABASE_URL', value: meta.url(dbName) }]);
      addCompose(out, database, dbName);
    }
    if (orm !== 'none') materializeOrm(out, database, orm);
  }
  if (hasAuth) materializeAuth(out, auth, isNode, isPy);

  return out;
}
