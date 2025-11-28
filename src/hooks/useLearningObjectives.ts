import { useState, useEffect, useMemo, useCallback } from 'react';
import type { LearningObjective, AnalysisRecord, LetterSystem } from '@/types/api';
import { DEFAULT_LEARNING_OBJECTIVES, getAllProgress } from '@/lib/learningProgress';

const STORAGE_KEY = 'jabir-learning-metadata';

interface LearningMetadata {
  comparisonCount: number;
  protocolsCompleted: number;
}

function loadMetadataFromStorage(): LearningMetadata {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { comparisonCount: 0, protocolsCompleted: 0 };
    return JSON.parse(stored);
  } catch (error) {
    console.warn('Failed to load learning metadata:', error);
    return { comparisonCount: 0, protocolsCompleted: 0 };
  }
}

function saveMetadataToStorage(metadata: LearningMetadata): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(metadata));
  } catch (error) {
    console.warn('Failed to save learning metadata:', error);
  }
}

export function useLearningObjectives(
  records: AnalysisRecord[],
  systems: LetterSystem[]
) {
  const [objectives] = useState<LearningObjective[]>(() =>
    DEFAULT_LEARNING_OBJECTIVES.map(obj => ({
      ...obj,
      completed: false
    }))
  );
  
  const [metadata, setMetadata] = useState<LearningMetadata>(() => loadMetadataFromStorage());

  useEffect(() => {
    saveMetadataToStorage(metadata);
  }, [metadata]);

  const progressMap = useMemo(
    () => getAllProgress(objectives, records, systems, metadata),
    [objectives, records, systems, metadata]
  );

  const incrementComparisons = useCallback(() => {
    setMetadata(prev => ({ ...prev, comparisonCount: prev.comparisonCount + 1 }));
  }, []);

  const incrementProtocolsCompleted = useCallback(() => {
    setMetadata(prev => ({ ...prev, protocolsCompleted: prev.protocolsCompleted + 1 }));
  }, []);

  return {
    objectives,
    progressMap,
    metadata,
    incrementComparisons,
    incrementProtocolsCompleted
  };
}
