/**
 * Semantic design tokens for the mobile app.
 * Radar/Terminal aesthetic: deep blues, sharp cyans, information-dense.
 */

const radarColors = {
  text: '#FFFFFF',
  background: '#040B14',
  foreground: '#FFFFFF',
  
  card: '#0B1724',
  cardForeground: '#FFFFFF',
  
  primary: '#00F0FF',
  primaryForeground: '#040B14',
  
  secondary: '#132337',
  secondaryForeground: '#00F0FF',
  
  muted: '#132337',
  mutedForeground: '#708C9F',
  
  accent: '#132337',
  accentForeground: '#FFFFFF',
  
  destructive: '#FF3366',
  destructiveForeground: '#FFFFFF',
  
  success: '#00FFAA',
  successForeground: '#040B14',

  warning: '#FFD700',
  
  border: '#1E3246',
  input: '#1E3246',
};

const colors = {
  light: radarColors,
  dark: radarColors, // Force radar theme always
  radius: 4, // Sharp, terminal-like edges
};

export default colors;
