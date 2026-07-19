'use client';

import MuiTextField from '@mui/material/TextField';
import styles from './Fields.module.scss';

interface TextFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  error?: string | null;
}

export function TextField({ label, value, placeholder, onChange, error }: TextFieldProps) {
  return (
    <MuiTextField
      fullWidth
      className={styles.field}
      label={label}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      error={!!error}
      helperText={error}
      variant="outlined"
    />
  );
}
