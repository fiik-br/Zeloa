import { useCallback, useEffect, useRef, useState } from 'react';

export interface WaitTimerState {
  remaining: number;
  running: boolean;
  finished: boolean;
  start: () => void;
  cancel: () => void;
  reset: () => void;
}

/** Contagem regressiva simples para a espera entre etapas (`waitSeconds`). */
export function useWaitTimer(totalSeconds: number): WaitTimerState {
  const safeTotal = Math.max(0, Math.floor(totalSeconds));
  const [remaining, setRemaining] = useState(safeTotal);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setRunning(false);
  }, []);

  const start = useCallback(() => {
    stop();
    if (safeTotal <= 0) {
      setRemaining(0);
      setFinished(true);
      return;
    }
    setFinished(false);
    setRemaining(safeTotal);
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setRemaining((previous) => {
        if (previous <= 1) {
          stop();
          setFinished(true);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);
  }, [safeTotal, stop]);

  const cancel = useCallback(() => {
    stop();
    setFinished(false);
    setRemaining(safeTotal);
  }, [safeTotal, stop]);

  const reset = useCallback(() => {
    stop();
    setFinished(false);
    setRemaining(safeTotal);
  }, [safeTotal, stop]);

  useEffect(() => stop, [stop]);

  return { remaining, running, finished, start, cancel, reset };
}
