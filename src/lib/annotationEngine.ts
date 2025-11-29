import type { LetterBalanceResponse } from '@/types/api';

export interface ExpertAnnotation {
  id: string;
  analysisId: string;
  substanceName: string;
  systemId: string;
  createdAt: string;
  annotatorId?: string;
  
  correctElement?: 'Fire' | 'Water' | 'Air' | 'Earth';
  correctHotCold?: number;
  correctWetDry?: number;
  
  confidence: 'low' | 'medium' | 'high';
  notes: string;
  tags: string[];
  
  disagreementReason?: string;
  literarySource?: string;
  alternativeInterpretations?: string[];
}

export interface AnnotationConflict {
  substanceName: string;
  systemId: string;
  annotations: ExpertAnnotation[];
  conflictType: 'element' | 'nature' | 'both';
  details: string;
}

export interface AnnotationStats {
  totalAnnotations: number;
  byConfidence: Record<string, number>;
  byElement: Record<string, number>;
  agreementRate: number;
  mostAnnotated: Array<{ name: string; count: number }>;
  annotationsByDate: Array<{ date: string; count: number }>;
}

export function createAnnotation(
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
): ExpertAnnotation {
  return {
    id: `annotation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    analysisId,
    substanceName,
    systemId,
    createdAt: new Date().toISOString(),
    
    correctElement: corrections.element,
    correctHotCold: corrections.hotCold,
    correctWetDry: corrections.wetDry,
    
    confidence: metadata.confidence,
    notes: metadata.notes,
    tags: metadata.tags || [],
    literarySource: metadata.literarySource,
    disagreementReason: metadata.disagreementReason,
  };
}

export function detectConflicts(annotations: ExpertAnnotation[]): AnnotationConflict[] {
  const conflicts: AnnotationConflict[] = [];
  
  const grouped = new Map<string, ExpertAnnotation[]>();
  
  annotations.forEach(ann => {
    const key = `${ann.substanceName}::${ann.systemId}`;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(ann);
  });
  
  grouped.forEach((anns, key) => {
    if (anns.length < 2) return;
    
    const [substanceName, systemId] = key.split('::');
    
    const elements = new Set(anns.map(a => a.correctElement).filter(Boolean));
    const hasElementConflict = elements.size > 1;
    
    const hotColds = anns.map(a => a.correctHotCold).filter(v => v !== undefined);
    const wetDrys = anns.map(a => a.correctWetDry).filter(v => v !== undefined);
    
    const hasNatureConflict = 
      (hotColds.length > 1 && new Set(hotColds).size > 1) ||
      (wetDrys.length > 1 && new Set(wetDrys).size > 1);
    
    if (hasElementConflict || hasNatureConflict) {
      const conflictType = hasElementConflict && hasNatureConflict
        ? 'both'
        : hasElementConflict
        ? 'element'
        : 'nature';
      
      let details = '';
      if (hasElementConflict) {
        details += `Conflicting elements: ${Array.from(elements).join(', ')}. `;
      }
      if (hasNatureConflict) {
        if (hotColds.length > 1) {
          details += `Hot/Cold values: ${hotColds.join(', ')}. `;
        }
        if (wetDrys.length > 1) {
          details += `Wet/Dry values: ${wetDrys.join(', ')}. `;
        }
      }
      
      conflicts.push({
        substanceName,
        systemId,
        annotations: anns,
        conflictType,
        details: details.trim(),
      });
    }
  });
  
  return conflicts;
}

export function calculateAnnotationStats(annotations: ExpertAnnotation[]): AnnotationStats {
  const byConfidence: Record<string, number> = { low: 0, medium: 0, high: 0 };
  const byElement: Record<string, number> = {};
  const byName: Record<string, number> = {};
  const byDate: Record<string, number> = {};
  
  annotations.forEach(ann => {
    byConfidence[ann.confidence]++;
    
    if (ann.correctElement) {
      byElement[ann.correctElement] = (byElement[ann.correctElement] || 0) + 1;
    }
    
    byName[ann.substanceName] = (byName[ann.substanceName] || 0) + 1;
    
    const date = ann.createdAt.split('T')[0];
    byDate[date] = (byDate[date] || 0) + 1;
  });
  
  const mostAnnotated = Object.entries(byName)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  
  const annotationsByDate = Object.entries(byDate)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
  
  const conflicts = detectConflicts(annotations);
  const agreementRate = annotations.length > 0
    ? 1 - (conflicts.length / annotations.length)
    : 1;
  
  return {
    totalAnnotations: annotations.length,
    byConfidence,
    byElement,
    agreementRate,
    mostAnnotated,
    annotationsByDate,
  };
}

export function exportAnnotationsAsGroundTruth(annotations: ExpertAnnotation[]): string {
  const groundTruth = annotations
    .filter(ann => ann.confidence !== 'low')
    .map(ann => ({
      id: ann.id,
      name: ann.substanceName,
      systemId: ann.systemId,
      dominantElementLabel: (ann.correctElement?.toLowerCase() || 'unknown') as 'fire' | 'water' | 'air' | 'earth',
      expectedHotCold: ann.correctHotCold,
      expectedWetDry: ann.correctWetDry,
      tags: ann.tags,
      source: 'expert_annotation',
      confidence: ann.confidence,
      notes: ann.notes,
      literarySource: ann.literarySource,
      createdAt: ann.createdAt,
    }));
  
  return JSON.stringify(groundTruth, null, 2);
}

export function exportAnnotationsAsCSV(annotations: ExpertAnnotation[]): string {
  const headers = [
    'ID',
    'Substance Name',
    'System ID',
    'Correct Element',
    'Correct Hot/Cold',
    'Correct Wet/Dry',
    'Confidence',
    'Notes',
    'Tags',
    'Literary Source',
    'Created At'
  ];
  
  const rows = annotations.map(ann => [
    ann.id,
    ann.substanceName,
    ann.systemId,
    ann.correctElement || '',
    ann.correctHotCold?.toString() || '',
    ann.correctWetDry?.toString() || '',
    ann.confidence,
    ann.notes.replace(/"/g, '""'),
    ann.tags.join(';'),
    ann.literarySource || '',
    ann.createdAt
  ]);
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  return csvContent;
}

export function compareAnnotationToResult(
  annotation: ExpertAnnotation,
  result: LetterBalanceResponse
): {
  elementMatch: boolean;
  hotColdDelta?: number;
  wetDryDelta?: number;
  overallAccuracy: number;
} {
  const elementMatch = !annotation.correctElement || 
    annotation.correctElement === result.dominant_element;
  
  const hotColdDelta = annotation.correctHotCold !== undefined
    ? Math.abs(annotation.correctHotCold - result.hot_cold_value)
    : undefined;
  
  const wetDryDelta = annotation.correctWetDry !== undefined
    ? Math.abs(annotation.correctWetDry - result.moist_dry_value)
    : undefined;
  
  let accuracy = 0;
  let components = 0;
  
  if (annotation.correctElement) {
    accuracy += elementMatch ? 1 : 0;
    components++;
  }
  
  if (hotColdDelta !== undefined) {
    accuracy += Math.max(0, 1 - (hotColdDelta / 8));
    components++;
  }
  
  if (wetDryDelta !== undefined) {
    accuracy += Math.max(0, 1 - (wetDryDelta / 8));
    components++;
  }
  
  const overallAccuracy = components > 0 ? accuracy / components : 1;
  
  return {
    elementMatch,
    hotColdDelta,
    wetDryDelta,
    overallAccuracy,
  };
}
