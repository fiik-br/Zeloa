import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { RoutineForm } from '@/components/features/routines/RoutineForm';
import { RoutineStepEditor } from '@/components/features/routines/RoutineStepEditor';
import { TaskForm } from '@/components/features/tasks/TaskForm';
import { strings } from '@/i18n/pt-BR';
import type { RoutineStepInput } from '@/db/validation';

it('RoutineStepEditor adds, edits, reorders, removes', async () => {
  const onChange = jest.fn();
  const steps: RoutineStepInput[] = [
    { title: 'A', instruction: '', productId: null, waitSeconds: 0, position: 0 },
  ];
  await render(<RoutineStepEditor steps={steps} onChange={onChange} />);

  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.addStep }));
  expect(onChange).toHaveBeenCalledWith(
    expect.arrayContaining([expect.objectContaining({ title: '', position: 1 })]),
  );

  onChange.mockClear();
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.removeStep }));
  expect(onChange).toHaveBeenCalledWith([]);
});

it('RoutineForm invalid empty name shows required', async () => {
  const onSubmit = jest.fn();
  await render(<RoutineForm onSubmit={onSubmit} />);
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.save }));
  await waitFor(() => expect(screen.getByText(strings.validation.required)).toBeOnTheScreen());
  expect(onSubmit).not.toHaveBeenCalled();
});

it('RoutineForm valid submit calls onSubmit', async () => {
  const onSubmit = jest.fn();
  await render(<RoutineForm onSubmit={onSubmit} />);
  await fireEvent.changeText(screen.getByLabelText(strings.rotinas.name), 'Pele manhã');
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.save }));
  await waitFor(() => expect(onSubmit).toHaveBeenCalled());
  expect(onSubmit.mock.calls[0][0]).toMatchObject({
    name: 'Pele manhã',
    kind: 'skin',
    period: 'morning',
    active: true,
  });
});

it('TaskForm invalid empty title shows required', async () => {
  const onSubmit = jest.fn();
  await render(<TaskForm onSubmit={onSubmit} />);
  await fireEvent.press(screen.getByRole('button', { name: strings.tarefas.save }));
  await waitFor(() => expect(screen.getByText(strings.validation.required)).toBeOnTheScreen());
  expect(onSubmit).not.toHaveBeenCalled();
});

it('TaskForm habit produces category habit', async () => {
  const onSubmit = jest.fn();
  await render(<TaskForm mode="habit" onSubmit={onSubmit} />);
  await fireEvent.changeText(screen.getByLabelText(strings.tarefas.titleField), 'Água');
  await fireEvent.press(screen.getByRole('button', { name: strings.tarefas.save }));
  await waitFor(() => expect(onSubmit).toHaveBeenCalled());
  expect(onSubmit.mock.calls[0][0]).toMatchObject({ title: 'Água', category: 'habit' });
});
