'use client';

import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import styles from './Fields.module.scss';

interface ToggleFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function ToggleField({ label, checked, onChange }: ToggleFieldProps) {
  return (
    <FormControlLabel
      className={styles.field}
      control={
        <Switch
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className={styles.field__toggle}
        />
      }
      label={label}
    />
  );
}
