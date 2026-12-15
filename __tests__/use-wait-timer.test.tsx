import { act, renderHook } from '@testing-library/react-native';

import { useWaitTimer } from '@/hooks/use-wait-timer';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

it('counts down and finishes', async () => {
  const { result } = await renderHook(() => useWaitTimer(3));
  expect(result.current.remaining).toBe(3);
  expect(result.current.running).toBe(false);

  await act(async () => {
    result.current.start();
  });
  expect(result.current.running).toBe(true);

  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(result.current.remaining).toBe(2);

  await act(async () => {
    jest.advanceTimersByTime(2000);
  });
  expect(result.current.remaining).toBe(0);
  expect(result.current.finished).toBe(true);
  expect(result.current.running).toBe(false);
});

it('cancels back to the start', async () => {
  const { result } = await renderHook(() => useWaitTimer(10));
  await act(async () => {
    result.current.start();
  });
  await act(async () => {
    jest.advanceTimersByTime(3000);
  });
  expect(result.current.remaining).toBe(7);

  await act(async () => {
    result.current.cancel();
  });
  expect(result.current.remaining).toBe(10);
  expect(result.current.running).toBe(false);
  expect(result.current.finished).toBe(false);
});

it('finishes immediately for zero duration', async () => {
  const { result } = await renderHook(() => useWaitTimer(0));
  await act(async () => {
    result.current.start();
  });
  expect(result.current.remaining).toBe(0);
  expect(result.current.finished).toBe(true);
});
