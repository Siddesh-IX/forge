// Self-verifying generation: run the generated repo's own gates on disk.
// Used by the CLI and (as instructions) the Claude Code path. NOT run per web request.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import type { VerificationGate, VerificationResult } from './types';
import { pathExists, readPackageMeta } from './scaffold';
import type { TemplateFile } from './types';

interface VerifyOptions {
  install?: boolean; // default true
  build?: boolean; // default true
  timeoutMs?: number; // per-gate, default 300000
}

function run(cmd: string, args: string[], cwd: string, timeoutMs: number): VerificationGate {
  const name = `${cmd} ${args.join(' ')}`.trim();
  const res = spawnSync(cmd, args, {
    cwd,
    timeout: timeoutMs,
    encoding: 'utf8',
    shell: process.platform === 'win32', // npm/npx are .cmd on Windows
  });
  const output = [res.stdout, res.stderr].filter(Boolean).join('\n').slice(-4000);
  const passed = res.status === 0 && !res.error;
  return { name, passed, output: output || (res.error ? String(res.error) : 'ok') };
}

/**
 * Run install → lint → typecheck → build in `outDir`. Gates absent from package.json
 * are skipped (not failed). Returns per-gate results; the caller decides on retries.
 */
export function verifyRepo(
  outDir: string,
  files: TemplateFile[],
  opts: VerifyOptions = {}
): VerificationResult {
  const cwd = path.resolve(outDir);
  const { scripts } = readPackageMeta(files);
  const timeoutMs = opts.timeoutMs ?? 300000;
  const gates: VerificationGate[] = [];

  const hasPkg = files.some((f) => f.path === 'package.json');
  if (!hasPkg) {
    return {
      ran: false,
      allPassed: false,
      gates: [{ name: 'preflight', passed: false, output: 'no package.json — cannot verify' }],
    };
  }

  if (opts.install !== false) {
    gates.push(run('npm', ['install'], cwd, timeoutMs));
    if (!gates[gates.length - 1].passed) {
      return { ran: true, allPassed: false, gates };
    }
  }

  if (scripts.lint) gates.push(run('npm', ['run', 'lint'], cwd, timeoutMs));

  if (scripts.typecheck) {
    gates.push(run('npm', ['run', 'typecheck'], cwd, timeoutMs));
  } else if (pathExists(path.join(cwd, 'tsconfig.json'))) {
    gates.push(run('npx', ['tsc', '--noEmit'], cwd, timeoutMs));
  }

  if (opts.build !== false && scripts.build) {
    gates.push(run('npm', ['run', 'build'], cwd, timeoutMs));
  }

  return { ran: true, allPassed: gates.every((g) => g.passed), gates };
}
