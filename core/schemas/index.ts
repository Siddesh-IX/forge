// Zod schemas for structured outputs. JSON-schema limits: no min/max length, no
// minima/maxima, no recursion; optionality expressed as required-plus-sentinel
// ([] / "" / false), not .optional(). Objects are .strict() → additionalProperties:false.
import { z } from 'zod';
import { StackCategory, TechOption } from '../types';

export const analyzeSchema = z
  .object({
    category: z.nativeEnum(StackCategory),
    tech: z.nativeEnum(TechOption),
    rationale: z.string(),
    alternatives: z.array(
      z.object({ tech: z.nativeEnum(TechOption), reason: z.string() }).strict()
    ),
    detectedFeatures: z.array(z.string()),
    needsClarification: z.boolean(),
    clarificationReason: z.string(), // "" when no clarification is needed
  })
  .strict();

const standardRuleSchema = z
  .object({
    text: z.string(),
    autoEnforced: z.boolean(),
    file: z.string(), // "" when review-only
    tool: z.string(), // "" when review-only
    ruleId: z.string(), // "" when review-only
  })
  .strict();

export const standardsSchema = z
  .object({
    groups: z.array(
      z.object({ category: z.string(), rules: z.array(standardRuleSchema) }).strict()
    ),
  })
  .strict();

// A dynamically-generated org scaffold skill for a custom/unsupported tech.
export const skillSchema = z
  .object({
    skill: z.string(), // full SKILL.md markdown (frontmatter + sections)
  })
  .strict();

export const scaffoldSchema = z
  .object({
    files: z.array(z.object({ path: z.string(), content: z.string() }).strict()),
    enforcement: z.array(
      z
        .object({
          standard: z.string(),
          autoEnforced: z.boolean(),
          file: z.string(),
          tool: z.string(),
          ruleId: z.string(),
        })
        .strict()
    ),
    postInstallNotes: z.array(z.string()),
  })
  .strict();

export type ScaffoldSchema = z.infer<typeof scaffoldSchema>;
