import { useState, useEffect, useCallback } from 'react';
import type { AnalysisRecord, LetterBalanceResponse } from '@/types/api';
import { summarizePosition } from '@/lib/explanationEngine';

const STORAGE_KEY = 'jabir-analysis-history';
const MAX_HISTORY_SIZE = 50;

interface AddRecordInput {
  name: string;
  systemId: string;
  result: LetterBalanceResponse;
  source: 'live' | 'demo';
}

interface UseAnalysisHistoryResult {
  records: AnalysisRecord[];
  addRecord: (input: AddRecordInput) => void;
  updateNotes: (id: string, notes: string) => void;
  updateTags: (id: string, tags: string[]) => void;
  clearHistory: () => void;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function loadHistoryFromStorage(): AnalysisRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to load history from localStorage:', error);
    return [];
  }
}

function saveHistoryToStorage(records: AnalysisRecord[]): void {
  try {
    const trimmed = records.slice(0, MAX_HISTORY_SIZE);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch (error) {
    console.warn('Failed to save history to localStorage:', error);
  }
}

export function useAnalysisHistory(): UseAnalysisHistoryResult {
  const [records, setRecords] = useState<AnalysisRecord[]>(() => loadHistoryFromStorage());

  useEffect(() => {
    saveHistoryToStorage(records);
  }, [records]);

  const addRecord = useCallback((input: AddRecordInput) => {
    const summary = summarizePosition(input.result);
    
    const newRecord: AnalysisRecord = {
      id: generateId(),
      timestamp: new Date().toISOString(),
      name: input.name,
      systemId: input.systemId,
      result: input.result,
      source: input.source,
      summary,
    };

    setRecords(prev => [newRecord, ...prev]);
  }, []);

  const updateNotes = useCallback((id: string, notes: string) => {
    setRecords(prev =>
      prev.map(record =>
        record.id === id ? { ...record, notes } : record
      )
    );
  }, []);

  const updateTags = useCallback((id: string, tags: string[]) => {
    setRecords(prev =>
      prev.map(record =>
        record.id === id ? { ...record, tags } : record
      )
    );
  }, []);

  const clearHistory = useCallback(() => {
    setRecords([]);
  }, []);

  return {
    records,
    addRecord,
    updateNotes,
    updateTags,
    clearHistory,
  };
}
