'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useForgeStore } from '@/store/forgeStore';
import { forgeService } from '@/services/forge.service';
import { ROUTES } from '@/constants/routes.constants';
import { ForgeStep, TechOption } from '@/types';
import { coverageWarning } from '@/utils/coverage.utils';
import { Button } from '@/components/common/Button';
import { StepIndicator } from '@/components/common/StepIndicator';
import styles from './StackConfirm.module.scss';

export function StackConfirm() {
  const router = useRouter();
  const {
    description,
    analysis,
    stackSelection,
    setStackSelection,
    setGeneratedQuestions,
    setStatus,
    setError,
    setCurrentStep,
    status,
    errors,
  } = useForgeStore();
  const [selectedTech, setSelectedTech] = useState<TechOption | null>(stackSelection?.tech ?? null);
  const [customTech, setCustomTech] = useState('');
  const [navigatingBack, setNavigatingBack] = useState(false);

  useEffect(() => {
    if (!analysis || !stackSelection) router.push(ROUTES.HOME);
  }, [analysis, stackSelection, router]);

  if (!analysis || !stackSelection) return null;

  // A manually-typed tech wins over the card selection. It may be outside the known
  // TechOption set — the engine falls back to a generic scaffold, so we cast at this
  // deliberate user-input boundary and warn below when the value is unrecognized.
  const trimmedCustom = customTech.trim();
  const tech = (trimmedCustom || selectedTech || stackSelection.tech) as TechOption;
  const knownTechs = Object.values(TechOption) as string[];
  const isCustomUnknown = trimmedCustom !== '' && !knownTechs.includes(trimmedCustom);
  const coverage = coverageWarning(analysis.category, tech, analysis.detectedFeatures);
  const loading = status.questions === 'loading';

  const handleSelectOption = (value: TechOption) => {
    setSelectedTech(value);
    setCustomTech('');
  };

  const handleBack = () => {
    setNavigatingBack(true);
    setCurrentStep(ForgeStep.DESCRIBE);
    router.push(ROUTES.HOME);
  };

  const handleNext = async () => {
    const selection = { category: stackSelection.category, tech };
    setStackSelection(selection);
    setStatus('questions', 'loading');
    setError('questions', null);
    try {
      const questions = await forgeService.getQuestions(selection, description);
      setGeneratedQuestions(questions);
      setStatus('questions', 'idle');
      setCurrentStep(ForgeStep.CONFIGURE);
      router.push(ROUTES.CONFIGURE);
    } catch (err) {
      const e = err as { message?: string; code?: string };
      setStatus('questions', e.code === 'refusal' ? 'refusal' : 'error');
      setError('questions', e.message || 'Failed to generate questions');
    }
  };

  const options: { value: TechOption; label: string; primary: boolean }[] = [
    { value: analysis.tech, label: 'Recommended', primary: true },
    ...analysis.alternatives.map((a) => ({ value: a.tech, label: a.reason, primary: false })),
  ];

  return (
    <div className={styles['stack-confirm']}>
      <StepIndicator currentStep={ForgeStep.STACK_CONFIRM} />

      <div className={styles['stack-confirm__header']}>
        <h1 className={styles['stack-confirm__title']}>Confirm your stack</h1>
        <p className={styles['stack-confirm__subtitle']}>
          Based on your description, Forge suggests <strong>{analysis.category}</strong> using{' '}
          <strong>{analysis.tech}</strong>. Confirm or pick an alternative.
        </p>
      </div>

      <div className={styles['stack-confirm__rationale']}>
        <h3 className={styles['stack-confirm__rationale-title']}>Why this stack</h3>
        <p>{analysis.rationale}</p>
        {analysis.detectedFeatures.length > 0 && (
          <div className={styles['stack-confirm__features']}>
            {analysis.detectedFeatures.map((f) => (
              <span key={f} className={styles['stack-confirm__feature']}>
                {f}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className={styles['stack-confirm__options']}>
        {options.map((opt) => (
          <div
            key={opt.value}
            className={`${styles['stack-confirm__option']} ${
              tech === opt.value ? styles['stack-confirm__option--selected'] : ''
            }`}
            onClick={() => handleSelectOption(opt.value)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleSelectOption(opt.value);
            }}
          >
            <div className={styles['stack-confirm__option-head']}>
              <span className={styles['stack-confirm__option-tech']}>{opt.value}</span>
              {tech === opt.value && (
                <CheckCircleIcon className={styles['stack-confirm__option-check']} />
              )}
            </div>
            <span className={styles['stack-confirm__option-label']}>{opt.label}</span>
          </div>
        ))}
      </div>

      <div className={styles['stack-confirm__manual']}>
        <label className={styles['stack-confirm__manual-label']} htmlFor="manual-tech">
          Don&apos;t see your stack? Enter it manually
        </label>
        <input
          id="manual-tech"
          type="text"
          className={styles['stack-confirm__manual-input']}
          placeholder="e.g. spring-boot, laravel, rails"
          value={customTech}
          onChange={(e) => setCustomTech(e.target.value)}
        />
        {isCustomUnknown && (
          <p className={styles['stack-confirm__note']}>
            &ldquo;{trimmedCustom}&rdquo; isn&apos;t a first-class stack — Forge will scaffold a
            generic starter, but your org standards and dev-tooling still apply.
          </p>
        )}
      </div>

      {coverage && <p className={styles['stack-confirm__note']}>⚠️ {coverage}</p>}

      {(status.questions === 'error' || status.questions === 'refusal') && (
        <p className={styles['stack-confirm__error']}>
          {status.questions === 'refusal'
            ? 'Claude declined this request — try a different description.'
            : errors.questions}
        </p>
      )}

      <div className={styles['stack-confirm__actions']}>
        <Button onClick={handleBack} variant="outlined" loading={navigatingBack} disabled={loading}>
          <ArrowBackIcon />
          <span>Back</span>
        </Button>
        <Button
          onClick={handleNext}
          disabled={navigatingBack}
          loading={loading}
          endIcon={<ArrowForwardIcon />}
        >
          Configure
        </Button>
      </div>
    </div>
  );
}
