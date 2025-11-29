import { useState, useEffect } from 'react';
import type { LessonProgress } from '@/lib/lessonEngine';

const STORAGE_KEY = 'jabir_lesson_progress';

function getAllProgress(): Record<string, LessonProgress> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return {};
    return JSON.parse(stored);
  } catch {
    return {};
  }
}

function saveAllProgress(progressMap: Record<string, LessonProgress>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progressMap));
}

export function useLessonProgress(lessonId: string): {
  progress: LessonProgress;
  markStepCompleted: (stepId: string) => void;
  resetProgress: () => void;
} {
  const [progress, setProgress] = useState<LessonProgress>(() => {
    const allProgress = getAllProgress();
    return allProgress[lessonId] || { lessonId, completedStepIds: [] };
  });

  useEffect(() => {
    const allProgress = getAllProgress();
    allProgress[lessonId] = progress;
    saveAllProgress(allProgress);
  }, [lessonId, progress]);

  const markStepCompleted = (stepId: string) => {
    setProgress((current) => {
      if (current.completedStepIds.includes(stepId)) {
        return current;
      }
      return {
        ...current,
        completedStepIds: [...current.completedStepIds, stepId],
      };
    });
  };

  const resetProgress = () => {
    setProgress({ lessonId, completedStepIds: [] });
  };

  return { progress, markStepCompleted, resetProgress };
}

export function getAllLessonProgress(): Record<string, LessonProgress> {
  return getAllProgress();
}

export function clearAllLessonProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
}
