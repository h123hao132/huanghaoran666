import { useEffect, useState } from 'react';
import { getLessonProgress, loadProgress, type GlobalProgress, type LessonProgress } from './storage';

export function useProgress(): [GlobalProgress, () => void] {
  const [state, setState] = useState<GlobalProgress>(() => loadProgress());
  const refresh = () => setState(loadProgress());
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);
  return [state, refresh];
}

export function useLessonProgress(lessonId: string): [LessonProgress, () => void] {
  const [progress, setP] = useState<LessonProgress>(() => getLessonProgress(lessonId));
  const refresh = () => setP(getLessonProgress(lessonId));
  return [progress, refresh];
}
