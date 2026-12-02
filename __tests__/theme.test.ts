import { resolveColorScheme } from '@/theme/tokens';
import { useUiStore } from '@/store/ui-store';

it('uses the system scheme in system mode', () => {
  expect(resolveColorScheme('system', 'dark')).toBe('dark');
  expect(resolveColorScheme('system', 'light')).toBe('light');
  expect(resolveColorScheme('system', null)).toBe('light');
});

it('lets an explicit theme override the system scheme', () => {
  expect(resolveColorScheme('dark', 'light')).toBe('dark');
  expect(resolveColorScheme('light', 'dark')).toBe('light');
});

it('stores the selected theme mode', () => {
  useUiStore.getState().setThemeMode('dark');
  expect(useUiStore.getState().themeMode).toBe('dark');
  useUiStore.getState().setThemeMode('system');
});
