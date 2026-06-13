import { useEffect, useState } from 'react';
import { initPyodide, runPython, subscribe, type ExecResult, type LoadProgress, isReady } from './pyodide';

export function usePyodideReady() {
  const [ready, setReady] = useState<boolean>(() => isReady());
  useEffect(() => {
    let alive = true;
    initPyodide()
      .then(() => {
        if (alive) setReady(true);
      })
      .catch(() => {
        if (alive) setReady(false);
      });
    const unsub = subscribe((p) => {
      if (alive && p.stage === 'ready') setReady(true);
    });
    return () => {
      alive = false;
      unsub();
    };
  }, []);
  return ready;
}

export function usePyodideProgress(): LoadProgress {
  const [progress, setProgress] = useState<LoadProgress>(() => ({
    stage: 'idle',
    message: '准备初始化...',
    percent: 0,
  }));
  useEffect(() => {
    const unsub = subscribe(setProgress);
    initPyodide().catch(() => {});
    return unsub;
  }, []);
  return progress;
}

export async function execCode(code: string): Promise<ExecResult> {
  return runPython(code);
}
