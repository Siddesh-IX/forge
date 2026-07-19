// Simple in-memory response cache to cut token cost on repeated inputs
// (e.g. re-analyzing the same description). Process-lifetime only.
import { createHash } from 'node:crypto';

const store = new Map<string, unknown>();

export function cacheKey(...parts: unknown[]): string {
  return createHash('sha1').update(JSON.stringify(parts)).digest('hex');
}

export async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  if (store.has(key)) return store.get(key) as T;
  const value = await fn();
  store.set(key, value);
  return value;
}
