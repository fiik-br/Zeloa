import { CareStepRow } from '@/components/features/routines/CareStepRow';
import { type AppIconKey } from '@/components/icons';
import { strings } from '@/i18n/pt-BR';
import { useTheme, type ThemeColors } from '@/theme';
import type { TodayItem as TodayItemData } from '@/utils/routine';

function formatWait(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest > 0
    ? strings.tarefas.waitMinutesSeconds
        .replace('{minutes}', String(minutes))
        .replace('{seconds}', String(rest))
    : strings.tarefas.waitMinutes.replace('{minutes}', String(minutes));
}

function timeLabel(item: TodayItemData): string {
  const t = strings.tarefas;
  switch (item.timeOfDay) {
    case 'morning':
      return t.todMorning;
    case 'afternoon':
      return t.todAfternoon;
    case 'night':
      return t.todNight;
    default:
      return t.todAny;
  }
}

function kindLabel(item: TodayItemData): string {
  if (item.kind === 'routine_step') return strings.rotinas.title;
  if (item.kind === 'habit') return strings.habitos.title;
  return strings.tarefas.title;
}

export interface TodayAppearance {
  icon: AppIconKey;
  soft: string;
  deep: string;
}

/** Chip do item de hoje por origem, sempre com cores do tema (claro e escuro). */
export function kindAppearance(kind: TodayItemData['kind'], colors: ThemeColors): TodayAppearance {
  if (kind === 'routine_step') {
    return { icon: 'sparkles', soft: colors.primarySoft, deep: colors.primary };
  }
  if (kind === 'habit') {
    return { icon: 'heart', soft: colors.successSoft, deep: colors.successText };
  }
  return { icon: 'check-square', soft: colors.surfaceMuted, deep: colors.textMuted };
}

export interface TodayItemProps {
  item: TodayItemData;
  onToggle: (item: TodayItemData) => void;
}

export function TodayItem({ item, onToggle }: TodayItemProps) {
  const { colors } = useTheme();
  const appearance = kindAppearance(item.kind, colors);
  const metaParts = [timeLabel(item)];
  if (item.waitSeconds) metaParts.push(formatWait(item.waitSeconds));
  metaParts.push(kindLabel(item));

  return (
    <CareStepRow
      icon={appearance.icon}
      soft={appearance.soft}
      deep={appearance.deep}
      title={item.title}
      meta={metaParts.join(' · ')}
      instruction={item.instruction}
      done={item.done}
      testID={`care-check-${item.sourceId}`}
      onToggle={() => onToggle(item)}
    />
  );
}
