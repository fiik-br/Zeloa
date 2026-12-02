import { strings } from '@/i18n/pt-BR';

it('has pt-BR keys for Fase 4.1', () => {
  expect(strings.hoje.title).toBe('Hoje');
  expect(strings.rotinas.title).toBe('Rotinas');
  expect(strings.tarefas.title).toBe('Tarefas');
  expect(strings.habitos.title).toBe('Hábitos');
  expect(strings.rotinas.days).toHaveLength(7);
  expect(strings.rotinas.periodMorning).toBe('Manhã');
  expect(strings.validation.required).toBe('Campo obrigatório');
});
