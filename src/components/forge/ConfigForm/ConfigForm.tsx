'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useForgeStore } from '@/store/forgeStore';
import { forgeService } from '@/services/forge.service';
import { ROUTES } from '@/constants/routes.constants';
import { FieldType, ForgeStep } from '@/types';
import type { GeneratedQuestion } from '@/types';
import { validateProjectName } from '@/utils/validator.utils';
import { Button } from '@/components/common/Button';
import { StepIndicator } from '@/components/common/StepIndicator';
import { SelectField, RadioGroupField, ToggleField, TextField } from './fields';
import styles from './ConfigForm.module.scss';

export function ConfigForm() {
  const router = useRouter();
  const {
    stackSelection,
    generatedQuestions,
    configAnswers,
    setConfigAnswer,
    setGeneratedStandards,
    setStatus,
    setError,
    setCurrentStep,
    status,
    errors,
  } = useForgeStore();
  const [projectNameError, setProjectNameError] = useState<string | null>(null);
  const [navigatingBack, setNavigatingBack] = useState(false);

  useEffect(() => {
    if (!stackSelection) router.push(ROUTES.HOME);
    else if (!generatedQuestions) router.push(ROUTES.CONFIRM);
  }, [stackSelection, generatedQuestions, router]);

  if (!stackSelection || !generatedQuestions) return null;

  const loading = status.standards === 'loading';

  const valueOf = (q: GeneratedQuestion): string | boolean => {
    const v = configAnswers[q.key];
    if (v !== undefined) return v;
    return q.fieldType === FieldType.TOGGLE ? q.defaultValue === 'true' : q.defaultValue;
  };

  const handleChange = (q: GeneratedQuestion, value: string | boolean) => {
    if (q.key === 'projectName') setProjectNameError(validateProjectName(value as string));
    setConfigAnswer(q.key, value);
  };

  const handleBack = () => {
    setNavigatingBack(true);
    setCurrentStep(ForgeStep.STACK_CONFIRM);
    router.push(ROUTES.CONFIRM);
  };

  const handleNext = async () => {
    const name = String(configAnswers.projectName ?? '');
    const nameError = validateProjectName(name);
    if (nameError) {
      setProjectNameError(nameError);
      return;
    }
    setStatus('standards', 'loading');
    setError('standards', null);
    try {
      const standards = await forgeService.getStandards(stackSelection, configAnswers);
      setGeneratedStandards(standards);
      setStatus('standards', 'idle');
      setCurrentStep(ForgeStep.STANDARDS_PREVIEW);
      router.push(ROUTES.PREVIEW);
    } catch (err) {
      const e = err as { message?: string; code?: string };
      setStatus('standards', e.code === 'refusal' ? 'refusal' : 'error');
      setError('standards', e.message || 'Failed to generate standards');
    }
  };

  const renderField = (q: GeneratedQuestion) => {
    switch (q.fieldType) {
      case FieldType.TEXT:
        return (
          <TextField
            key={q.key}
            label={q.label}
            value={valueOf(q) as string}
            placeholder={q.placeholder}
            onChange={(v) => handleChange(q, v)}
            error={q.key === 'projectName' ? projectNameError : null}
          />
        );
      case FieldType.SELECT:
        return (
          <SelectField
            key={q.key}
            label={q.label}
            value={valueOf(q) as string}
            options={q.options}
            onChange={(v) => handleChange(q, v)}
          />
        );
      case FieldType.RADIO:
        return (
          <RadioGroupField
            key={q.key}
            label={q.label}
            value={valueOf(q) as string}
            options={q.options}
            onChange={(v) => handleChange(q, v)}
          />
        );
      case FieldType.TOGGLE:
        return (
          <ToggleField
            key={q.key}
            label={q.label}
            checked={valueOf(q) as boolean}
            onChange={(v) => handleChange(q, v)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles['config-form']}>
      <StepIndicator currentStep={ForgeStep.CONFIGURE} />

      <div className={styles['config-form__header']}>
        <h1 className={styles['config-form__title']}>Configure your project</h1>
        <p className={styles['config-form__subtitle']}>
          These questions were generated for {stackSelection.tech}. Answer them to tailor the
          scaffold.
        </p>
      </div>

      {generatedQuestions.sections.map((section) => (
        <div key={section.section} className={styles['config-form__section']}>
          <h2 className={styles['config-form__section-title']}>{section.section}</h2>
          <div className={styles['config-form__fields']}>{section.questions.map(renderField)}</div>
        </div>
      ))}

      {(status.standards === 'error' || status.standards === 'refusal') && (
        <p className={styles['config-form__error']}>
          {status.standards === 'refusal'
            ? 'Claude declined this request — try adjusting your inputs.'
            : errors.standards}
        </p>
      )}

      <div className={styles['config-form__actions']}>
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
          Preview Standards
        </Button>
      </div>
    </div>
  );
}
