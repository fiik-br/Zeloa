import {
  getAccentStyle,
  getIconLabel,
  ROUTINE_ACCENTS,
  ROUTINE_ICON_OPTIONS,
} from '@/content/routine-style';
import { routineAccents, routineIcons } from '@/db/schema';

it('covers every database accent with a visual style', () => {
  routineAccents.forEach((accent) => {
    const style = ROUTINE_ACCENTS[accent];
    expect(style).toBeDefined();
    expect(style.gradient).toHaveLength(2);
    expect(style.soft).toMatch(/^#[0-9A-F]{6}$/i);
    expect(style.deep).toMatch(/^#[0-9A-F]{6}$/i);
  });
});

it('covers every database icon with a pt-BR label', () => {
  routineIcons.forEach((icon) => {
    expect(ROUTINE_ICON_OPTIONS.some((option) => option.key === icon)).toBe(true);
    expect(getIconLabel(icon)).not.toBe('');
  });
});

it('keeps labels free of emoji characters', () => {
  const emojiPattern = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  Object.values(ROUTINE_ACCENTS).forEach((accent) => {
    expect(emojiPattern.test(accent.label)).toBe(false);
  });
  ROUTINE_ICON_OPTIONS.forEach((option) => {
    expect(emojiPattern.test(option.label)).toBe(false);
  });
});

it('falls back to lavender for an unknown accent', () => {
  const fallback = getAccentStyle('neon' as never);
  expect(fallback.label).toBe('Lavanda');
});

it('falls back to a readable label for an unknown icon', () => {
  expect(getIconLabel('rocket' as never)).toBe('Brilho');
});
