import { colors, fontFamily, gradients, resolveColorScheme } from '@/theme/tokens';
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

it('uses the violet identity in the light theme', () => {
  expect(colors.light.background).toBe('#FBF8FE');
  expect(colors.light.surface).toBe('#FFFFFF');
  expect(colors.light.primary).toBe('#3E2352');
  expect(colors.light.primarySoft).toBe('#EFE6F8');
  expect(colors.light.text).toBe('#241A2E');
});

it('uses the violet identity in the dark theme', () => {
  expect(colors.dark.background).toBe('#17101F');
  expect(colors.dark.surface).toBe('#221A29');
  expect(colors.dark.primary).toBe('#C9A7E8');
  expect(colors.dark.primarySoft).toBe('#3B2A4E');
  expect(colors.dark.text).toBe('#EFE7F5');
});

it('exposes the display font and the hero gradient', () => {
  expect(fontFamily.display).toBe('Fraunces_600SemiBold');
  expect(fontFamily.displayBold).toBe('Fraunces_700Bold');
  expect(gradients.hero).toEqual(['#55316B', '#3E2352', '#241130']);
});

it('keeps every color key available in both schemes', () => {
  expect(Object.keys(colors.light).sort()).toEqual(Object.keys(colors.dark).sort());
});
