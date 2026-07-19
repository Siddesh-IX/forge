'use client';

import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Dark MUI theme matching _variables.scss so all MUI inputs (TextField, Select,
// Radio, Switch, Stepper) render readable on the dark background.
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#1976d2', light: '#4791db', dark: '#115293' },
    secondary: { main: '#dc004e' },
    background: { default: '#0a0a0a', paper: '#1a1a1a' },
    text: { primary: '#ffffff', secondary: '#aaaaaa' },
    divider: '#333333',
    error: { main: '#f44336' },
    warning: { main: '#ff9800' },
    success: { main: '#4caf50' },
  },
  typography: { fontFamily: "'Inter', sans-serif" },
  shape: { borderRadius: 8 },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
