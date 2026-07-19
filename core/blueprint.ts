// Blueprint: the cross-surface interchange format. UI export, CLI --blueprint, or a
// committed project-forge.blueprint.json the forge skill loads to skip the Q&A.
import { z } from 'zod';
import { StackCategory, TechOption, type Blueprint } from './types';

export const BLUEPRINT_FILENAME = 'project-forge.blueprint.json';

const standardRuleSchema = z.object({
  text: z.string(),
  autoEnforced: z.boolean(),
  file: z.string(),
  tool: z.string(),
  ruleId: z.string(),
});

const standardsGroupSchema = z.object({
  category: z.string(),
  rules: z.array(standardRuleSchema),
});

const blueprintSchema = z.object({
  version: z.literal(1),
  description: z.string(),
  stackSelection: z.object({
    category: z.nativeEnum(StackCategory),
    tech: z.nativeEnum(TechOption),
  }),
  configAnswers: z.record(z.string(), z.union([z.string(), z.boolean()])),
  generatedStandards: z.array(standardsGroupSchema),
});

export function serializeBlueprint(bp: Blueprint): string {
  return JSON.stringify(bp, null, 2) + '\n';
}

export function parseBlueprint(raw: string): Blueprint {
  const json = JSON.parse(raw);
  return blueprintSchema.parse(json) as Blueprint;
}
