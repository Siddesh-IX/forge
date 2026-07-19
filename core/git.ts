// Optional: turn the generated skeleton into a real git repo with an initial commit
// (the product's namesake). Best-effort — never throws.
import { spawnSync } from 'node:child_process';
import path from 'node:path';

export interface GitResult {
  ok: boolean;
  message: string;
}

export function initialCommit(outDir: string, commitMessage = 'chore: initial commit'): GitResult {
  const cwd = path.resolve(outDir);
  // git is a real executable (not a .cmd shim), so no shell — avoids Windows
  // arg-splitting that would break a commit message containing spaces.
  const run = (args: string[]) => spawnSync('git', args, { cwd, encoding: 'utf8' });

  const init = run(['init']);
  if (init.status !== 0) {
    return { ok: false, message: `git init failed: ${init.stderr || init.error || 'unknown'}` };
  }
  run(['add', '-A']);
  const commit = run(['commit', '-m', commitMessage]);
  if (commit.status !== 0) {
    return {
      ok: false,
      message: `git commit failed (is git identity configured?): ${commit.stderr?.trim() || 'unknown'}`,
    };
  }
  return { ok: true, message: 'initialized git repo with an initial commit' };
}
