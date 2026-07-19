// Typed, validated environment config. Only the SDK-backed surfaces (UI server, CLI)
// require ANTHROPIC_API_KEY; the pure-core and Claude Code paths do not.
import path from 'node:path';
import { z } from 'zod';
import dotenv from 'dotenv';

// Load .env.<NODE_ENV> then .env (first value wins; dotenv does not override).
const NODE_ENV = process.env.NODE_ENV || 'development';
const repoRoot = process.cwd();
dotenv.config({ path: path.join(repoRoot, `.env.${NODE_ENV}`) });
dotenv.config({ path: path.join(repoRoot, '.env') });

const envSchema = z.object({
  ANTHROPIC_API_KEY: z.string().optional(),
  CLAUDE_MODEL: z.string().default('claude-opus-4-8'),
  SERVER_PORT: z.coerce.number().default(3001),
  CLIENT_ORIGIN: z.string().default('http://localhost:3000'),
  SKILLS_DIR: z.string().default(path.join(repoRoot, '.claude', 'skills')),
  OUT_DIR: z.string().default(process.cwd()),
  NODE_ENV: z.string().default('development'),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration:\n${parsed.error.toString()}`);
  }
  cached = parsed.data;
  return cached;
}

// Call this from SDK surfaces (server, CLI) before making an Anthropic request.
export function requireAnthropicKey(): string {
  const key = getEnv().ANTHROPIC_API_KEY;
  if (!key) {
    throw new Error(
      'ANTHROPIC_API_KEY is not set. Add it to .env.development (or your environment) ' +
        'to use the API-backed surfaces (UI server / CLI). The Claude Code path needs no key.'
    );
  }
  return key;
}
