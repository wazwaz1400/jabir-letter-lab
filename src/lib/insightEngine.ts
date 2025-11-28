import type { CipherWorkspaceRow, LetterBalanceResponse } from '@/types/api';
import { calculateDerivedMetrics } from './derivedMetrics';
import { calculateConfidenceScore } from './confidenceMetrics';

export type InsightType = 'extreme' | 'cluster' | 'balance' | 'anomaly';

export interface InsightCard {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  involvedNames: string[];
  type: InsightType;
}

interface AnalysisWithMetrics {
  name: string;
  result: LetterBalanceResponse;
  distance: number;
  hotCold: number;
  wetDry: number;
  balanceIndex: number;
}

const EXTREME_HOT_THRESHOLD = 3;
const EXTREME_COLD_THRESHOLD = -3;
const EXTREME_WET_THRESHOLD = 3;
const EXTREME_DRY_THRESHOLD = -3;
const HIGH_BALANCE_THRESHOLD = 0.75;
const TOP_N_BALANCED = 3;

export function generateInsights(rows: CipherWorkspaceRow[]): InsightCard[] {
  const insights: InsightCard[] = [];
  
  const completedRows = rows.filter(r => r.status === 'complete' && r.result);
  if (completedRows.length === 0) return insights;
  
  const analyses: AnalysisWithMetrics[] = completedRows.map(row => {
    const metrics = calculateDerivedMetrics(row.result!);
    return {
      name: row.originalText,
      result: row.result!,
      distance: row.result!.balance_assessment.distance_from_ideal,
      hotCold: row.result!.nature.hot_cold.value,
      wetDry: row.result!.nature.wet_dry.value,
      balanceIndex: metrics.balanceIndex
    };
  });
  
  const balanceInsight = findMostBalanced(analyses);
  if (balanceInsight) insights.push(balanceInsight);
  
  const extremeHeatInsight = findExtremeHeat(analyses);
  if (extremeHeatInsight) insights.push(extremeHeatInsight);
  
  const extremeColdInsight = findExtremeCold(analyses);
  if (extremeColdInsight) insights.push(extremeColdInsight);
  
  const extremeMoistInsight = findExtremeMoist(analyses);
  if (extremeMoistInsight) insights.push(extremeMoistInsight);
  
  const extremeDryInsight = findExtremeDry(analyses);
  if (extremeDryInsight) insights.push(extremeDryInsight);
  
  const dominantElementInsight = findDominantElement(analyses);
  if (dominantElementInsight) insights.push(dominantElementInsight);
  
  return insights;
}

function findMostBalanced(analyses: AnalysisWithMetrics[]): InsightCard | null {
  if (analyses.length < 2) return null;
  
  const sorted = [...analyses].sort((a, b) => b.balanceIndex - a.balanceIndex);
  const top = sorted.slice(0, Math.min(TOP_N_BALANCED, analyses.length));
  
  if (top[0].balanceIndex < HIGH_BALANCE_THRESHOLD) return null;
  
  return {
    id: 'balanced-names',
    type: 'balance',
    titleEn: 'Highly Balanced Substances',
    titleAr: 'مواد متوازنة للغاية',
    descriptionEn: `Found ${top.length} substance${top.length > 1 ? 's' : ''} with exceptional balance (distance < ${(1 / top[0].balanceIndex).toFixed(2)})`,
    descriptionAr: `وجد ${top.length} مادة بتوازن استثنائي (مسافة < ${(1 / top[0].balanceIndex).toFixed(2)})`,
    involvedNames: top.map(a => a.name)
  };
}

function findExtremeHeat(analyses: AnalysisWithMetrics[]): InsightCard | null {
  const extreme = analyses.filter(a => a.hotCold >= EXTREME_HOT_THRESHOLD);
  if (extreme.length === 0) return null;
  
  return {
    id: 'extreme-heat',
    type: 'extreme',
    titleEn: 'Extremely Hot Substances',
    titleAr: 'مواد حارة للغاية',
    descriptionEn: `${extreme.length} substance${extreme.length > 1 ? 's' : ''} with hot nature ≥ ${EXTREME_HOT_THRESHOLD}`,
    descriptionAr: `${extreme.length} مادة بطبيعة حارة ≥ ${EXTREME_HOT_THRESHOLD}`,
    involvedNames: extreme.map(a => a.name)
  };
}

function findExtremeCold(analyses: AnalysisWithMetrics[]): InsightCard | null {
  const extreme = analyses.filter(a => a.hotCold <= EXTREME_COLD_THRESHOLD);
  if (extreme.length === 0) return null;
  
  return {
    id: 'extreme-cold',
    type: 'extreme',
    titleEn: 'Extremely Cold Substances',
    titleAr: 'مواد باردة للغاية',
    descriptionEn: `${extreme.length} substance${extreme.length > 1 ? 's' : ''} with cold nature ≤ ${EXTREME_COLD_THRESHOLD}`,
    descriptionAr: `${extreme.length} مادة بطبيعة باردة ≤ ${EXTREME_COLD_THRESHOLD}`,
    involvedNames: extreme.map(a => a.name)
  };
}

function findExtremeMoist(analyses: AnalysisWithMetrics[]): InsightCard | null {
  const extreme = analyses.filter(a => a.wetDry >= EXTREME_WET_THRESHOLD);
  if (extreme.length === 0) return null;
  
  return {
    id: 'extreme-moist',
    type: 'extreme',
    titleEn: 'Extremely Moist Substances',
    titleAr: 'مواد رطبة للغاية',
    descriptionEn: `${extreme.length} substance${extreme.length > 1 ? 's' : ''} with moist nature ≥ ${EXTREME_WET_THRESHOLD}`,
    descriptionAr: `${extreme.length} مادة بطبيعة رطبة ≥ ${EXTREME_WET_THRESHOLD}`,
    involvedNames: extreme.map(a => a.name)
  };
}

function findExtremeDry(analyses: AnalysisWithMetrics[]): InsightCard | null {
  const extreme = analyses.filter(a => a.wetDry <= EXTREME_DRY_THRESHOLD);
  if (extreme.length === 0) return null;
  
  return {
    id: 'extreme-dry',
    type: 'extreme',
    titleEn: 'Extremely Dry Substances',
    titleAr: 'مواد جافة للغاية',
    descriptionEn: `${extreme.length} substance${extreme.length > 1 ? 's' : ''} with dry nature ≤ ${EXTREME_DRY_THRESHOLD}`,
    descriptionAr: `${extreme.length} مادة بطبيعة جافة ≤ ${EXTREME_DRY_THRESHOLD}`,
    involvedNames: extreme.map(a => a.name)
  };
}

function findDominantElement(analyses: AnalysisWithMetrics[]): InsightCard | null {
  if (analyses.length < 3) return null;
  
  const elementCounts: Record<string, number> = {};
  analyses.forEach(a => {
    const element = a.result.dominant_element;
    elementCounts[element] = (elementCounts[element] || 0) + 1;
  });
  
  const sorted = Object.entries(elementCounts).sort((a, b) => b[1] - a[1]);
  const [topElement, count] = sorted[0];
  
  const percentage = (count / analyses.length) * 100;
  if (percentage < 40) return null;
  
  const involvedNames = analyses
    .filter(a => a.result.dominant_element === topElement)
    .map(a => a.name);
  
  const elementArabic: Record<string, string> = {
    'Fire': 'نار',
    'Water': 'ماء',
    'Air': 'هواء',
    'Earth': 'تراب'
  };
  
  return {
    id: 'dominant-element',
    type: 'cluster',
    titleEn: `${topElement} Dominance`,
    titleAr: `هيمنة ${elementArabic[topElement] || topElement}`,
    descriptionEn: `${percentage.toFixed(0)}% of substances are ${topElement}-dominant`,
    descriptionAr: `${percentage.toFixed(0)}٪ من المواد لها عنصر ${elementArabic[topElement] || topElement} مهيمن`,
    involvedNames
  };
}
