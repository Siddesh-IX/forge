'use client';

import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import MuiRadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import type { ConfigOption } from '@/constants/config.constants';
import styles from './Fields.module.scss';

interface RadioGroupFieldProps {
  label: string;
  value: string;
  options: ConfigOption[];
  onChange: (value: string) => void;
}

export function RadioGroupField({ label, value, options, onChange }: RadioGroupFieldProps) {
  return (
    <FormControl className={styles.field}>
      <FormLabel className={styles.field__label}>{label}</FormLabel>
      <MuiRadioGroup value={value} onChange={(e) => onChange(e.target.value)} row>
        {options.map((opt) => (
          <FormControlLabel
            key={opt.value}
            value={opt.value}
            control={<Radio className={styles.field__radio} />}
            label={opt.label}
            className={styles.field__option}
          />
        ))}
      </MuiRadioGroup>
    </FormControl>
  );
}
