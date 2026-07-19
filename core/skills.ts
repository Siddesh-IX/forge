// Skill loader: reads .claude/skills/<name>/SKILL.md and builds the "authoritative
// org guidance" system context injected into the API-mode prompts. The SAME skill
// files are read directly by Claude Code in the headless path — single source of truth.
import fs from 'node:fs';
import path from 'node:path';
import { getEnv } from './config/env';
import { StackCategory, TechOption, type StackSelection } from './types';

const cache = new Map<string, string>();

/** Skills relevant to a stack selection: the per-tech scaffold skill + the shared org skill. */
export function selectSkill(selection: StackSelection): string[] {
  const perTech = `scaffold-${selection.tech}`;
  return [perTech, 'org-standards-shared'];
}

/** Category → a reasonable per-tech skill fallback when the exact one is missing. */
function categoryFallbackSkill(category: StackCategory): string {
  switch (category) {
    case StackCategory.BACKEND:
      return `scaffold-${TechOption.NESTJS}`;
    case StackCategory.DATA_ML:
      return `scaffold-${TechOption.FASTAPI}`;
    case StackCategory.MOBILE:
      return `scaffold-${TechOption.REACT_NATIVE}`;
    case StackCategory.AI_LLM:
      return `scaffold-${TechOption.LANGCHAIN}`;
    case StackCategory.FULLSTACK:
    case StackCategory.FRONTEND:
    default:
      return `scaffold-${TechOption.REACT_NEXTJS}`;
  }
}

function stripFrontmatter(md: string): string {
  if (md.startsWith('---')) {
    const end = md.indexOf('\n---', 3);
    if (end !== -1) {
      const after = md.indexOf('\n', end + 1);
      return after !== -1 ? md.slice(after + 1).trimStart() : '';
    }
  }
  return md;
}

/** Read one skill's raw file content (frontmatter included). '' if missing. */
export function readSkillRaw(name: string): string {
  const file = path.join(getEnv().SKILLS_DIR, name, 'SKILL.md');
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

/** Load one skill's body (frontmatter stripped). Returns '' if the file does not exist. */
export function loadSkill(name: string): string {
  if (cache.has(name)) return cache.get(name)!;
  const file = path.join(getEnv().SKILLS_DIR, name, 'SKILL.md');
  let body = '';
  try {
    body = stripFrontmatter(fs.readFileSync(file, 'utf8'));
  } catch {
    body = '';
  }
  cache.set(name, body);
  return body;
}

/**
 * Concatenate the selected skills' markdown into a single system-prompt block.
 * Falls back to the category default per-tech skill when the exact one is absent.
 */
export function buildSystemContext(selection: StackSelection): string {
  const names = selectSkill(selection);
  const parts: string[] = [];

  for (const name of names) {
    let body = loadSkill(name);
    if (!body && name.startsWith('scaffold-')) {
      const fallback = categoryFallbackSkill(selection.category);
      if (fallback !== name) {
        body = loadSkill(fallback);
        if (body) {
          // eslint-disable-next-line no-console
          console.warn(`[skills] "${name}" missing; using fallback "${fallback}".`);
        }
      }
    }
    if (body) parts.push(`# Skill: ${name}\n\n${body}`);
  }

  return [
    'AUTHORITATIVE ORG GUIDANCE — follow this exactly when generating questions,',
    'standards, and scaffold files. These are the organization coding standards and',
    'scaffolding conventions. Do not contradict them.',
    '',
    parts.join('\n\n---\n\n'),
  ].join('\n');
}
