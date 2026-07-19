// Shared generation pipeline: turns a confirmed stack + config answers into the final
// file set + standards. This is the SINGLE source of truth for how a project is
// generated — both the web (/generate route) and the CLI call it, so the same input
// always yields the same output.
//
// - First-class stack  → deterministic, offline (skeleton + materialized DB/ORM/auth +
//                         canned standards + dev-experience + STANDARDS.md).
// - Custom/typed stack  → AI authors a skill + standards + scaffold, then the SAME
//                         dev-experience + STANDARDS.md payload is layered on.
import { generateInitialCommit, isFirstClassTech } from './generate';
import { generateSkill, generateStandards, generateScaffold } from './ai';
import { ensureDevExperience, generateStandardsMd, readPackageMeta } from './scaffold';
import type { ConfigAnswers, StackSelection, StandardsGroup, TemplateFile } from './types';

export interface GenerateProjectInput {
  selection: StackSelection;
  configAnswers: ConfigAnswers;
  description?: string;
  detectedFeatures?: string[];
  // Precomputed standards (e.g. from a blueprint or the /standards preview). For a
  // first-class stack these are ignored in favor of the deterministic canned set; for
  // a custom stack they are reused so generation is reproducible instead of re-inferred.
  standards?: StandardsGroup[];
  // Coarse progress hook — receives 'skill' | 'standards' | 'scaffold' as work proceeds.
  onPhase?: (phase: string) => void;
}

export interface GenerateProjectOutput {
  files: TemplateFile[];
  standards: StandardsGroup[];
}

export async function generateProject(input: GenerateProjectInput): Promise<GenerateProjectOutput> {
  const { selection, configAnswers } = input;
  const description = input.description ?? '';
  const detectedFeatures = input.detectedFeatures ?? [];
  const projectName = String(configAnswers.projectName || 'app');
  const packageManager = String(configAnswers.packageManager || 'npm');

  if (isFirstClassTech(selection.tech)) {
    // Deterministic, offline. generateInitialCommit already materializes the optional
    // DB/ORM/auth choices and wires dev-experience + STANDARDS.md.
    input.onPhase?.('scaffold');
    const commit = generateInitialCommit({
      tech: selection.tech,
      category: selection.category,
      projectName,
      packageManager,
      configAnswers,
    });
    return { files: commit.files, standards: commit.standards };
  }

  // Custom / user-typed tech → AI authors skill + standards + scaffold.
  input.onPhase?.('skill');
  const skillMd = await generateSkill(selection, description);

  input.onPhase?.('standards');
  const standards =
    input.standards && input.standards.length
      ? input.standards
      : await generateStandards(selection, configAnswers);

  input.onPhase?.('scaffold');
  const scaffold = await generateScaffold(
    selection,
    configAnswers,
    standards,
    description,
    detectedFeatures
  );

  let files: TemplateFile[] = [
    ...scaffold.files,
    { path: `.claude/skills/scaffold-${selection.tech}/SKILL.md`, content: skillMd },
  ];

  // Layer on the same dev-experience + STANDARDS.md the first-class path guarantees.
  const meta = readPackageMeta(files);
  files = ensureDevExperience(files, {
    projectName,
    standards,
    scripts: meta.scripts,
    selection,
  });
  if (!files.some((f) => f.path === 'STANDARDS.md')) {
    files.push({ path: 'STANDARDS.md', content: generateStandardsMd(standards) });
  }

  return { files, standards };
}
