import type { NextFunction, Request, Response } from 'express';
import { RefusalError } from '../../core/ai';

interface AppError extends Error {
  status?: number;
  code?: string;
}

// Terminal error handler → { error, code }. Maps typed errors to HTTP codes.
export function errorMiddleware(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (res.headersSent) return;

  if (err instanceof RefusalError) {
    res.status(422).json({ error: err.message, code: 'refusal' });
    return;
  }

  const name = err.name || '';
  if (err.status === 429 || name === 'RateLimitError') {
    res.status(429).json({ error: 'Rate limited — try again shortly.', code: 'rate_limit' });
    return;
  }
  if (err.status === 400 || name === 'ZodError') {
    res.status(400).json({ error: err.message || 'Invalid request', code: 'validation' });
    return;
  }

  // eslint-disable-next-line no-console
  console.error('[error]', err);
  res.status(502).json({ error: err.message || 'Upstream error', code: 'generic' });
}
