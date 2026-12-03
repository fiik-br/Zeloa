export const themeModes = ['system', 'light', 'dark'] as const;

export type ThemeMode = (typeof themeModes)[number];
export type ColorScheme = 'light' | 'dark';

export const colors = {
  light: {
    background: '#FBF8FE',
    surface: '#FFFFFF',
    surfaceMuted: '#F4EFF8',
    text: '#241A2E',
    textMuted: '#6F6580',
    primary: '#3E2352',
    onPrimary: '#FFFFFF',
    primarySoft: '#EFE6F8',
    secondary: '#8F63C9',
    onSecondary: '#FFFFFF',
    success: '#2F6B4F',
    successText: '#2F6B4F',
    onSuccess: '#FFFFFF',
    successSoft: '#DFF3E4',
    warning: '#A97A12',
    warningText: '#8A6A0A',
    onWarning: '#2B2103',
    error: '#B4453F',
    errorText: '#A64336',
    onError: '#FFFFFF',
    border: '#E9E2EF',
    borderStrong: '#C9BFD4',
    progressTrack: '#E4DAEE',
    focus: '#3E2352',
    overlay: 'rgba(36, 26, 46, 0.45)',
    shadow: '#2E1A3E',
    disabled: '#DDD4E6',
    onDisabled: '#6F6580',
  },
  dark: {
    background: '#17101F',
    surface: '#221A29',
    surfaceMuted: '#2C2233',
    text: '#EFE7F5',
    textMuted: '#B7A9C4',
    primary: '#C9A7E8',
    onPrimary: '#241A2E',
    primarySoft: '#3B2A4E',
    secondary: '#8F63C9',
    onSecondary: '#1B1224',
    success: '#8FD6AC',
    successText: '#9BDDB4',
    onSuccess: '#10301F',
    successSoft: '#1E3A2B',
    warning: '#D9B36A',
    warningText: '#EBCD9A',
    onWarning: '#241A05',
    error: '#E5988F',
    errorText: '#F2B3AB',
    onError: '#2B0E0C',
    border: '#3A2E45',
    borderStrong: '#5B4C6E',
    progressTrack: '#3A2E45',
    focus: '#C9A7E8',
    overlay: 'rgba(0, 0, 0, 0.6)',
    shadow: '#000000',
    disabled: '#372C42',
    onDisabled: '#8E809C',
  },
} as const satisfies Record<ColorScheme, Record<string, string>>;

export const gradients = {
  hero: ['#55316B', '#3E2352', '#241130'] as const,
} as const;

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
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
} as const;

export const fontSizes = {
  caption: 13,
  body: 16,
  bodyLarge: 18,
  title: 22,
  display: 28,
  displayLarge: 34,
  eyebrow: 11,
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
