import type { RoutineAccent, RoutineIconKey } from '@/db/schema';

export interface RoutineAccentStyle {
  /** pt-BR label shown in the style picker. */
  label: string;
  /** Gradient stops used by routine blocks. */
  gradient: readonly [string, string];
  /** Soft tint used by chips and pickers. */
  soft: string;
  /** Deep tone used for icon strokes on the soft tint. */
  deep: string;
}

export const ROUTINE_ACCENTS: Record<RoutineAccent, RoutineAccentStyle> = {
  lavanda: {
    label: 'Lavanda',
    gradient: ['#8F63C9', '#5B3487'],
    soft: '#EFE3FA',
    deep: '#7C53C7',
  },
  rosa: {
    label: 'Rosa',
    gradient: ['#E077A8', '#A8447A'],
    soft: '#FBE0EC',
    deep: '#C25587',
  },
  pessego: {
    label: 'Pêssego',
    gradient: ['#F0A05E', '#C05F2E'],
    soft: '#FDE7D8',
    deep: '#C7683B',
  },
  salvia: {
    label: 'Sálvia',
    gradient: ['#5EAE85', '#2F6B4F'],
    soft: '#DFF3E4',
    deep: '#2F6B4F',
  },
  ceu: {
    label: 'Céu',
    gradient: ['#5EA8D8', '#2F5E8C'],
    soft: '#DFEDF8',
    deep: '#2F6E9C',
  },
  areia: {
    label: 'Areia',
    gradient: ['#C9A96E', '#7A5C2E'],
    soft: '#F1E8D5',
    deep: '#8A6A33',
  },
};

export interface RoutineIconOption {
  key: RoutineIconKey;
  label: string;
}

export const ROUTINE_ICON_OPTIONS: readonly RoutineIconOption[] = [
  { key: 'droplet', label: 'Gota' },
  { key: 'lotion', label: 'Creme' },
  { key: 'sun', label: 'Sol' },
  { key: 'moon', label: 'Lua' },
  { key: 'sparkles', label: 'Brilho' },
  { key: 'leaf', label: 'Folha' },
  { key: 'flower', label: 'Flor' },
  { key: 'scissors', label: 'Tesoura' },
  { key: 'dumbbell', label: 'Treino' },
  { key: 'heart', label: 'Coração' },
  { key: 'coffee', label: 'Café' },
  { key: 'book', label: 'Leitura' },
  { key: 'waves', label: 'Ondas' },
];

export function getAccentStyle(accent: RoutineAccent): RoutineAccentStyle {
  return ROUTINE_ACCENTS[accent] ?? ROUTINE_ACCENTS.lavanda;
}

export function getIconLabel(icon: RoutineIconKey): string {
  return ROUTINE_ICON_OPTIONS.find((option) => option.key === icon)?.label ?? 'Brilho';
}
