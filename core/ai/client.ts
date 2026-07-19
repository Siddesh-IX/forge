// Anthropic client + structured-output helpers (API-mode reasoning used by the UI
// server and the CLI). The headless Claude Code path does not use this file.
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import type { z } from 'zod';
import { getEnv, requireAnthropicKey } from '../config/env';

export class RefusalError extends Error {
  constructor(message = 'Claude declined to generate a response for this request.') {
    super(message);
    this.name = 'RefusalError';
  }
}

let _client: Anthropic | null = null;
function client(): Anthropic {
  if (!_client) _client = new Anthropic({ apiKey: requireAnthropicKey() });
  return _client;
}

export interface StructuredCall {
  system: string;
  user: string;
  maxTokens?: number;
}

/** Bounded structured call (analyze / questions / standards). */
export async function parseStructured<S extends z.ZodType>(
  schema: S,
  { system, user, maxTokens = 8000 }: StructuredCall
): Promise<z.infer<S>> {
  const env = getEnv();
  const msg = await client().messages.parse({
    model: env.CLAUDE_MODEL,
    max_tokens: maxTokens,
    thinking: { type: 'adaptive' },
    system,
    messages: [{ role: 'user', content: user }],
    output_config: { format: zodOutputFormat(schema) },
  });
  if (msg.stop_reason === 'refusal') throw new RefusalError();
  if (!msg.parsed_output) throw new Error('Model returned no structured output.');
  return msg.parsed_output;
}

/** Streaming structured call for large output (scaffold generation). */
export async function streamStructured<S extends z.ZodType>(
  schema: S,
  { system, user, maxTokens = 64000 }: StructuredCall
): Promise<z.infer<S>> {
  const env = getEnv();
  const stream = client().messages.stream({
    model: env.CLAUDE_MODEL,
    max_tokens: maxTokens,
    thinking: { type: 'adaptive' },
    system,
    messages: [{ role: 'user', content: user }],
    output_config: { format: zodOutputFormat(schema) },
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === 'refusal') throw new RefusalError();
  if (!msg.parsed_output) throw new Error('Model returned no structured output.');
  return msg.parsed_output;
}
