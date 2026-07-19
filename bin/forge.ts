#!/usr/bin/env node
// Project Forge CLI — headless generation sharing the SAME core pipeline as the web app.
// Same description + stack + answers → identical output. First-class stacks are
// deterministic + offline; custom/user-typed stacks use the AI path (ANTHROPIC_API_KEY).
//
// Usage:
//   forge --describe "a realtime chat app with auth and postgres" [--out dir] [--yes] [--no-verify]
//   forge --blueprint project-forge.blueprint.json [--out dir] [--no-verify]
import path from 'node:path';
import fs from 'node:fs';
import { stdin, stdout } from 'node:process';
import { select, input, confirm } from '@inquirer/prompts';
import { analyzeDescription, RefusalError } from '../core/ai';
import { buildQuestions } from '../core/questions';
import { generateProject } from '../core/pipeline';
import { writeToDisk, computeImpact, detectDevTooling } from '../core/scaffold';
import { verifyRepo } from '../core/verify';
import { coverageWarning } from '../core/coverage';
import { parseBlueprint, serializeBlueprint, BLUEPRINT_FILENAME } from '../core/blueprint';
import {
  FieldType,
  TechOption,
  type Blueprint,
  type ConfigAnswers,
  type GeneratedQuestions,
  type StackSelection,
  type StandardsGroup,
} from '../core/types';

interface Args {
  describe?: string;
  blueprint?: string;
  out?: string;
  yes: boolean;
  verify: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { yes: false, verify: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--describe') args.describe = argv[++i];
    else if (a === '--blueprint') args.blueprint = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (a === '--yes' || a === '-y') args.yes = true;
    else if (a === '--no-verify') args.verify = false;
  }
  return args;
}

const isTTY = Boolean(stdin.isTTY);

function log(msg: string): void {
  stdout.write(msg + '\n');
}

/** Reject empty / non-kebab project names so the field behaves like a real form input. */
function validateProjectName(value: string): true | string {
  const s = value.trim();
  if (!s) return 'Project name is required';
  if (!/^[a-z][a-z0-9-]*$/.test(s)) {
    return 'Use lowercase letters, numbers and hyphens, starting with a letter (e.g. my-app)';
  }
  return true;
}

/** Project description via a styled inquirer field (not a raw readline chat line). */
async function promptDescription(): Promise<string> {
  const answer = await input({
    message: 'Describe your project',
    validate: (v) => (v.trim() ? true : 'Enter a short description of what you want to build'),
  });
  return answer.trim();
}

// Sentinel value for the "enter manually" choice appended to every option list.
const CUSTOM = '__custom__';

/** Interactive single-select with a free-text escape as the last option. */
async function selectWithCustom(
  message: string,
  options: { value: string; label: string }[],
  defaultValue: string
): Promise<string> {
  const choices = [
    ...options.map((o) => ({ name: o.label, value: o.value })),
    { name: '✎ Enter manually…', value: CUSTOM },
  ];
  const hasDefault = options.some((o) => o.value === defaultValue);
  const picked = await select({
    message,
    choices,
    default: hasDefault ? defaultValue : undefined,
    loop: false,
  });
  if (picked !== CUSTOM) return picked;
  return (await input({ message: `${message} (type a value)` })).trim() || defaultValue;
}

async function collectAnswers(
  questions: GeneratedQuestions,
  auto: boolean
): Promise<ConfigAnswers> {
  const answers: ConfigAnswers = {};
  for (const section of questions.sections) {
    if (!auto && isTTY) log(`\n=== ${section.section} ===`);
    for (const q of section.questions) {
      if (auto || !isTTY) {
        answers[q.key] =
          q.fieldType === FieldType.TOGGLE ? q.defaultValue === 'true' : q.defaultValue;
        continue;
      }
      if (q.fieldType === FieldType.TOGGLE) {
        answers[q.key] = await confirm({ message: q.label, default: q.defaultValue === 'true' });
      } else if (q.options.length > 0) {
        const def = q.defaultValue || q.options[0].value;
        answers[q.key] = await selectWithCustom(q.label, q.options, def);
      } else if (q.key === 'projectName') {
        answers[q.key] = (
          await input({
            message: q.label,
            default: q.defaultValue || q.placeholder || undefined,
            validate: validateProjectName,
          })
        ).trim();
      } else {
        answers[q.key] =
          (await input({ message: q.label, default: q.defaultValue })).trim() || q.defaultValue;
      }
    }
  }
  return answers;
}

interface Ctx {
  selection: StackSelection;
  answers: ConfigAnswers;
  // Present only for the blueprint path; the pipeline computes standards otherwise.
  standards?: StandardsGroup[];
  description: string;
  detectedFeatures: string[];
}

function fromBlueprint(bpPath: string): Ctx {
  const bp: Blueprint = parseBlueprint(fs.readFileSync(bpPath, 'utf8'));
  log(`Loaded blueprint: ${bp.stackSelection.category} / ${bp.stackSelection.tech}`);
  return {
    selection: bp.stackSelection,
    answers: bp.configAnswers,
    standards: bp.generatedStandards,
    description: bp.description,
    detectedFeatures: [],
  };
}

async function fromDescription(description: string, auto: boolean): Promise<Ctx> {
  log('Analyzing description…');
  const analysis = await analyzeDescription(description);
  log(`\nSuggested stack: ${analysis.category} / ${analysis.tech}`);
  log(`Why: ${analysis.rationale}`);
  if (analysis.alternatives.length) {
    log('Alternatives: ' + analysis.alternatives.map((a) => `${a.tech} (${a.reason})`).join('; '));
  }
  log(`Detected features: ${analysis.detectedFeatures.join(', ') || '(none)'}`);

  let tech = analysis.tech;
  if (!auto && isTTY) {
    const seen = new Set<string>();
    const opts = [
      { value: analysis.tech, label: `${analysis.tech} (recommended)` },
      ...analysis.alternatives.map((a) => ({ value: a.tech, label: `${a.tech} — ${a.reason}` })),
    ].filter((o) => !seen.has(o.value) && seen.add(o.value));
    // Free-text via "Enter manually…" is allowed — matches the web flow's custom tech.
    tech = (await selectWithCustom('Choose your stack', opts, analysis.tech)) as TechOption;
  }
  const selection: StackSelection = { category: analysis.category, tech };

  const coverage = coverageWarning(analysis.category, tech, analysis.detectedFeatures);
  if (coverage) log(`\n⚠️  ${coverage}`);

  // Deterministic question set — the SAME one the web /questions route serves.
  const questions = buildQuestions(selection);
  const answers = await collectAnswers(questions, auto);

  return {
    selection,
    answers,
    description,
    detectedFeatures: analysis.detectedFeatures,
  };
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const auto = args.yes || !isTTY;

  let ctx: Ctx;
  if (args.blueprint) {
    ctx = fromBlueprint(path.resolve(args.blueprint));
  } else {
    const description = args.describe || (isTTY ? await promptDescription() : '');
    if (!description) {
      log('Error: provide --describe "…" or --blueprint <path>.');
      process.exitCode = 1;
      return;
    }
    ctx = await fromDescription(description, auto);
  }

  const projectName = String(ctx.answers.projectName || 'app');
  const outDir = path.resolve(args.out || projectName);

  log('\nGenerating scaffold (this can take a bit)…');
  const { files, standards } = await generateProject({
    selection: ctx.selection,
    configAnswers: ctx.answers,
    description: ctx.description,
    detectedFeatures: ctx.detectedFeatures,
    standards: ctx.standards,
    onPhase: (phase) => log(`  … ${phase}`),
  });

  await writeToDisk(files, outDir);
  log(`\nWrote ${files.length} files to ${outDir}`);

  // Self-verify (value-add 7)
  let verification = null;
  if (args.verify) {
    log('\nSelf-verifying (install → lint → typecheck → build)…');
    verification = verifyRepo(outDir, files);
    for (const g of verification.gates) {
      log(`  ${g.passed ? '✓' : '✗'} ${g.name}`);
      if (!g.passed)
        log(
          g.output
            .split('\n')
            .slice(-8)
            .map((l) => '      ' + l)
            .join('\n')
        );
    }
  }

  const impact = computeImpact(files, standards, verification);
  log('\n=== Impact ===');
  log(`Files created:        ${impact.fileCount}`);
  log(`Standards enforced:   ${impact.standardsEnforced}`);
  log(`Standards review-only:${impact.standardsReviewOnly}`);
  log(`Dev-tooling wired:    ${impact.devToolingWired.join(', ')}`);
  log(`Est. minutes saved:   ${impact.estimatedMinutesSaved}`);
  if (verification)
    log(`Verification:         ${verification.allPassed ? 'ALL GREEN' : 'has failures'}`);

  // Offer/emit a blueprint for reuse.
  const bp: Blueprint = {
    version: 1,
    description: ctx.description,
    stackSelection: ctx.selection,
    configAnswers: ctx.answers,
    generatedStandards: standards,
  };
  const bpPath = path.join(outDir, BLUEPRINT_FILENAME);
  if (!fs.existsSync(bpPath)) {
    fs.writeFileSync(bpPath, serializeBlueprint(bp));
    log(`\nSaved ${BLUEPRINT_FILENAME} (reuse with: forge --blueprint ${bpPath})`);
  }

  log(`\nDone. Detected dev-tooling: ${detectDevTooling(files).join(', ')}`);
}

main().catch((err) => {
  if (err instanceof Error && err.name === 'ExitPromptError') {
    log('\nCancelled.');
  } else if (err instanceof RefusalError) {
    log(`\nClaude declined this request. Try rephrasing the description.`);
  } else {
    log(`\nError: ${err instanceof Error ? err.message : String(err)}`);
  }
  process.exitCode = 1;
});
