import type { ComponentType } from 'react';

import { routineIcons, type RoutineIconKey } from '@/db/schema';

import {
  ArrowLeftIcon,
  BellIcon,
  BookIcon,
  CalendarIcon,
  ChartIcon,
  CheckIcon,
  CheckSquareIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CoffeeIcon,
  DropletIcon,
  FlameIcon,
  DumbbellIcon,
  FlowerIcon,
  HeartIcon,
  LeafIcon,
  LotionIcon,
  MoonIcon,
  PackageIcon,
  PencilIcon,
  PlusIcon,
  ScissorsIcon,
  SparklesIcon,
  SunIcon,
  UserIcon,
  WavesIcon,
  type IconProps,
} from './glyphs';

export * from './glyphs';

const ROUTINE_ICON_COMPONENTS: Record<RoutineIconKey, ComponentType<IconProps>> = {
  droplet: DropletIcon,
  lotion: LotionIcon,
  sun: SunIcon,
  moon: MoonIcon,
  sparkles: SparklesIcon,
  leaf: LeafIcon,
  flower: FlowerIcon,
  scissors: ScissorsIcon,
  dumbbell: DumbbellIcon,
  heart: HeartIcon,
  coffee: CoffeeIcon,
  book: BookIcon,
  waves: WavesIcon,
};

export const ROUTINE_ICON_KEYS = routineIcons;

/** Todos os ícones desenhados do app. */
export type AppIconKey =
  | RoutineIconKey
  | 'arrow-left'
  | 'bell'
  | 'calendar'
  | 'chart'
  | 'check'
  | 'check-square'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'close'
  | 'flame'
  | 'package'
  | 'pencil'
  | 'plus'
  | 'user';

const APP_ICON_COMPONENTS: Record<AppIconKey, ComponentType<IconProps>> = {
  ...ROUTINE_ICON_COMPONENTS,
  'arrow-left': ArrowLeftIcon,
  bell: BellIcon,
  calendar: CalendarIcon,
  chart: ChartIcon,
  check: CheckIcon,
  'check-square': CheckSquareIcon,
  'chevron-down': ChevronDownIcon,
  'chevron-left': ChevronLeftIcon,
  'chevron-right': ChevronRightIcon,
  close: CloseIcon,
  flame: FlameIcon,
  package: PackageIcon,
  pencil: PencilIcon,
  plus: PlusIcon,
  user: UserIcon,
};

/** Todas as chaves de ícone do app, na ordem do set. */
export const APP_ICON_KEYS = Object.keys(APP_ICON_COMPONENTS) as AppIconKey[];

export interface RoutineIconProps extends IconProps {
  name: RoutineIconKey;
}

/** Renders one of the routine block icons by key. */
export function RoutineIcon({ name, ...props }: RoutineIconProps) {
  const Glyph = ROUTINE_ICON_COMPONENTS[name] ?? SparklesIcon;
  return <Glyph {...props} />;
}

export interface AppIconProps extends IconProps {
  name: AppIconKey;
}

/** Renders any icon of the app by key. */
export function AppIcon({ name, ...props }: AppIconProps) {
  const Glyph = APP_ICON_COMPONENTS[name] ?? SparklesIcon;
  return <Glyph {...props} />;
}
