export interface Tip {
  id: string;
  title: string;
  body: string;
}

export const tips: readonly Tip[] = [
  {
    id: 'tip-no-squeeze',
    title: 'Calma com as espinhas',
    body: 'Espremer pode aumentar a inflamação. Deixe a pele recuperar e procure ajuda se houver dor.',
  },
  {
    id: 'tip-clean-routine',
    title: 'Simplicidade ajuda',
    body: 'Uma rotina constante costuma valer mais do que muitos produtos diferentes.',
  },
  {
    id: 'tip-sunscreen',
    title: 'Proteção diária',
    body: 'Protetor solar é cuidado de rotina, inclusive nos dias nublados, conforme orientação do produto.',
  },
  {
    id: 'tip-pillowcase',
    title: 'Fronha limpa',
    body: 'Trocar a fronha com frequência reduz a sujeira que volta para o rosto enquanto você dorme.',
  },
  {
    id: 'tip-hydration',
    title: 'Cabelo sem excesso',
    body: 'Hidratação e nutrição funcionam melhor sem acumular produto no couro cabeludo.',
  },
  {
    id: 'tip-sleep',
    title: 'Descanso também é cuidado',
    body: 'Sono, rotina e momentos sem pressa ajudam o corpo inteiro a se recuperar.',
  },
];
