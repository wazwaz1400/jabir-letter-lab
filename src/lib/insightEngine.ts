import type { CipherWorkspaceRow, LetterBalanceResponse, AnalysisRecord } from '@/types/api';
import type { ValidationMetrics, ExperimentResult, GlobalAnalytics } from '@/types/validation';
import { calculateDerivedMetrics } from './derivedMetrics';
import { calculateConfidenceScore } from './confidenceMetrics';

export type InsightType = 'extreme' | 'cluster' | 'balance' | 'anomaly';

export type InsightSeverity = "info" | "warning" | "critical";

export type InsightDomain =
  | "element_bias"
  | "system_stability"
  | "balance_quality"
  | "dataset_coverage"
  | "naming_patterns";

export interface Insight {
  id: string;
  domain: InsightDomain;
  severity: InsightSeverity;
  title: string;
  titleAr?: string;
  details: string[];
  evidenceRefs?: string[];
  relatedNames?: string[];
  suggestedActions?: string[];
}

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

export function analyzeValidationInsights(metrics: ValidationMetrics): Insight[] {
  const insights: Insight[] = [];
  
  if (metrics.sampleSize < 10) {
    insights.push({
      id: 'small-dataset',
      domain: 'dataset_coverage',
      severity: 'warning',
      title: 'Small dataset size',
      titleAr: 'حجم مجموعة البيانات صغير',
      details: [
        `Only ${metrics.sampleSize} samples available`,
        'Statistical conclusions may be unreliable',
        'Consider collecting more ground truth data'
      ],
      evidenceRefs: [`sampleSize=${metrics.sampleSize}`]
    });
  }
  
  if (metrics.accuracy < 0.5) {
    insights.push({
      id: 'low-accuracy',
      domain: 'system_stability',
      severity: 'critical',
      title: 'Poor prediction accuracy',
      titleAr: 'دقة تنبؤ ضعيفة',
      details: [
        `Overall accuracy is ${(metrics.accuracy * 100).toFixed(1)}%`,
        'System predictions are not matching expected labels',
        'Review letter-element mappings or ground truth quality'
      ],
      evidenceRefs: [`accuracy=${(metrics.accuracy * 100).toFixed(1)}%`],
      suggestedActions: [
        'Verify ground truth labels',
        'Check system configuration',
        'Consider expert review of ambiguous cases'
      ]
    });
  }
  
  const elementPrecisions = Object.entries(metrics.perElementPrecision);
  const weakElements = elementPrecisions.filter(([, prec]) => prec < 0.6);
  
  if (weakElements.length > 0) {
    insights.push({
      id: 'element-bias',
      domain: 'element_bias',
      severity: 'warning',
      title: 'Element detection bias detected',
      titleAr: 'تم اكتشاف تحيز في الكشف عن العناصر',
      details: [
        'Some elements have low precision:',
        ...weakElements.map(([elem, prec]) => 
          `  ${elem}: ${(prec * 100).toFixed(1)}%`
        ),
        'System may be biased toward other elements'
      ],
      evidenceRefs: weakElements.map(([elem, prec]) => 
        `${elem}_precision=${(prec * 100).toFixed(1)}%`
      )
    });
  }
  
  return insights;
}

export function analyzeExperimentInsights(result: ExperimentResult): Insight[] {
  const insights: Insight[] = [];
  
  const systemIds = Object.keys(result.perSystemMetrics);
  
  if (systemIds.length < 2) {
    insights.push({
      id: 'single-system',
      domain: 'system_stability',
      severity: 'info',
      title: 'Single system experiment',
      titleAr: 'تجربة نظام واحد',
      details: [
        'Only one system was tested',
        'Cannot perform cross-system comparisons',
        'Consider running with multiple systems for better insights'
      ],
      evidenceRefs: [`systems=${systemIds.length}`]
    });
  } else {
    const systemDistances: Array<{ id: string; distance: number }> = [];
    
    systemIds.forEach(sysId => {
      const metrics = result.perSystemMetrics[sysId];
      if ('distanceMean' in metrics) {
        systemDistances.push({ id: sysId, distance: metrics.distanceMean });
      }
    });
    
    if (systemDistances.length >= 2) {
      systemDistances.sort((a, b) => a.distance - b.distance);
      const best = systemDistances[0];
      const worst = systemDistances[systemDistances.length - 1];
      const diff = worst.distance - best.distance;
      
      if (diff > 0.5) {
        insights.push({
          id: 'system-variance',
          domain: 'system_stability',
          severity: 'warning',
          title: 'Large inter-system variance',
          titleAr: 'تباين كبير بين الأنظمة',
          details: [
            `System '${best.id}' avg distance: ${best.distance.toFixed(2)}`,
            `System '${worst.id}' avg distance: ${worst.distance.toFixed(2)}`,
            `Difference: ${diff.toFixed(2)}`,
            'Different systems may give substantially different results'
          ],
          evidenceRefs: [
            `best_system=${best.id}`,
            `worst_system=${worst.id}`,
            `delta=${diff.toFixed(2)}`
          ]
        });
      }
    }
  }
  
  return insights;
}

export function analyzeGlobalInsights(analytics: GlobalAnalytics): Insight[] {
  const insights: Insight[] = [];
  
  const elementEntries = Object.entries(analytics.elementDistribution);
  const totalElements = elementEntries.reduce((sum, [, count]) => sum + count, 0);
  
  if (elementEntries.length > 0) {
    const maxElement = elementEntries.reduce((max, entry) => 
      entry[1] > max[1] ? entry : max
    );
    
    const dominance = (maxElement[1] / totalElements) * 100;
    
    if (dominance > 60) {
      insights.push({
        id: 'element-dominance',
        domain: 'element_bias',
        severity: 'warning',
        title: `${maxElement[0]} element heavily dominant`,
        titleAr: `عنصر ${maxElement[0]} مهيمن بشكل كبير`,
        details: [
          `${maxElement[0]} appears in ${dominance.toFixed(1)}% of analyses`,
          'Dataset may be unbalanced',
          'Consider analyzing substances with different elemental profiles'
        ],
        evidenceRefs: [
          `dominant_element=${maxElement[0]}`,
          `dominance=${dominance.toFixed(1)}%`
        ]
      });
    }
  }
  
  if (analytics.balancedPercentage < 20) {
    insights.push({
      id: 'low-balance-rate',
      domain: 'balance_quality',
      severity: 'info',
      title: 'Low balance achievement rate',
      titleAr: 'معدل توازن منخفض',
      details: [
        `Only ${analytics.balancedPercentage.toFixed(1)}% of substances are well-balanced`,
        'Most analyzed substances are far from ideal balance',
        'This is common in natural alchemical materials'
      ],
      evidenceRefs: [`balanced_pct=${analytics.balancedPercentage.toFixed(1)}%`]
    });
  } else if (analytics.balancedPercentage > 60) {
    insights.push({
      id: 'high-balance-rate',
      domain: 'balance_quality',
      severity: 'info',
      title: 'High balance achievement rate',
      titleAr: 'معدل توازن عالي',
      details: [
        `${analytics.balancedPercentage.toFixed(1)}% of substances are well-balanced`,
        'Dataset may favor balanced substances',
        'Or system parameters may be tuned toward balance'
      ],
      evidenceRefs: [`balanced_pct=${analytics.balancedPercentage.toFixed(1)}%`]
    });
  }
  
  return insights;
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
