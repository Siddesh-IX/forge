#!/usr/bin/env node
// Deterministic initial-commit generator (no LLM, no API key, offline).
//
// Usage:
//   npm run forge:new -- --tech react-nextjs --name my-app [--pm npm] [--out ./output/my-app]
import path from 'node:path';
import { stdout } from 'node:process';
import { generateInitialCommit } from '../core/generate';
import { writeToDisk, computeImpact, detectDevTooling } from '../core/scaffold';
import { initialCommit } from '../core/git';
import { hasTemplate } from '../core/templates';
import { TechOption, type ConfigAnswers } from '../core/types';

function log(msg: string): void {
  stdout.write(msg + '\n');
}

function parseArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--'))
      out[a.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
  }
  return out;
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const techs = Object.values(TechOption) as string[];
  const tech = args.tech as TechOption;

  if (!tech || !techs.includes(tech)) {
    log(`Error: --tech is required and must be one of: ${techs.join(', ')}`);
    process.exitCode = 1;
    return;
  }
  if (!hasTemplate(tech)) {
    log(`Note: no first-class template for "${tech}" yet — using the Next.js skeleton as a base.`);
  }

  const projectName = args.name || 'app';
  const packageManager = args.pm || 'npm';
  const outDir = path.resolve(args.out || path.join('output', projectName));

  const doGit = args['no-git'] !== 'true';

  // Optional DB/ORM/Auth — materialized into the scaffold when provided (env + docker
  // compose + client/schema + auth stub), matching the web and `npm run forge` flows.
  // Omit any of them to skip. "none" is treated the same as omitting.
  const configAnswers: ConfigAnswers = { projectName, packageManager };
  if (args.db && args.db !== 'none') configAnswers.database = args.db;
  if (args.orm && args.orm !== 'none') configAnswers.orm = args.orm;
  if (args.auth && args.auth !== 'none') configAnswers.authStrategy = args.auth;

  const { files, standards } = generateInitialCommit({
    tech,
    projectName,
    packageManager,
    configAnswers,
  });
  writeToDisk(files, outDir).then(() => {
    const impact = computeImpact(files, standards, null);
    log(`\n✓ Initial commit scaffolded for ${projectName} (${tech})`);
    log(`  Location:            ${outDir}`);
    log(`  Files created:       ${impact.fileCount}`);
    log(
      `  Standards enforced:  ${impact.standardsEnforced} (review-only: ${impact.standardsReviewOnly})`
    );
    log(`  Dev-tooling wired:   ${detectDevTooling(files).join(', ')}`);
    const wired = [
      configAnswers.database && `db=${configAnswers.database}`,
      configAnswers.orm && `orm=${configAnswers.orm}`,
      configAnswers.authStrategy && `auth=${configAnswers.authStrategy}`,
    ].filter(Boolean);
    if (wired.length) log(`  Config materialized: ${wired.join(', ')}`);

    if (doGit) {
      const git = initialCommit(outDir);
      log(`  Git:                 ${git.ok ? '✓ ' : '✗ '}${git.message}`);
    }

    log(
      `\n  Next: cd into it and (optionally) run \`npm install && npm run lint\` to see standards enforced.`
    );
  });
}

main();
