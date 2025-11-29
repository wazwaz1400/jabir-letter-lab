import { useKV } from '@github/spark/hooks';
import { useCallback } from 'react';
import type { ExpertAnnotation } from '@/lib/annotationEngine';
import {
  createAnnotation,
  detectConflicts,
  calculateAnnotationStats,
  exportAnnotationsAsGroundTruth,
  exportAnnotationsAsCSV,
} from '@/lib/annotationEngine';
import type { LetterBalanceResponse } from '@/types/api';

const ANNOTATIONS_KEY = 'expert-annotations-v1';

export function useAnnotations() {
  const [annotations, setAnnotations] = useKV<ExpertAnnotation[]>(ANNOTATIONS_KEY, []);

  const addAnnotation = useCallback(
    (
      analysisId: string,
      substanceName: string,
      systemId: string,
      result: LetterBalanceResponse,
      corrections: {
        element?: 'Fire' | 'Water' | 'Air' | 'Earth';
        hotCold?: number;
        wetDry?: number;
      },
      metadata: {
        confidence: 'low' | 'medium' | 'high';
        notes: string;
        tags?: string[];
        literarySource?: string;
        disagreementReason?: string;
      }
    ) => {
      const newAnnotation = createAnnotation(
        analysisId,
        substanceName,
        systemId,
        result,
        corrections,
        metadata
      );

      setAnnotations((current) => [...(current || []), newAnnotation]);
      return newAnnotation;
    },
    [setAnnotations]
  );

  const updateAnnotation = useCallback(
    (annotationId: string, updates: Partial<ExpertAnnotation>) => {
      setAnnotations((current) =>
        (current || []).map((ann) =>
          ann.id === annotationId ? { ...ann, ...updates } : ann
        )
      );
    },
    [setAnnotations]
  );

  const deleteAnnotation = useCallback(
    (annotationId: string) => {
      setAnnotations((current) => (current || []).filter((ann) => ann.id !== annotationId));
    },
    [setAnnotations]
  );

  const getAnnotationsBySubstance = useCallback(
    (substanceName: string, systemId?: string) => {
      return (annotations || []).filter(
        (ann) =>
          ann.substanceName === substanceName &&
          (!systemId || ann.systemId === systemId)
      );
    },
    [annotations]
  );

  const conflicts = detectConflicts(annotations || []);
  const stats = calculateAnnotationStats(annotations || []);

  const exportAsGroundTruth = useCallback(() => {
    return exportAnnotationsAsGroundTruth(annotations || []);
  }, [annotations]);

  const exportAsCSV = useCallback(() => {
    return exportAnnotationsAsCSV(annotations || []);
  }, [annotations]);

  const clearAnnotations = useCallback(() => {
    setAnnotations([]);
  }, [setAnnotations]);

  return {
    annotations,
    addAnnotation,
    updateAnnotation,
    deleteAnnotation,
    getAnnotationsBySubstance,
    conflicts,
    stats,
    exportAsGroundTruth,
    exportAsCSV,
    clearAnnotations,
  };
}
