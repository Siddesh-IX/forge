// Canonical, framework-agnostic types for Project Forge.
// `src/types/*` re-export from here so the Next app, Express server, CLI, and core
// engine all share one definition.

export enum StackCategory {
  FRONTEND = 'frontend',
  BACKEND = 'backend',
  FULLSTACK = 'fullstack',
  MOBILE = 'mobile',
  DATA_ML = 'data-ml',
  AI_LLM = 'ai-llm',
}

export enum TechOption {
  REACT_NEXTJS = 'react-nextjs',
  REACT_VITE = 'react-vite',
  NESTJS = 'nestjs',
  EXPRESS = 'express',
  FASTAPI = 'fastapi',
  REACT_NATIVE = 'react-native',
  FLUTTER = 'flutter',
  // --- Expanded stack support ---
  FASTIFY = 'fastify',
  DJANGO = 'django',
  GO_GIN = 'go-gin',
  ANGULAR = 'angular',
  VUE_VITE = 'vue-vite',
  SVELTEKIT = 'sveltekit',
  NUXT = 'nuxt',
  T3 = 't3',
  STREAMLIT = 'streamlit',
  GRADIO = 'gradio',
  LANGCHAIN = 'langchain',
  VERCEL_AI = 'vercel-ai',
  MCP_SERVER = 'mcp-server',
}

export enum ForgeStep {
  DESCRIBE = 0,
  STACK_CONFIRM = 1,
  CONFIGURE = 2,
  STANDARDS_PREVIEW = 3,
  GENERATE = 4,
}

export enum FieldType {
  TEXT = 'text',
  SELECT = 'select',
  RADIO = 'radio',
  TOGGLE = 'toggle',
}

export interface StackSelection {
  category: StackCategory;
  tech: TechOption;
}

// The wizard collects a free-form answers map keyed by question slug; values are
// strings (select/radio/text) or booleans (toggle). This is the wire contract to /generate.
export type ConfigAnswers = Record<string, string | boolean>;

// ---- Dynamic (AI-generated) shapes ----

export interface AnalyzeAlternative {
  tech: TechOption;
  reason: string;
}

export interface AnalyzeResult {
  category: StackCategory;
  tech: TechOption;
  rationale: string;
  alternatives: AnalyzeAlternative[];
  detectedFeatures: string[];
  // Set when the description is too vague to confidently choose a stack. The reason
  // is one short sentence; "" when no clarification is needed.
  needsClarification: boolean;
  clarificationReason: string;
}

export interface GeneratedOption {
  value: string;
  label: string;
}

export interface GeneratedQuestion {
  key: string;
  label: string;
  fieldType: FieldType;
  // Always present; `[]` / `""` are sentinels (JSON-schema limits forbid optional).
  options: GeneratedOption[];
  placeholder: string;
  defaultValue: string;
  required: boolean;
}

export interface GeneratedSection {
  section: string;
  questions: GeneratedQuestion[];
}

export interface GeneratedQuestions {
  sections: GeneratedSection[];
}

// ---- Standards ----

// A single standard rule + how it is enforced. `autoEnforced:false` with empty
// file/tool/ruleId = review-only (sentinel style; no nullable objects).
export interface StandardRule {
  text: string;
  autoEnforced: boolean;
  file: string;
  tool: string;
  ruleId: string;
}

export interface StandardsGroup {
  category: string;
  rules: StandardRule[];
}

// ---- Generation output ----

export interface TemplateFile {
  path: string;
  content: string;
}

export interface FolderNode {
  name: string;
  type: 'file' | 'folder';
  children?: FolderNode[];
}

export interface VerificationGate {
  name: string; // install | lint | typecheck | build | static-check
  passed: boolean;
  output: string;
}

export interface VerificationResult {
  ran: boolean;
  allPassed: boolean;
  gates: VerificationGate[];
}

export interface ImpactSummary {
  fileCount: number;
  standardsEnforced: number;
  standardsReviewOnly: number;
  devToolingWired: string[]; // e.g. ['.claude', '.github', '.cursor', 'AGENTS.md']
  verification: VerificationResult | null;
  estimatedMinutesSaved: number;
}

export interface GenerationResult {
  downloadData: string; // base64 ZIP (UI path)
  fileName: string;
  folderTree: FolderNode[];
  standards: StandardsGroup[];
  impact: ImpactSummary;
}

// ---- Blueprint (cross-surface interchange format) ----

export interface Blueprint {
  version: 1;
  description: string;
  stackSelection: StackSelection;
  configAnswers: ConfigAnswers;
  generatedStandards: StandardsGroup[];
}
