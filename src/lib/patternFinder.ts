import type { LetterBalanceResponse, PatternSummary, CipherWorkspaceRow } from '@/types/api';

export function analyzePatterns(
  rows: CipherWorkspaceRow[]
): PatternSummary {
  const completeRows = rows.filter(row => row.status === 'complete' && row.result);
  
  if (completeRows.length === 0) {
    return {
      totalCount: 0,
      elementCounts: {},
      mostFrequentElement: '',
      hotColdDistribution: {},
      wetDryDistribution: {},
      averageDistance: 0,
      averageHotCold: 0,
      averageWetDry: 0,
    };
  }

  const elementCounts: Record<string, number> = {};
  const hotColdDistribution: Record<number, number> = {};
  const wetDryDistribution: Record<number, number> = {};
  
  let totalDistance = 0;
  let totalHotCold = 0;
  let totalWetDry = 0;

  completeRows.forEach(row => {
    if (!row.result) return;

    const element = row.result.dominant_element;
    elementCounts[element] = (elementCounts[element] || 0) + 1;

    const hotCold = row.result.nature.hot_cold.value;
    const wetDry = row.result.nature.wet_dry.value;

    hotColdDistribution[hotCold] = (hotColdDistribution[hotCold] || 0) + 1;
    wetDryDistribution[wetDry] = (wetDryDistribution[wetDry] || 0) + 1;

    totalDistance += row.result.balance_assessment.distance_from_ideal;
    totalHotCold += hotCold;
    totalWetDry += wetDry;
  });

  const sortedElements = Object.entries(elementCounts).sort((a, b) => b[1] - a[1]);
  const mostFrequentElement = sortedElements.length > 0 ? sortedElements[0][0] : '';

  return {
    totalCount: completeRows.length,
    elementCounts,
    mostFrequentElement,
    hotColdDistribution,
    wetDryDistribution,
    averageDistance: totalDistance / completeRows.length,
    averageHotCold: totalHotCold / completeRows.length,
    averageWetDry: totalWetDry / completeRows.length,
  };
}

export function generatePatternSummaryText(summary: PatternSummary): {
  en: string;
  ar: string;
} {
  if (summary.totalCount === 0) {
    return {
      en: 'No analyses to summarize.',
      ar: 'لا توجد تحليلات للتلخيص.',
    };
  }

  const avgHC = summary.averageHotCold;
  const avgWD = summary.averageWetDry;

  let tendencyEn = '';
  let tendencyAr = '';

  if (avgHC > 1 && avgWD > 1) {
    tendencyEn = 'hot & moist';
    tendencyAr = 'حار ورطب';
  } else if (avgHC > 1 && avgWD < -1) {
    tendencyEn = 'hot & dry';
    tendencyAr = 'حار وجاف';
  } else if (avgHC < -1 && avgWD > 1) {
    tendencyEn = 'cold & moist';
    tendencyAr = 'بارد ورطب';
  } else if (avgHC < -1 && avgWD < -1) {
    tendencyEn = 'cold & dry';
    tendencyAr = 'بارد وجاف';
  } else if (avgHC > 1) {
    tendencyEn = 'hot';
    tendencyAr = 'حار';
  } else if (avgHC < -1) {
    tendencyEn = 'cold';
    tendencyAr = 'بارد';
  } else if (avgWD > 1) {
    tendencyEn = 'moist';
    tendencyAr = 'رطب';
  } else if (avgWD < -1) {
    tendencyEn = 'dry';
    tendencyAr = 'جاف';
  } else {
    tendencyEn = 'balanced';
    tendencyAr = 'متوازن';
  }

  const en = `Most of this set tends toward ${tendencyEn} natures. Dominant element: ${summary.mostFrequentElement}.`;
  const ar = `معظم هذه المجموعة تميل نحو الطبائع ${tendencyAr}. العنصر السائد: ${summary.mostFrequentElement}.`;

  return { en, ar };
}

export function getElementArabicName(element: string): string {
  const elementMap: Record<string, string> = {
    'Fire': 'نار',
    'نار': 'نار',
    'Air': 'هواء',
    'هواء': 'هواء',
    'Water': 'ماء',
    'ماء': 'ماء',
    'Earth': 'تراب',
    'تراب': 'تراب',
  };
  return elementMap[element] || element;
}

export function getElementEnglishName(element: string): string {
  const elementMap: Record<string, string> = {
    'نار': 'Fire',
    'Fire': 'Fire',
    'هواء': 'Air',
    'Air': 'Air',
    'ماء': 'Water',
    'Water': 'Water',
    'تراب': 'Earth',
    'Earth': 'Earth',
  };
  return elementMap[element] || element;
}
