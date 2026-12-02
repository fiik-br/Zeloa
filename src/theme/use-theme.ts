import { useColorScheme } from 'react-native';

import { useUiStore } from '@/store/ui-store';
import { getThemeColors, resolveColorScheme } from '@/theme/tokens';

export function useTheme() {
  const systemScheme = useColorScheme();
  const themeMode = useUiStore((state) => state.themeMode);
  const scheme = resolveColorScheme(themeMode, systemScheme);
  return { scheme, themeMode, colors: getThemeColors(scheme) };
}
