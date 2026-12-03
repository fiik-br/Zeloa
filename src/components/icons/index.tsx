import type { ComponentType } from 'react';

import { routineIcons, type RoutineIconKey } from '@/db/schema';

import {
  ArrowLeftIcon,
  BellIcon,
  CalendarIcon,
  ChartIcon,
  CheckIcon,
  CheckSquareIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CoffeeIcon,
  DropletIcon,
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
  BookIcon,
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

export interface RoutineIconProps extends IconProps {
  name: RoutineIconKey;
}

/** Renders one of the routine block icons by key. */
export function RoutineIcon({ name, ...props }: RoutineIconProps) {
  const Glyph = ROUTINE_ICON_COMPONENTS[name] ?? SparklesIcon;
  return <Glyph {...props} />;
}
