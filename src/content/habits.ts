import type { RecurrenceType, TaskCategory, TimeOfDay } from '@/db/schema';

export interface HabitSeed {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  recurrenceType: RecurrenceType;
  recurrenceConfig: Record<string, unknown>;
  timeOfDay: TimeOfDay;
  reminderTime: string | null;
}

export const habits: readonly HabitSeed[] = [
  {
    id: 'habit-dont-squeeze',
    title: 'Não espremer espinhas',
    description: 'Deixe a pele recuperar sem pressão.',
    category: 'habit',
    recurrenceType: 'daily',
    recurrenceConfig: {},
    timeOfDay: 'any',
    reminderTime: null,
  },
  {
    id: 'habit-wash-after-sweat',
    title: 'Lavar o rosto após suor',
    description: 'Lave com cuidado quando terminar de treinar ou suar.',
    category: 'skin',
    recurrenceType: 'daily',
    recurrenceConfig: {},
    timeOfDay: 'any',
    reminderTime: null,
  },
  {
    id: 'habit-change-pillowcase-weekly',
    title: 'Trocar fronha toda semana',
    description: 'Coloque uma fronha limpa uma vez por semana.',
    category: 'habit',
    recurrenceType: 'every_n_days',
    recurrenceConfig: { everyNDays: 7 },
    timeOfDay: 'any',
    reminderTime: null,
  },
  {
    id: 'habit-clean-phone',
    title: 'Limpar o celular',
    description: 'Limpe a parte que encosta no rosto.',
    category: 'habit',
    recurrenceType: 'daily',
    recurrenceConfig: {},
    timeOfDay: 'any',
    reminderTime: null,
  },
  {
    id: 'habit-dont-touch-face',
    title: 'Não tocar o rosto',
    description: 'Mãos podem levar sujeira sem você perceber.',
    category: 'habit',
    recurrenceType: 'daily',
    recurrenceConfig: {},
    timeOfDay: 'any',
    reminderTime: null,
  },
  {
    id: 'habit-sunscreen',
    title: 'Protetor solar',
    description: 'Use protetor solar na manhã, conforme orientação do produto.',
    category: 'skin',
    recurrenceType: 'daily',
    recurrenceConfig: {},
    timeOfDay: 'morning',
    reminderTime: null,
  },
  {
    id: 'habit-sleep-well',
    title: 'Dormir bem',
    description: 'Reserve um momento tranquilo antes de dormir.',
    category: 'habit',
    recurrenceType: 'daily',
    recurrenceConfig: {},
    timeOfDay: 'night',
    reminderTime: null,
  },
  {
    id: 'habit-drink-water',
    title: 'Beber água',
    description: 'Beba água ao longo do dia, no ritmo que funciona para você.',
    category: 'habit',
    recurrenceType: 'daily',
    recurrenceConfig: {},
    timeOfDay: 'any',
    reminderTime: null,
  },
  {
    id: 'habit-change-face-towel',
    title: 'Trocar toalha de rosto',
    description: 'Use uma toalha limpa para não repetir sujeira.',
    category: 'habit',
    recurrenceType: 'every_n_days',
    recurrenceConfig: { everyNDays: 3 },
    timeOfDay: 'any',
    reminderTime: null,
  },
];
