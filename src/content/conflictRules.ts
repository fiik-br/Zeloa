export interface ConflictRule {
  id: string;
  title: string;
  activeKeys: readonly string[];
  aliases: Readonly<Record<string, readonly string[]>>;
  minimumMatches: number;
  message: string;
  suggestion: string;
}

export const conflictRules: readonly ConflictRule[] = [
  {
    id: 'retinoid-exfoliant-acids-vitamin-c',
    title: 'Ativos fortes no mesmo horário',
    activeKeys: ['retinoid', 'aha', 'bha', 'vitamin_c'],
    aliases: {
      retinoid: [
        'retinoide',
        'retinol',
        'retinal',
        'retinoic acid',
        'tretinoína',
        'tretinoin',
        'adapaleno',
        'adapalene',
      ],
      aha: [
        'aha',
        'ácido glicólico',
        'glycolic acid',
        'ácido lático',
        'lactic acid',
        'ácido mandélico',
        'mandelic acid',
      ],
      bha: ['bha', 'ácido salicílico', 'salicylic acid', 'salicilato', 'salicylate'],
      vitamin_c: [
        'vitamina c',
        'vitamin c',
        'ácido ascórbico',
        'ascorbic acid',
        'ascorbic',
        'ascórbico',
      ],
    },
    minimumMatches: 2,
    message:
      'Alguns ativos juntos podem sensibilizar a pele, em especial retinoides com ácidos ou vitamina C.',
    suggestion:
      'Separe em horários diferentes, use em noites alternadas ou reduza a frequência conforme orientação.',
  },
  {
    id: 'exfoliant-retinoid',
    title: 'Esfoliante com retinoide',
    activeKeys: ['exfoliant', 'retinoid'],
    aliases: {
      exfoliant: ['esfoliante', 'exfoliant', 'esfoliação', 'exfoliation', 'gommage'],
      retinoid: [
        'retinoide',
        'retinol',
        'retinal',
        'retinoic acid',
        'tretinoína',
        'tretinoin',
        'adapaleno',
        'adapalene',
      ],
    },
    minimumMatches: 2,
    message: 'Esfoliante e retinoide no mesmo horário podem deixar a pele mais sensível.',
    suggestion: 'Prefira horários ou noites separadas e veja como a pele responde.',
  },
];
