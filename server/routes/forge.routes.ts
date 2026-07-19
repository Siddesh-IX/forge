import { Router, type Request, type Response, type NextFunction } from 'express';
import { analyzeDescription, generateStandards, RefusalError } from '../../core/ai';
import { isFirstClassTech } from '../../core/generate';
import { getStandards } from '../../core/standards';
import { buildQuestions } from '../../core/questions';
import { generateProject } from '../../core/pipeline';
import { assembleResult } from '../../core/scaffold';
import type { ConfigAnswers, StackSelection, StandardsGroup } from '../../core/types';

const router = Router();

// Wrap async handlers so rejections reach the error middleware (belt for Express 5).
function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) => fn(req, res, next).catch(next);
}

// AI is used ONLY here: natural-language description -> suggested stack.
router.post(
  '/analyze',
  asyncHandler(async (req, res) => {
    const { description } = req.body as { description?: string };
    if (!description) {
      res.status(400).json({ error: 'description is required', code: 'validation' });
      return;
    }
    res.json(await analyzeDescription(description));
  })
);

// Config questions — deterministic, shared with the CLI via core/questions.
router.post('/questions', (req: Request, res: Response) => {
  const { stackSelection } = req.body as { stackSelection?: StackSelection };
  res.json(buildQuestions(stackSelection));
});

// Standards: deterministic canned set for first-class stacks; AI-generated for a
// custom/user-typed tech so the preview reflects THAT stack (not a fallback).
router.post(
  '/standards',
  asyncHandler(async (req, res) => {
    const { stackSelection, configAnswers } = req.body as {
      stackSelection?: StackSelection;
      configAnswers?: ConfigAnswers;
    };
    if (!stackSelection) {
      res.status(400).json({ error: 'stackSelection is required', code: 'validation' });
      return;
    }
    if (isFirstClassTech(stackSelection.tech)) {
      res.json({ standards: getStandards(stackSelection.tech) });
      return;
    }
    try {
      const standards = await generateStandards(stackSelection, configAnswers ?? {});
      res.json({ standards });
    } catch (err) {
      if (err instanceof RefusalError) {
        res.status(422).json({ error: err.message, code: 'refusal' });
        return;
      }
      throw err;
    }
  })
);

// SSE generation. Delegates to the shared core pipeline so the output is identical to
// the CLI; the route only owns the streamed progress + final zip/tree/impact assembly.
router.post('/generate', (req: Request, res: Response) => {
  const {
    stackSelection,
    configAnswers,
    standards: bodyStandards,
    description = '',
    detectedFeatures = [],
  } = req.body as {
    stackSelection?: StackSelection;
    configAnswers?: ConfigAnswers;
    standards?: StandardsGroup[];
    description?: string;
    detectedFeatures?: string[];
  };

  if (!stackSelection || !configAnswers?.projectName) {
    res
      .status(400)
      .json({ error: 'stackSelection and a projectName are required', code: 'validation' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const send = (event: string, data: unknown) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  void (async () => {
    try {
      const projectName = String(configAnswers.projectName);
      const { files, standards } = await generateProject({
        selection: stackSelection,
        configAnswers,
        description,
        detectedFeatures,
        standards: bodyStandards,
        onPhase: (phase) => send('progress', { phase }),
      });

      send('progress', { phase: 'assembling' });
      const { result } = await assembleResult(files, standards, projectName, stackSelection);

      send('done', result);
      res.end();
    } catch (err) {
      send('error', {
        error: err instanceof Error ? err.message : 'Generation failed',
        code: err instanceof RefusalError ? 'refusal' : 'generic',
      });
      res.end();
    }
  })();
});

export { router as forgeRoutes };
