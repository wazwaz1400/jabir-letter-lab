import { useState, useEffect, useCallback } from 'react';
import type { ResearchQuestion } from '@/types/api';
import { PRESET_RESEARCH_QUESTIONS } from '@/lib/researchQueries';

const STORAGE_KEY = 'jabir-research-questions';

function generateId(): string {
  return `rq-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function loadQuestionsFromStorage(): ResearchQuestion[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return PRESET_RESEARCH_QUESTIONS.map(preset => ({
        ...preset,
        id: generateId(),
        createdAt: new Date().toISOString()
      }));
    }
    
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to load research questions from localStorage:', error);
    return [];
  }
}

function saveQuestionsToStorage(questions: ResearchQuestion[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
  } catch (error) {
    console.warn('Failed to save research questions to localStorage:', error);
  }
}

export function useResearchQuestions() {
  const [questions, setQuestions] = useState<ResearchQuestion[]>(() => loadQuestionsFromStorage());

  useEffect(() => {
    saveQuestionsToStorage(questions);
  }, [questions]);

  const addQuestion = useCallback((question: Omit<ResearchQuestion, 'id' | 'createdAt'>) => {
    const newQuestion: ResearchQuestion = {
      ...question,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    setQuestions(prev => [newQuestion, ...prev]);
    return newQuestion;
  }, []);

  const updateQuestion = useCallback((id: string, updates: Partial<ResearchQuestion>) => {
    setQuestions(prev =>
      prev.map(q => (q.id === id ? { ...q, ...updates } : q))
    );
  }, []);

  const deleteQuestion = useCallback((id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
  }, []);

  const markQuestionRun = useCallback((id: string, resultCount: number) => {
    setQuestions(prev =>
      prev.map(q =>
        q.id === id
          ? { ...q, lastRun: new Date().toISOString(), resultCount }
          : q
      )
    );
  }, []);

  const resetToPresets = useCallback(() => {
    const presetQuestions = PRESET_RESEARCH_QUESTIONS.map(preset => ({
      ...preset,
      id: generateId(),
      createdAt: new Date().toISOString()
    }));
    setQuestions(presetQuestions);
  }, []);

  return {
    questions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    markQuestionRun,
    resetToPresets
  };
}
