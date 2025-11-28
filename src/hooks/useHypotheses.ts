import { useState, useEffect, useCallback } from 'react';
import type { Hypothesis } from '@/types/hypothesis';

const STORAGE_KEY = 'jabir-hypotheses';

function loadFromStorage(): Hypothesis[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.warn('Failed to load hypotheses from localStorage:', error);
    return [];
  }
}

function saveToStorage(hypotheses: Hypothesis[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(hypotheses));
  } catch (error) {
    console.warn('Failed to save hypotheses to localStorage:', error);
  }
}

export function useHypotheses() {
  const [hypotheses, setHypotheses] = useState<Hypothesis[]>(() => loadFromStorage());

  useEffect(() => {
    saveToStorage(hypotheses);
  }, [hypotheses]);

  const addHypothesis = useCallback((hypothesis: Hypothesis) => {
    setHypotheses(prev => [...prev, hypothesis]);
  }, []);

  const updateHypothesis = useCallback((id: string, updates: Partial<Hypothesis>) => {
    setHypotheses(prev =>
      prev.map(h => (h.id === id ? { ...h, ...updates } : h))
    );
  }, []);

  const deleteHypothesis = useCallback((id: string) => {
    setHypotheses(prev => prev.filter(h => h.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setHypotheses([]);
  }, []);

  return {
    hypotheses,
    addHypothesis,
    updateHypothesis,
    deleteHypothesis,
    clearAll,
  };
}
