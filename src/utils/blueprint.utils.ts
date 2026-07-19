import type { Blueprint } from '@/types';

const FILENAME = 'project-forge.blueprint.json';

export function downloadBlueprint(bp: Blueprint): void {
  const blob = new Blob([JSON.stringify(bp, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = FILENAME;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseBlueprintText(text: string): Blueprint {
  const json = JSON.parse(text);
  const ok =
    json?.version === 1 &&
    json.stackSelection?.category &&
    json.stackSelection?.tech &&
    Array.isArray(json.generatedStandards) &&
    typeof json.configAnswers === 'object';
  if (!ok) throw new Error('Invalid blueprint file');
  return json as Blueprint;
}
