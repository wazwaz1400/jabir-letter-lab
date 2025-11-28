import { useState, useEffect, useCallback } from 'react';
import type { UserAction } from '@/types/api';

const ACTIONS_STORAGE_KEY = 'jabir-user-actions';
const MAX_ACTIONS = 50;

export function useUserActions() {
  const [actions, setActions] = useState<UserAction[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(ACTIONS_STORAGE_KEY);
    if (stored) {
      try {
        setActions(JSON.parse(stored));
      } catch {
        setActions([]);
      }
    }
  }, []);

  const addAction = useCallback((
    type: UserAction['type'],
    description: string,
    metadata?: any
  ) => {
    const action: UserAction = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      type,
      description,
      metadata
    };

    setActions(prev => {
      const updated = [action, ...prev].slice(0, MAX_ACTIONS);
      localStorage.setItem(ACTIONS_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearActions = useCallback(() => {
    setActions([]);
    localStorage.removeItem(ACTIONS_STORAGE_KEY);
  }, []);

  const getRecentActions = useCallback((count: number = 10) => {
    return actions.slice(0, count);
  }, [actions]);

  return {
    actions,
    recentActions: getRecentActions(10),
    addAction,
    clearActions,
    getRecentActions
  };
}
