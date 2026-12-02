import type { RoutineKind, RoutinePeriod } from '@/db/schema';

export interface RoutineStepTemplate {
  title: string;
  instruction: string;
  productId: null;
  waitSeconds: number;
  position: number;
}

export interface RoutineTemplate {
  id: string;
  name: string;
  kind: RoutineKind;
  period: RoutinePeriod;
  daysOfWeek: number[];
  reminderTime: string | null;
  active: boolean;
  steps: RoutineStepTemplate[];
}

function steps(items: [string, string, number?][]): RoutineStepTemplate[] {
  return items.map(([title, instruction, waitSeconds = 0], position) => ({
    title,
    instruction,
    productId: null,
    waitSeconds,
    position,
  }));
}

export const routineTemplates: readonly RoutineTemplate[] = [
  {
    id: 'template-oily-acne-skin',
    name: 'Pele oleosa e acneica',
    kind: 'skin',
    period: 'night',
    daysOfWeek: [],
    reminderTime: null,
    active: false,
    steps: steps([
      ['Limpar', 'Remova protetor, maquiagem e suor com movimentos suaves.'],
      ['Hidratar', 'Use uma camada fina adequada à sua pele.', 60],
      [
        'Revisar',
        'Não esprema espinhas. Se houver dor ou inflamação forte, procure um profissional.',
      ],
    ]),
  },
  {
    id: 'template-dry-skin',
    name: 'Pele seca',
    kind: 'skin',
    period: 'night',
    daysOfWeek: [],
    reminderTime: null,
    active: false,
    steps: steps([
      ['Limpar', 'Use uma limpeza suave, sem retirar toda a hidratação.'],
      ['Hidratar', 'Aplique hidratante ainda com a pele levemente úmida.', 60],
      ['Proteger', 'Na manhã, proteja a pele do sol.'],
    ]),
  },
  {
    id: 'template-wavy-curly-hair',
    name: 'Cabelos ondulados e cacheados',
    kind: 'hair',
    period: 'weekly',
    daysOfWeek: [0],
    reminderTime: null,
    active: false,
    steps: steps([
      ['Lavagem', 'Lave couro cabeludo e comprimento com o cuidado que seu cabelo precisa.'],
      ['Hidratação', 'Aplique hidratação nos comprimentos, conforme o tipo de cabelo.', 300],
      ['Nutrição', 'Se o cabelo pedir, use nutrição sem excesso.', 300],
      [
        'Reconstrução',
        'Use reconstrução quando necessário; não prometa recuperação instantânea.',
        300,
      ],
    ]),
  },
];
