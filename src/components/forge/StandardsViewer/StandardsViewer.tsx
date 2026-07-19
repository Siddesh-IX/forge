'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { useForgeStore } from '@/store/forgeStore';
import { ROUTES } from '@/constants/routes.constants';
import { ForgeStep } from '@/types';
import type { StandardRule } from '@/types';
import { Button } from '@/components/common/Button';
import { StepIndicator } from '@/components/common/StepIndicator';
import styles from './StandardsViewer.module.scss';

function enforcementLabel(rule: StandardRule): string {
  if (!rule.autoEnforced) return 'review-only';
  const parts = [rule.tool, rule.ruleId].filter(Boolean).join(' ');
  return rule.file ? `${parts} · ${rule.file}` : parts || 'enforced';
}

export function StandardsViewer() {
  const router = useRouter();
  const { stackSelection, generatedStandards, setCurrentStep } = useForgeStore();
  const [navigating, setNavigating] = useState<'back' | 'next' | null>(null);

  useEffect(() => {
    if (!stackSelection) router.push(ROUTES.HOME);
    else if (!generatedStandards) router.push(ROUTES.CONFIGURE);
  }, [stackSelection, generatedStandards, router]);

  if (!stackSelection || !generatedStandards) return null;

  const allRules = generatedStandards.flatMap((g) => g.rules);
  const enforced = allRules.filter((r) => r.autoEnforced).length;

  const handleBack = () => {
    setNavigating('back');
    setCurrentStep(ForgeStep.CONFIGURE);
    router.push(ROUTES.CONFIGURE);
  };

  const handleNext = () => {
    setNavigating('next');
    setCurrentStep(ForgeStep.GENERATE);
    router.push(ROUTES.GENERATE);
  };

  return (
    <div className={styles['standards-viewer']}>
      <StepIndicator currentStep={ForgeStep.STANDARDS_PREVIEW} />

      <div className={styles['standards-viewer__header']}>
        <h1 className={styles['standards-viewer__title']}>Standards Compliance</h1>
        <p className={styles['standards-viewer__subtitle']}>
          {allRules.length} standards will apply — <strong>{enforced} enforced</strong> by tooling
          (lint/format/CI), the rest flagged for review. Each shows how it&apos;s enforced.
        </p>
      </div>

      <div className={styles['standards-viewer__list']}>
        {generatedStandards.map((group) => (
          <div key={group.category} className={styles['standards-viewer__group']}>
            <h2 className={styles['standards-viewer__group-title']}>{group.category}</h2>
            <ul className={styles['standards-viewer__rules']}>
              {group.rules.map((rule) => (
                <li key={rule.text} className={styles['standards-viewer__rule']}>
                  {rule.autoEnforced ? (
                    <CheckCircleOutlinedIcon className={styles['standards-viewer__rule-icon']} />
                  ) : (
                    <RadioButtonUncheckedIcon
                      className={`${styles['standards-viewer__rule-icon']} ${styles['standards-viewer__rule-icon--review']}`}
                    />
                  )}
                  <span className={styles['standards-viewer__rule-body']}>
                    <span>{rule.text}</span>
                    <span className={styles['standards-viewer__rule-enforcement']}>
                      {enforcementLabel(rule)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className={styles['standards-viewer__actions']}>
        <Button
          onClick={handleBack}
          variant="outlined"
          loading={navigating === 'back'}
          disabled={navigating === 'next'}
        >
          <ArrowBackIcon />
          <span className={styles['standards-viewer__action-text']}>Back</span>
        </Button>
        <Button
          onClick={handleNext}
          loading={navigating === 'next'}
          disabled={navigating === 'back'}
          endIcon={<ArrowForwardIcon />}
        >
          Generate Project
        </Button>
      </div>
    </div>
  );
}
