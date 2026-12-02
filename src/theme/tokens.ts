export const themeModes = ['system', 'light', 'dark'] as const;

export type ThemeMode = (typeof themeModes)[number];
export type ColorScheme = 'light' | 'dark';

export const colors = {
  light: {
    background: '#FFF8F4',
    surface: '#FFFFFF',
    surfaceMuted: '#F8EFEA',
    text: '#2B2523',
    textMuted: '#7A6E69',
    primary: '#F4A99B',
    onPrimary: '#2B2523',
    secondary: '#A8C3A0',
    onSecondary: '#2B2523',
    success: '#7FB38A',
    successText: '#477A56',
    onSuccess: '#1B1716',
    warning: '#E8B567',
    warningText: '#8A5A12',
    onWarning: '#2B2523',
    error: '#D9776B',
    errorText: '#A64336',
    onError: '#1B1716',
    border: '#E5D8D0',
    borderStrong: '#8F7F76',
    progressTrack: '#2B2523',
    focus: '#2B2523',
    overlay: 'rgba(43, 37, 35, 0.45)',
    shadow: '#2B2523',
    disabled: '#D8CEC8',
    onDisabled: '#6E625D',
  },
  dark: {
    background: '#1B1716',
    surface: '#262120',
    surfaceMuted: '#322B29',
    text: '#F5EDE9',
    textMuted: '#C7BBB5',
    primary: '#F4A99B',
    onPrimary: '#1B1716',
    secondary: '#A8C3A0',
    onSecondary: '#1B1716',
    success: '#7FB38A',
    successText: '#9BD1A5',
    onSuccess: '#1B1716',
    warning: '#E8B567',
    warningText: '#F2CA82',
    onWarning: '#1B1716',
    error: '#D9776B',
    errorText: '#F0A08F',
    onError: '#1B1716',
    border: '#5F544F',
    borderStrong: '#8B7B73',
    progressTrack: '#1B1716',
    focus: '#F5EDE9',
    overlay: 'rgba(0, 0, 0, 0.65)',
    shadow: '#000000',
    disabled: '#493F3B',
    onDisabled: '#B9ACA5',
  },
} as const satisfies Record<ColorScheme, Record<string, string>>;

export type ThemeColors = (typeof colors)[ColorScheme];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
} as const;

export const touchTarget = 44;

export const fontFamily = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
} as const;

export const fontSizes = {
  caption: 13,
  body: 16,
  bodyLarge: 18,
  title: 22,
  display: 28,
} as const;

export function resolveColorScheme(mode: ThemeMode, systemScheme: ColorScheme | null): ColorScheme {
  if (mode === 'system') {
    return systemScheme === 'dark' ? 'dark' : 'light';
  }
  return mode;
}

export function getThemeColors(scheme: ColorScheme): ThemeColors {
  return colors[scheme];
}
