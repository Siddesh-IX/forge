// Analyze a free-text project description → suggested stack/tech + rationale + features.
import { parseStructured } from './client';
import { cached, cacheKey } from './cache';
import { analyzeSchema } from '../schemas';
import { loadSkill } from '../skills';
import { StackCategory, TechOption, type AnalyzeResult } from '../types';

const CATEGORIES = Object.values(StackCategory).join(', ');
const TECHS = Object.values(TechOption).join(', ');

function systemPrompt(): string {
  const org = loadSkill('org-standards-shared');
  return [
    'You are Project Forge, an expert at choosing the right stack for a described project and',
    'scaffolding it to organization standards.',
    '',
    'AUTHORITATIVE ORG GUIDANCE (shared standards):',
    org,
    '',
    `Valid categories: ${CATEGORIES}.`,
    `Valid tech values: ${TECHS}.`,
    'Pick the single best category + tech for the description. Give a concise rationale, 1-2',
    'alternatives (each a valid tech with a one-line reason), and a list of detected features',
    '(short slugs like "auth", "realtime", "payments", "postgres", "file-upload").',
    '',
    'If the description is too vague to confidently choose a stack (e.g. no hint of platform,',
    'domain, or what is being built — "an app", "a website", "something with AI"), set',
    'needsClarification=true and clarificationReason to ONE short, specific sentence telling the',
    'user what to add (e.g. "Say whether this is web, mobile, or an API, and what it does."). Still',
    'return your best-guess category/tech. Otherwise set needsClarification=false and',
    'clarificationReason="".',
  ].join('\n');
}

export async function analyzeDescription(description: string): Promise<AnalyzeResult> {
  return cached(cacheKey('analyze', description), () =>
    parseStructured(analyzeSchema, {
      system: systemPrompt(),
      user: `Project description:\n\n${description}`,
      maxTokens: 4000,
    })
  );
}
