'use client';

import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import { ForgeStep } from '@/types';
import styles from './StepIndicator.module.scss';

const STEP_LABELS = ['Describe', 'Confirm Stack', 'Configure', 'Standards', 'Generate'];

interface StepIndicatorProps {
  currentStep: ForgeStep;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className={styles['step-indicator']}>
      <Stepper activeStep={currentStep} alternativeLabel>
        {STEP_LABELS.map((label) => (
          <Step key={label}>
            <StepLabel
              slotProps={{
                label: { className: styles['step-indicator__label'] },
              }}
            >
              {label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>
    </div>
  );
}
