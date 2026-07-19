import { apiClient } from './api.service';
import { API_ENDPOINTS } from '@/constants/api.constants';
import type {
  AnalyzeResult,
  ConfigAnswers,
  GeneratedQuestions,
  GenerationResult,
  StackSelection,
  StandardsGroup,
} from '@/types';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface GenerateRequest {
  stackSelection: StackSelection;
  configAnswers: ConfigAnswers;
  standards: StandardsGroup[];
  description: string;
  detectedFeatures: string[];
}

export const forgeService = {
  async analyze(description: string): Promise<AnalyzeResult> {
    const res = await apiClient.post<AnalyzeResult>(API_ENDPOINTS.ANALYZE, { description });
    return res.data;
  },

  async getQuestions(
    stackSelection: StackSelection,
    description: string
  ): Promise<GeneratedQuestions> {
    const res = await apiClient.post<GeneratedQuestions>(API_ENDPOINTS.QUESTIONS, {
      stackSelection,
      description,
    });
    return res.data;
  },

  async getStandards(
    stackSelection: StackSelection,
    configAnswers: ConfigAnswers
  ): Promise<StandardsGroup[]> {
    const res = await apiClient.post<{ standards: StandardsGroup[] }>(API_ENDPOINTS.STANDARDS, {
      stackSelection,
      configAnswers,
    });
    return res.data.standards;
  },

  /**
   * Streamed generation. Emits coarse phase progress via onProgress; resolves with the
   * final GenerationResult. Uses fetch (POST) + SSE parsing since EventSource is GET-only.
   */
  async generate(
    data: GenerateRequest,
    onProgress?: (phase: string) => void
  ): Promise<GenerationResult> {
    const res = await fetch(`${baseURL}${API_ENDPOINTS.GENERATE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok || !res.body) {
      let message = 'Generation failed';
      let code = 'generic';
      try {
        const err = await res.json();
        message = err.error || message;
        code = err.code || code;
      } catch {
        /* non-JSON error */
      }
      throw { message, code, status: res.status };
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let result: GenerationResult | null = null;
    let streamError: { message: string; code: string } | null = null;

    const handleEvent = (event: string, dataStr: string) => {
      const payload = dataStr ? JSON.parse(dataStr) : {};
      if (event === 'progress') onProgress?.(payload.phase || '');
      else if (event === 'done') result = payload as GenerationResult;
      else if (event === 'error') streamError = { message: payload.error, code: payload.code };
    };

    // Parse SSE frames: blocks separated by \n\n, lines `event:` / `data:`.
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let sep;
      while ((sep = buffer.indexOf('\n\n')) !== -1) {
        const frame = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        let event = 'message';
        let dataStr = '';
        for (const line of frame.split('\n')) {
          if (line.startsWith('event:')) event = line.slice(6).trim();
          else if (line.startsWith('data:')) dataStr += line.slice(5).trim();
        }
        handleEvent(event, dataStr);
      }
    }

    if (streamError) throw streamError;
    if (!result)
      throw { message: 'No result returned from generation', code: 'generic', status: 500 };
    return result;
  },
};
