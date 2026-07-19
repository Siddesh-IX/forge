// Generate the scaffold file set (streamed) for the confirmed stack + config + standards.
import { streamStructured } from './client';
import { scaffoldSchema, type ScaffoldSchema } from '../schemas';
import { buildSystemContext } from '../skills';
import type { ConfigAnswers, StackSelection, StandardsGroup, TemplateFile } from '../types';

function systemPrompt(selection: StackSelection): string {
  return [
    buildSystemContext(selection),
    '',
    'Generate the INITIAL COMMIT for THIS stack — a standardized starter scaffold, NOT a working',
    'application. Follow the directory conventions and enforcement tooling above. Requirements:',
    '- Emit the standardized folder structure + config files for the stack.',
    '- Enforce the standards: emit real eslint/prettier(/stylelint) configs wired to husky +',
    '  lint-staged + a CI workflow. Every auto-enforceable standard must map to a real rule.',
    '- Include AT MOST a few tiny illustrative stub files (e.g. one example component/route/model + a',
    '  placeholder entry point) that show the conventions — do NOT implement features, business logic,',
    '  real endpoints, DB schemas, auth flows, or UI screens.',
    '- Keep the total to roughly 10–15 files. This is a project a team starts from, not a product.',
    '- Dependency manifests MUST use "latest" or caret (^) ranges. NEVER invent pinned versions.',
    '- Return: files (path + content for every file), enforcement (each standard mapped to its',
    '  config file/rule, or autoEnforced=false for review-only), and postInstallNotes.',
    '- Do NOT include a lockfile or node_modules.',
  ].join('\n');
}

export interface ScaffoldOutput {
  files: TemplateFile[];
  enforcement: ScaffoldSchema['enforcement'];
  postInstallNotes: string[];
}

export async function generateScaffold(
  selection: StackSelection,
  answers: ConfigAnswers,
  standards: StandardsGroup[],
  description: string,
  detectedFeatures: string[] = []
): Promise<ScaffoldOutput> {
  const result = await streamStructured(scaffoldSchema, {
    system: systemPrompt(selection),
    user:
      `Stack: ${selection.category} / ${selection.tech}\n\n` +
      `Project description:\n${description}\n\n` +
      `Detected features: ${detectedFeatures.join(', ') || '(none)'}\n\n` +
      `Config answers:\n${JSON.stringify(answers, null, 2)}\n\n` +
      `Standards to enforce:\n${JSON.stringify(standards, null, 2)}`,
    maxTokens: 24000,
  });
  return {
    files: result.files,
    enforcement: result.enforcement,
    postInstallNotes: result.postInstallNotes,
  };
}
