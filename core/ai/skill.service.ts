// Dynamically author an org scaffold skill (SKILL.md) for a custom/unsupported tech.
// Mirrors the format of the first-class scaffold-* skills so a generated repo is
// standards-encoded and agent-ready even for a stack Forge doesn't ship natively.
import { parseStructured } from './client';
import { skillSchema } from '../schemas';
import { loadSkill } from '../skills';
import type { StackSelection } from '../types';

function systemPrompt(selection: StackSelection): string {
  const org = loadSkill('org-standards-shared');
  return [
    'You are Project Forge. Author a scaffold SKILL.md for a technology the org does NOT ship a',
    'first-class skill for. Follow the shared org standards below EXACTLY and keep the same shape',
    'and density as the existing scaffold skills.',
    '',
    'AUTHORITATIVE ORG GUIDANCE (shared standards):',
    org,
    '',
    `Produce a complete SKILL.md (markdown) for scaffolding "${selection.tech}" to org standards.`,
    'It MUST include, in this order:',
    `- YAML frontmatter with "name: scaffold-${selection.tech}" and a one-line "description:".`,
    '- A "# Scaffold: ..." title and the line "Load alongside `org-standards-shared`."',
    '- Sections: "## Directory conventions" (code block), "## Standards (enforce where marked)"',
    '  (use italic _..._ notes for how each rule is enforced), "## Enforcement tooling (emit)",',
    '  "## Dependency policy" (deps as latest/caret — never pinned), "## Starter-code guidance",',
    '  "## Dev-experience checklist", "## Scaffold checklist".',
    '- Encode the org essentials for this stack: strict typing / no untyped escapes, layered',
    '  structure (handlers/UI thin; logic in services), typed config from env (no hardcoded',
    '  secrets), a formatter + linter wired to a pre-commit hook + CI, and never commit .env.',
    'Return the full markdown in the "skill" field. Keep it tight (~60 lines).',
  ].join('\n');
}

/** Generate a scaffold SKILL.md (markdown string) for a custom tech. */
export async function generateSkill(
  selection: StackSelection,
  description: string
): Promise<string> {
  const result = await parseStructured(skillSchema, {
    system: systemPrompt(selection),
    user:
      `Tech: ${selection.tech} (category: ${selection.category})\n\n` +
      `Project description (for tone/context only):\n${description}`,
    maxTokens: 8000,
  });
  return result.skill;
}
