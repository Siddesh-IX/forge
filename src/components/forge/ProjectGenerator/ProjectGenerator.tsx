'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DownloadIcon from '@mui/icons-material/Download';
import SaveAltIcon from '@mui/icons-material/SaveAlt';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CircularProgress from '@mui/material/CircularProgress';
import { useForgeStore } from '@/store/forgeStore';
import { forgeService } from '@/services/forge.service';
import { ROUTES } from '@/constants/routes.constants';
import { ForgeStep } from '@/types';
import { Button } from '@/components/common/Button';
import { StepIndicator } from '@/components/common/StepIndicator';
import { FolderTree } from './FolderTree';
import { downloadBlueprint } from '@/utils/blueprint.utils';
import styles from './ProjectGenerator.module.scss';

const PHASE_LABEL: Record<string, string> = {
  skill: 'Authoring an org skill for your custom stack…',
  standards: 'Deriving standards…',
  scaffold: 'Generating scaffold + starter code…',
  assembling: 'Wiring dev-tooling and zipping…',
};

export function ProjectGenerator() {
  const router = useRouter();
  const hasStarted = useRef(false);
  const [pending, setPending] = useState<'new' | 'download' | 'blueprint' | 'errorBack' | null>(
    null
  );
  const {
    stackSelection,
    description,
    analysis,
    configAnswers,
    generatedStandards,
    generationResult,
    generationProgress,
    status,
    errors,
    setGenerationResult,
    setGenerationProgress,
    setStatus,
    setError,
    setCurrentStep,
    reset,
  } = useForgeStore();

  const startGeneration = useCallback(async () => {
    if (!stackSelection || !generatedStandards) return;
    setStatus('generate', 'loading');
    setError('generate', null);
    setGenerationProgress('Starting…');
    try {
      const result = await forgeService.generate(
        {
          stackSelection,
          configAnswers,
          standards: generatedStandards,
          description,
          detectedFeatures: analysis?.detectedFeatures ?? [],
        },
        (phase) => setGenerationProgress(PHASE_LABEL[phase] || phase)
      );
      setGenerationResult(result);
      setStatus('generate', 'idle');
    } catch (err) {
      const e = err as { message?: string; code?: string };
      setStatus('generate', e.code === 'refusal' ? 'refusal' : 'error');
      setError('generate', e.message || 'Generation failed');
    }
  }, [
    stackSelection,
    generatedStandards,
    configAnswers,
    description,
    analysis,
    setGenerationResult,
    setGenerationProgress,
    setStatus,
    setError,
  ]);

  useEffect(() => {
    if (!stackSelection || !generatedStandards) {
      router.push(ROUTES.HOME);
      return;
    }
    if (!hasStarted.current && !generationResult) {
      hasStarted.current = true;
      startGeneration();
    }
  }, [stackSelection, generatedStandards, generationResult, router, startGeneration]);

  if (!stackSelection || !generatedStandards) return null;

  const handleDownload = () => {
    if (!generationResult) return;
    setPending('download');
    const bytes = Uint8Array.from(atob(generationResult.downloadData), (c) => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = generationResult.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setTimeout(() => setPending(null), 800);
  };

  const handleNewProject = () => {
    setPending('new');
    reset();
    router.push(ROUTES.HOME);
  };

  const handleSaveBlueprint = () => {
    if (!stackSelection || !generatedStandards) return;
    setPending('blueprint');
    downloadBlueprint({
      version: 1,
      description,
      stackSelection,
      configAnswers,
      generatedStandards,
    });
    setTimeout(() => setPending(null), 800);
  };

  const loading = status.generate === 'loading';
  const failed = status.generate === 'error' || status.generate === 'refusal';

  return (
    <div className={styles['project-generator']}>
      <StepIndicator currentStep={ForgeStep.GENERATE} />

      {loading && (
        <div className={styles['project-generator__loading']}>
          <CircularProgress size={64} thickness={2} />
          <h2 className={styles['project-generator__loading-title']}>Generating your project</h2>
          <p className={styles['project-generator__progress']}>{generationProgress}</p>
        </div>
      )}

      {failed && (
        <div className={styles['project-generator__error']}>
          <h2 className={styles['project-generator__error-title']}>
            {status.generate === 'refusal' ? 'Claude declined this request' : 'Generation failed'}
          </h2>
          <p className={styles['project-generator__error-message']}>{errors.generate}</p>
          <div className={styles['project-generator__error-actions']}>
            <Button
              onClick={() => {
                setPending('errorBack');
                setCurrentStep(ForgeStep.STANDARDS_PREVIEW);
                router.push(ROUTES.PREVIEW);
              }}
              variant="outlined"
              loading={pending === 'errorBack'}
            >
              <ArrowBackIcon />
              <span>Back</span>
            </Button>
            <Button
              onClick={() => {
                hasStarted.current = true;
                startGeneration();
              }}
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      {generationResult && !loading && !failed && (
        <div className={styles['project-generator__result']}>
          <div className={styles['project-generator__success-header']}>
            <CheckCircleOutlinedIcon className={styles['project-generator__success-icon']} />
            <h2 className={styles['project-generator__success-title']}>Project ready</h2>
            <p className={styles['project-generator__success-subtitle']}>
              {generationResult.fileName} — standards enforced, dev-tooling wired, agent-ready.
            </p>
          </div>

          <div className={styles['project-generator__impact']}>
            <div className={styles['project-generator__impact-tile']}>
              <span className={styles['project-generator__impact-value']}>
                {generationResult.impact.fileCount}
              </span>
              <span className={styles['project-generator__impact-label']}>files created</span>
            </div>
            <div className={styles['project-generator__impact-tile']}>
              <span className={styles['project-generator__impact-value']}>
                {generationResult.impact.standardsEnforced}
              </span>
              <span className={styles['project-generator__impact-label']}>standards enforced</span>
            </div>
            <div className={styles['project-generator__impact-tile']}>
              <span className={styles['project-generator__impact-value']}>
                {generationResult.impact.devToolingWired.length}
              </span>
              <span className={styles['project-generator__impact-label']}>dev-tools wired</span>
            </div>
          </div>

          <div className={styles['project-generator__content']}>
            <div>
              <h3 className={styles['project-generator__section-title']}>Project structure</h3>
              <FolderTree nodes={generationResult.folderTree} />
            </div>
            <div>
              <h3 className={styles['project-generator__section-title']}>Standards included</h3>
              <div className={styles['project-generator__standards-list']}>
                {generationResult.standards.map((group) => (
                  <div
                    key={group.category}
                    className={styles['project-generator__standards-group']}
                  >
                    <h4 className={styles['project-generator__standards-category']}>
                      {group.category}
                    </h4>
                    <span className={styles['project-generator__standards-count']}>
                      {group.rules.length} rules
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={styles['project-generator__actions']}>
            <Button
              onClick={handleNewProject}
              variant="outlined"
              loading={pending === 'new'}
              disabled={pending !== null}
            >
              <RestartAltIcon />
              <span>New Project</span>
            </Button>
            <Button
              onClick={handleSaveBlueprint}
              variant="outlined"
              loading={pending === 'blueprint'}
              disabled={pending !== null}
            >
              <SaveAltIcon />
              <span>Save Blueprint</span>
            </Button>
            <Button
              onClick={handleDownload}
              endIcon={<DownloadIcon />}
              loading={pending === 'download'}
              disabled={pending !== null}
            >
              Download ZIP
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
