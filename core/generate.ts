// Deterministic initial-commit generator: skeleton + canned standards + wired
// dev-experience (incl. org skills) + STANDARDS.md. No LLM, instant, offline.
import { getSkeleton, hasTemplate } from './templates';
import { getStandards } from './standards';
import { materializeConfig } from './materialize';
import { ensureDevExperience, generateStandardsMd, readPackageMeta } from './scaffold';
import {
  StackCategory,
  TechOption,
  type ConfigAnswers,
  type StackSelection,
  type StandardsGroup,
  type TemplateFile,
} from './types';

const TECH_CATEGORY: Record<TechOption, StackCategory> = {
  [TechOption.REACT_NEXTJS]: StackCategory.FRONTEND,
  [TechOption.REACT_VITE]: StackCategory.FRONTEND,
  [TechOption.NESTJS]: StackCategory.BACKEND,
  [TechOption.EXPRESS]: StackCategory.BACKEND,
  [TechOption.FASTAPI]: StackCategory.DATA_ML,
  [TechOption.REACT_NATIVE]: StackCategory.MOBILE,
  [TechOption.FLUTTER]: StackCategory.MOBILE,
  // --- Expanded stack support ---
  [TechOption.FASTIFY]: StackCategory.BACKEND,
  [TechOption.DJANGO]: StackCategory.BACKEND,
  [TechOption.GO_GIN]: StackCategory.BACKEND,
  [TechOption.ANGULAR]: StackCategory.FRONTEND,
  [TechOption.VUE_VITE]: StackCategory.FRONTEND,
  [TechOption.SVELTEKIT]: StackCategory.FRONTEND,
  [TechOption.NUXT]: StackCategory.FULLSTACK,
  [TechOption.T3]: StackCategory.FULLSTACK,
  [TechOption.STREAMLIT]: StackCategory.DATA_ML,
  [TechOption.GRADIO]: StackCategory.DATA_ML,
  [TechOption.LANGCHAIN]: StackCategory.AI_LLM,
  [TechOption.VERCEL_AI]: StackCategory.AI_LLM,
  [TechOption.MCP_SERVER]: StackCategory.AI_LLM,
};

export function techToCategory(tech: TechOption): StackCategory {
  return TECH_CATEGORY[tech] ?? StackCategory.FRONTEND;
}

/**
 * True when `tech` is a stack Forge ships first-class (enum member with a deterministic
 * skeleton). Custom/user-typed techs return false and go through the AI generation path.
 */
export function isFirstClassTech(tech: string): boolean {
  return (Object.values(TechOption) as string[]).includes(tech) && hasTemplate(tech as TechOption);
}

export interface InitialCommitInput {
  tech: TechOption;
  category?: StackCategory;
  projectName: string;
  packageManager: string;
  // Optional DB/ORM/Auth choices — materialized into the scaffold when provided.
  configAnswers?: ConfigAnswers;
}

export interface InitialCommitOutput {
  files: TemplateFile[];
  standards: StandardsGroup[];
}

export function generateInitialCommit(input: InitialCommitInput): InitialCommitOutput {
  const selection: StackSelection = {
    tech: input.tech,
    category: input.category ?? techToCategory(input.tech),
  };
  const standards = getStandards(input.tech);
  const baseSkeleton = getSkeleton(input.tech, {
    projectName: input.projectName,
    packageManager: input.packageManager,
  });
  // Layer the optional DB/ORM/Auth choices onto the base skeleton (no-op if none).
  const skeleton = materializeConfig(
    baseSkeleton,
    input.tech,
    input.projectName,
    input.configAnswers
  );
  const meta = readPackageMeta(skeleton);

  let files = ensureDevExperience(skeleton, {
    projectName: input.projectName,
    standards,
    scripts: meta.scripts,
    selection,
  });
  if (!files.some((f) => f.path === 'STANDARDS.md')) {
    files = [...files, { path: 'STANDARDS.md', content: generateStandardsMd(standards) }];
  }
  return { files, standards };
}
