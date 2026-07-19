// Warn when the chosen stack only covers one tier (front OR back) but the described
// app needs both. Pure + shared by the UI (Stack Confirm) and the CLI. Returns a short
// message or null. Unknown/custom techs and full-stack-capable techs never warn.
import { StackCategory, TechOption } from './types';

// Pure client SPAs — genuinely need a separate API.
const FRONTEND_ONLY = new Set<TechOption>([
  TechOption.REACT_VITE,
  TechOption.ANGULAR,
  TechOption.VUE_VITE,
]);

// API/server-only frameworks — need a separate UI for a full app.
const BACKEND_ONLY = new Set<TechOption>([
  TechOption.NESTJS,
  TechOption.EXPRESS,
  TechOption.FASTIFY,
  TechOption.DJANGO,
  TechOption.GO_GIN,
  TechOption.FASTAPI,
]);

// Detected-feature slugs that imply a back end is required.
const SERVER_FEATURES = new Set([
  'auth',
  'database',
  'postgres',
  'mysql',
  'mongodb',
  'api',
  'realtime',
  'websocket',
  'websockets',
  'payments',
  'storage',
  'file-upload',
  'queue',
]);

const FULLSTACK_HINT = 'a full-stack stack (Next.js, Nuxt, T3, SvelteKit)';

export function coverageWarning(
  category: StackCategory | string,
  tech: TechOption | string,
  detectedFeatures: string[] = []
): string | null {
  const t = tech as TechOption;
  const frontendOnly = FRONTEND_ONLY.has(t);
  const backendOnly = BACKEND_ONLY.has(t);
  if (!frontendOnly && !backendOnly) return null; // custom/unknown or full-stack-capable

  const needsBoth = category === StackCategory.FULLSTACK;
  const featureNeedsServer = detectedFeatures.some((f) => SERVER_FEATURES.has(f.toLowerCase()));

  if (frontendOnly && (needsBoth || featureNeedsServer)) {
    return `${t} is frontend-only. Your app will also need a backend/API — generate one separately, or choose ${FULLSTACK_HINT}.`;
  }
  if (backendOnly && needsBoth) {
    return `${t} is backend-only. Your app will also need a frontend — generate one separately, or choose ${FULLSTACK_HINT}.`;
  }
  return null;
}
