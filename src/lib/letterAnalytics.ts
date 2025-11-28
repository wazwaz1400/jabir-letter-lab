import type { AnalysisRecord } from '@/types/api';

export interface LetterFrequency {
  letter: string;
  count: number;
  percentage: number;
}

export interface LetterContribution {
  letter: string;
  avgHotCold: number;
  avgMoistDry: number;
  occurrences: number;
}

export interface ElementSummary {
  element: string;
  count: number;
  avgDistance: number;
  avgHotCold: number;
  avgMoistDry: number;
}

export interface LetterAnalyticsResult {
  letterFrequencies: LetterFrequency[];
  letterContributions: LetterContribution[];
  elementSummaries: ElementSummary[];
  totalAnalyses: number;
  correlations: {
    elementToDistance: Record<string, number>;
  };
}

export function computeLetterAnalytics(records: AnalysisRecord[]): LetterAnalyticsResult {
  if (records.length === 0) {
    return {
      letterFrequencies: [],
      letterContributions: [],
      elementSummaries: [],
      totalAnalyses: 0,
      correlations: { elementToDistance: {} },
    };
  }

  const letterCounts = new Map<string, number>();
  const letterHotCold = new Map<string, number[]>();
  const letterMoistDry = new Map<string, number[]>();
  
  const elementData = new Map<string, {
    count: number;
    distances: number[];
    hotColds: number[];
    moistDrys: number[];
  }>();

  let totalLetters = 0;

  for (const record of records) {
    const letterAnalysis = record.result.letter_analysis;
    if (!letterAnalysis || letterAnalysis.length === 0) continue;

    for (const item of letterAnalysis) {
      const letter = item.letter;
      letterCounts.set(letter, (letterCounts.get(letter) || 0) + 1);
      totalLetters++;

      if (!letterHotCold.has(letter)) letterHotCold.set(letter, []);
      if (!letterMoistDry.has(letter)) letterMoistDry.set(letter, []);

      letterHotCold.get(letter)!.push(item.hot_cold);
      letterMoistDry.get(letter)!.push(item.moist_dry);
    }

    const dominant = record.result.dominant_element;
    const distance = record.result.distance_from_ideal;
    const hc = record.result.hot_cold_value;
    const md = record.result.moist_dry_value;

    if (!elementData.has(dominant)) {
      elementData.set(dominant, { count: 0, distances: [], hotColds: [], moistDrys: [] });
    }
    const ed = elementData.get(dominant)!;
    ed.count++;
    ed.distances.push(distance);
    ed.hotColds.push(hc);
    ed.moistDrys.push(md);
  }

  const letterFrequencies: LetterFrequency[] = Array.from(letterCounts.entries())
    .map(([letter, count]) => ({
      letter,
      count,
      percentage: totalLetters > 0 ? (count / totalLetters) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const letterContributions: LetterContribution[] = Array.from(letterCounts.keys())
    .map(letter => {
      const hcs = letterHotCold.get(letter) || [];
      const mds = letterMoistDry.get(letter) || [];
      const avgHotCold = hcs.length > 0 ? hcs.reduce((a, b) => a + b, 0) / hcs.length : 0;
      const avgMoistDry = mds.length > 0 ? mds.reduce((a, b) => a + b, 0) / mds.length : 0;
      return {
        letter,
        avgHotCold,
        avgMoistDry,
        occurrences: letterCounts.get(letter) || 0,
      };
    })
    .sort((a, b) => b.occurrences - a.occurrences);

  const elementSummaries: ElementSummary[] = Array.from(elementData.entries())
    .map(([element, data]) => ({
      element,
      count: data.count,
      avgDistance: data.distances.reduce((a, b) => a + b, 0) / data.distances.length,
      avgHotCold: data.hotColds.reduce((a, b) => a + b, 0) / data.hotColds.length,
      avgMoistDry: data.moistDrys.reduce((a, b) => a + b, 0) / data.moistDrys.length,
    }))
    .sort((a, b) => b.count - a.count);

  const elementToDistance: Record<string, number> = {};
  for (const [element, data] of elementData.entries()) {
    elementToDistance[element] = data.distances.reduce((a, b) => a + b, 0) / data.distances.length;
  }

  return {
    letterFrequencies,
    letterContributions,
    elementSummaries,
    totalAnalyses: records.length,
    correlations: {
      elementToDistance,
    },
  };
}

export function filterRecordsByDataset(records: AnalysisRecord[], names: string[]): AnalysisRecord[] {
  const normalizedNames = new Set(names.map(n => n.trim()));
  return records.filter(r => normalizedNames.has(r.name.trim()));
}

export function filterRecordsByTags(records: AnalysisRecord[], tags: string[]): AnalysisRecord[] {
  if (tags.length === 0) return records;
  const tagSet = new Set(tags);
  return records.filter(r => r.tags && r.tags.some((t: string) => tagSet.has(t)));
}

export function filterRecordsByResearchQuestion(records: AnalysisRecord[], questionId: string): AnalysisRecord[] {
  return records.filter(r => r.metadata?.researchQuestionId === questionId);
}
