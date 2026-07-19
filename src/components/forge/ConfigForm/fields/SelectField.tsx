'use client';

import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MuiSelect from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import type { ConfigOption } from '@/constants/config.constants';
import styles from './Fields.module.scss';

interface SelectFieldProps {
  label: string;
  value: string;
  options: ConfigOption[];
  onChange: (value: string) => void;
}

export function SelectField({ label, value, options, onChange }: SelectFieldProps) {
  return (
    <FormControl fullWidth className={styles.field}>
      <InputLabel className={styles.field__label}>{label}</InputLabel>
      <MuiSelect
        value={value}
        label={label}
        onChange={(e) => onChange(e.target.value)}
        className={styles.field__select}
      >
        {options.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </MuiSelect>
    </FormControl>
  );
}
