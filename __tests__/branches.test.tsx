import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { RoutineForm } from '@/components/features/routines/RoutineForm';
import { RoutineStepEditor } from '@/components/features/routines/RoutineStepEditor';
import { TaskForm } from '@/components/features/tasks/TaskForm';
import { strings } from '@/i18n/pt-BR';
import type { RoutineStepInput } from '@/db/validation';

it('RoutineForm invalid reminderTime shows time error', async () => {
  const onSubmit = jest.fn();
  await render(<RoutineForm onSubmit={onSubmit} />);
  await fireEvent.changeText(screen.getByLabelText(strings.rotinas.name), 'Pele');
  await fireEvent.changeText(screen.getByLabelText(strings.rotinas.reminderTime), '99:99');
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.save }));
  await waitFor(() => expect(screen.getByText(strings.validation.time)).toBeOnTheScreen());
});

it('RoutineForm shows save error when onSubmit rejects', async () => {
  const onSubmit = jest.fn().mockRejectedValue(new Error('x'));
  await render(<RoutineForm onSubmit={onSubmit} />);
  await fireEvent.changeText(screen.getByLabelText(strings.rotinas.name), 'Pele');
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.save }));
  await waitFor(() => expect(screen.getByText(strings.rotinas.error)).toBeOnTheScreen());
});

it('RoutineForm toggles daysOfWeek and active', async () => {
  const onSubmit = jest.fn();
  await render(<RoutineForm onSubmit={onSubmit} />);
  await fireEvent.changeText(screen.getByLabelText(strings.rotinas.name), 'Pele');
  await fireEvent.press(screen.getByRole('button', { name: 'Seg' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: strings.rotinas.active }));
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.save }));
  await waitFor(() => expect(onSubmit).toHaveBeenCalled());
  expect(onSubmit.mock.calls[0][0]).toMatchObject({ daysOfWeek: [1], active: false });
});

it('RoutineStepEditor edits instruction and waitSeconds', async () => {
  const onChange = jest.fn();
  const steps: RoutineStepInput[] = [
    { title: 'A', instruction: '', productId: null, waitSeconds: 0, position: 0 },
  ];
  await render(<RoutineStepEditor steps={steps} onChange={onChange} />);
  await fireEvent.changeText(screen.getByLabelText(strings.rotinas.instruction), 'texto');
  expect(onChange).toHaveBeenCalledWith([expect.objectContaining({ instruction: 'texto' })]);
  onChange.mockClear();
  await fireEvent.changeText(screen.getByLabelText(strings.rotinas.waitSeconds), '30');
  expect(onChange).toHaveBeenCalledWith([expect.objectContaining({ waitSeconds: 30 })]);
});

it('TaskForm habit mode hides category and sets habit', async () => {
  const onSubmit = jest.fn();
  await render(<TaskForm mode="habit" onSubmit={onSubmit} />);
  expect(screen.queryByText(strings.tarefas.category)).not.toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText(strings.tarefas.titleField), 'Água');
  await fireEvent.press(screen.getByRole('button', { name: strings.tarefas.save }));
  await waitFor(() => expect(onSubmit).toHaveBeenCalled());
  expect(onSubmit.mock.calls[0][0]).toMatchObject({ category: 'habit' });
});

it('TaskForm shows save error', async () => {
  const onSubmit = jest.fn().mockRejectedValue(new Error('x'));
  await render(<TaskForm onSubmit={onSubmit} />);
  await fireEvent.changeText(screen.getByLabelText(strings.tarefas.titleField), 'X');
  await fireEvent.press(screen.getByRole('button', { name: strings.tarefas.save }));
  await waitFor(() => expect(screen.getByText(strings.tarefas.error)).toBeOnTheScreen());
});
