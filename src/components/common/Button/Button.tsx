'use client';

import MuiButton from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import styles from './Button.module.scss';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outlined';
  disabled?: boolean;
  fullWidth?: boolean;
  type?: 'button' | 'submit';
  endIcon?: React.ReactNode;
  loading?: boolean;
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  fullWidth = false,
  type = 'button',
  endIcon,
  loading = false,
}: ButtonProps) {
  const muiVariant = variant === 'outlined' ? 'outlined' : 'contained';
  const color = variant === 'secondary' ? 'secondary' : 'primary';

  return (
    <MuiButton
      className={`${styles.button} ${styles[`button--${variant}`]}`}
      variant={muiVariant}
      color={color}
      onClick={onClick}
      disabled={disabled || loading}
      fullWidth={fullWidth}
      type={type}
      endIcon={loading ? undefined : endIcon}
      disableElevation
    >
      {loading ? <CircularProgress size={20} color="inherit" /> : children}
    </MuiButton>
  );
}
