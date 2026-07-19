// Generate the enforced standards (StandardRule[]) for the confirmed stack + config.
import { parseStructured } from './client';
import { standardsSchema } from '../schemas';
import { buildSystemContext } from '../skills';
import type { ConfigAnswers, StackSelection, StandardsGroup } from '../types';

function systemPrompt(selection: StackSelection): string {
  return [
    buildSystemContext(selection),
    '',
    'Produce the coding standards that will be ENFORCED in the generated project, grouped by',
    'category. For each rule set: text (the rule), autoEnforced (true if a lint/format/CI rule can',
    'enforce it), and when enforced tool (e.g. eslint, stylelint, prettier, tsc), ruleId (the exact',
    'rule id), and file (the config file). For review-only rules set autoEnforced=false and leave',
    'tool/ruleId/file as empty strings. Prefer rules that CAN be auto-enforced. Base everything on the',
    'authoritative org guidance above.',
  ].join('\n');
}

export async function generateStandards(
  selection: StackSelection,
  answers: ConfigAnswers
): Promise<StandardsGroup[]> {
  const result = await parseStructured(standardsSchema, {
    system: systemPrompt(selection),
    user:
      `Stack: ${selection.category} / ${selection.tech}\n\n` +
      `Config answers:\n${JSON.stringify(answers, null, 2)}`,
    maxTokens: 8000,
  });
  return result.groups;
}
