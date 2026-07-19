'use client';

import { useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CircularProgress from '@mui/material/CircularProgress';
import { useForgeStore } from '@/store/forgeStore';
import { forgeService } from '@/services/forge.service';
import { ROUTES } from '@/constants/routes.constants';
import { ForgeStep } from '@/types';
import { parseBlueprintText } from '@/utils/blueprint.utils';
import { Button } from '@/components/common/Button';
import { StepIndicator } from '@/components/common/StepIndicator';
import styles from './DescriptionInput.module.scss';

export function DescriptionInput() {
  const router = useRouter();
  const {
    description,
    setDescription,
    setAnalysis,
    setStackSelection,
    setConfigAnswers,
    setGeneratedStandards,
    setStatus,
    setError,
    setCurrentStep,
    status,
    errors,
    reset,
  } = useForgeStore();
  const [text, setText] = useState(description);
  const [importError, setImportError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Reset any stuck loading state on mount
  useEffect(() => {
    if (status.analyze === 'loading') {
      setStatus('analyze', 'idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loading = status.analyze === 'loading';
  const isButtonDisabled = !text.trim() || loading;

  // Trivially thin input — catch it before spending an API call.
  const isTooShort = (s: string) => {
    const t = s.trim();
    return t.length < 15 || t.split(/\s+/).length < 4;
  };

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    if (isTooShort(text)) {
      setStatus('analyze', 'clarify');
      setError(
        'analyze',
        "Add a little more — what you're building and the platform (web, mobile, API)."
      );
      return;
    }
    reset();
    setDescription(text);
    setStatus('analyze', 'loading');
    setError('analyze', null);
    try {
      const analysis = await forgeService.analyze(text);
      if (analysis.needsClarification) {
        setStatus('analyze', 'clarify');
        setError(
          'analyze',
          analysis.clarificationReason || 'Add a bit more detail so Forge can pick the right stack.'
        );
        return;
      }
      setAnalysis(analysis);
      setStackSelection({ category: analysis.category, tech: analysis.tech });
      setStatus('analyze', 'idle');
      setCurrentStep(ForgeStep.STACK_CONFIRM);
      router.push(ROUTES.CONFIRM);
    } catch (err) {
      const e = err as { message?: string; code?: string };
      setStatus('analyze', e.code === 'refusal' ? 'refusal' : 'error');
      setError('analyze', e.message || 'Failed to analyze the description');
    }
  };

  const handleImport = async (file: File) => {
    setImportError(null);
    try {
      const bp = parseBlueprintText(await file.text());
      reset();
      setDescription(bp.description);
      setStackSelection(bp.stackSelection);
      setConfigAnswers(bp.configAnswers);
      setGeneratedStandards(bp.generatedStandards);
      setCurrentStep(ForgeStep.STANDARDS_PREVIEW);
      router.push(ROUTES.PREVIEW);
    } catch {
      setImportError('That file is not a valid project-forge blueprint.');
    }
  };

  return (
    <div className={styles['description-input']}>
      {loading && (
        <div className={styles['description-input__overlay']} role="status" aria-live="polite">
          <CircularProgress size={52} thickness={3} />
          <p className={styles['description-input__overlay-title']}>Analyzing your project…</p>
          <p className={styles['description-input__overlay-text']}>
            Reading your description and choosing the best stack + org standards.
          </p>
        </div>
      )}

      <div className={styles['description-input__brand']}>
        <h1 className={styles['description-input__brand-name']}>Forge</h1>
        <p className={styles['description-input__brand-tagline']}>
          Describe it. Forge it. Ship it.{' '}
          <span className={styles['description-input__brand-sub']}>The end of Sprint Zero.</span>
        </p>
      </div>

      <StepIndicator currentStep={ForgeStep.DESCRIBE} />

      <div className={styles['description-input__header']}>
        <h2 className={styles['description-input__title']}>Describe your project</h2>
        <p className={styles['description-input__subtitle']}>
          Tell Forge what you want to build. It picks the stack, enforces your org standards, and
          scaffolds a ready-to-run repo — no boilerplate, no setup.
        </p>
      </div>

      <textarea
        className={styles['description-input__textarea']}
        placeholder="e.g. A real-time task management web app with user authentication, role-based access control, real-time collaboration features using WebSockets, PostgreSQL database for data persistence, and RESTful API endpoints for CRUD operations."
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
      />

      {status.analyze === 'clarify' && (
        <p className={styles['description-input__hint']}>{errors.analyze}</p>
      )}
      {(status.analyze === 'error' || status.analyze === 'refusal') && (
        <p className={styles['description-input__error']}>
          {status.analyze === 'refusal'
            ? 'Claude declined this request — try rephrasing your description.'
            : errors.analyze}
        </p>
      )}
      {importError && <p className={styles['description-input__error']}>{importError}</p>}

      <div className={styles['description-input__actions']}>
        <div className={styles['description-input__import-wrap']}>
          <button
            type="button"
            className={styles['description-input__import']}
            onClick={() => fileRef.current?.click()}
            title="Upload a project-forge.blueprint.json file (.json)"
          >
            <UploadFileIcon fontSize="small" />
            <span>Upload a blueprint</span>
          </button>
          <span className={styles['description-input__import-hint']}>
            Accepts a <code>.json</code> blueprint
          </span>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className={styles['description-input__file']}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImport(file);
            e.target.value = '';
          }}
        />
        <Button onClick={handleAnalyze} disabled={isButtonDisabled} endIcon={<ArrowForwardIcon />}>
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Analyze & Suggest Stack'}
        </Button>
      </div>
    </div>
  );
}
