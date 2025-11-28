import type { LetterBalanceResponse, DerivedMetrics } from '@/types/api';

export function calculateDerivedMetrics(result: LetterBalanceResponse): DerivedMetrics {
  const balanceIndex = calculateBalanceIndex(result.balance_assessment.distance_from_ideal);
  
  const polarityIndex = calculatePolarityIndex(
    result.nature.hot_cold.value,
    result.nature.wet_dry.value
  );
  
  const elementVector = calculateElementVector(result.element_distribution);
  
  return {
    balanceIndex,
    polarityIndex,
    elementVector
  };
}

export function calculateBalanceIndex(distanceFromIdeal: number): number {
  return 1 / (1 + distanceFromIdeal);
}

export function calculatePolarityIndex(hotCold: number, wetDry: number): number {
  return hotCold - wetDry;
}

export function calculateElementVector(elementDistribution: Record<string, number>): {
  Fire: number;
  Water: number;
  Air: number;
  Earth: number;
} {
  const total = Object.values(elementDistribution).reduce((sum, val) => sum + val, 0);
  
  if (total === 0) {
    return { Fire: 0, Water: 0, Air: 0, Earth: 0 };
  }
  
  return {
    Fire: (elementDistribution['Fire'] || 0) / total,
    Water: (elementDistribution['Water'] || 0) / total,
    Air: (elementDistribution['Air'] || 0) / total,
    Earth: (elementDistribution['Earth'] || 0) / total
  };
}

export function getBalanceIndexDescription(index: number): { en: string; ar: string } {
  if (index > 0.8) {
    return {
      en: 'Highly balanced',
      ar: 'متوازن للغاية'
    };
  } else if (index > 0.6) {
    return {
      en: 'Well balanced',
      ar: 'متوازن جيد'
    };
  } else if (index > 0.4) {
    return {
      en: 'Moderately balanced',
      ar: 'متوازن معتدل'
    };
  } else if (index > 0.2) {
    return {
      en: 'Somewhat imbalanced',
      ar: 'غير متوازن نوعًا ما'
    };
  } else {
    return {
      en: 'Significantly imbalanced',
      ar: 'غير متوازن بشكل كبير'
    };
  }
}

export function getPolarityIndexDescription(index: number): { en: string; ar: string } {
  const absIndex = Math.abs(index);
  
  if (absIndex < 1) {
    return {
      en: 'Neutral polarity',
      ar: 'قطبية محايدة'
    };
  } else if (index > 0) {
    return {
      en: 'Hot-dry tendency',
      ar: 'نزعة حارة جافة'
    };
  } else {
    return {
      en: 'Cold-moist tendency',
      ar: 'نزعة باردة رطبة'
    };
  }
}
