import type { LetterBalanceResponse, LetterAnalysisItem, Nature } from '@/types/api';

export interface WhatIfModification {
  type: 'shift_element' | 'adjust_nature' | 'rebalance' | 'add_letter' | 'remove_letter';
  params: Record<string, any>;
  description: string;
}

export interface WhatIfScenario {
  id: string;
  name: string;
  baseRecordId: string;
  baseResult: LetterBalanceResponse;
  modifications: WhatIfModification[];
  simulatedResult: LetterBalanceResponse;
  createdAt: string;
  notes?: string;
}

export interface WhatIfComparison {
  metric: string;
  before: number | string;
  after: number | string;
  delta: number | string;
  interpretation: string;
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function applyElementShift(
  baseResult: LetterBalanceResponse,
  targetElement: string,
  shiftAmount: number
): LetterBalanceResponse {
  const result = deepClone(baseResult);
  
  const distribution = { ...result.element_distribution };
  
  if (!distribution[targetElement]) {
    distribution[targetElement] = 0;
  }
  
  distribution[targetElement] += shiftAmount;
  
  if (distribution[targetElement] < 0) {
    distribution[targetElement] = 0;
  }
  
  result.element_distribution = distribution;
  
  const maxElement = Object.entries(distribution).reduce((max, [el, count]) => 
    count > max.count ? { element: el, count } : max,
    { element: result.dominant_element, count: 0 }
  );
  
  result.dominant_element = maxElement.element;
  
  return result;
}

export function applyNatureAdjustment(
  baseResult: LetterBalanceResponse,
  dimension: 'hot_cold' | 'wet_dry',
  adjustment: number
): LetterBalanceResponse {
  const result = deepClone(baseResult);
  
  const currentValue = result.nature[dimension].value;
  const newValue = Math.max(-4, Math.min(4, currentValue + adjustment));
  
  result.nature[dimension] = {
    value: newValue,
    description: generateNatureDescription(dimension, newValue),
  };
  
  result.balance_assessment.distance_from_ideal = calculateDistanceFromIdeal(result.nature);
  
  return result;
}

export function applyLetterAddition(
  baseResult: LetterBalanceResponse,
  letter: string,
  value: number,
  element: string,
  nature: string
): LetterBalanceResponse {
  const result = deepClone(baseResult);
  
  result.letter_analysis.push({
    letter,
    value,
    element,
    nature,
  });
  
  result.letter_count += 1;
  result.total_numeric_value += value;
  
  if (!result.element_distribution[element]) {
    result.element_distribution[element] = 0;
  }
  result.element_distribution[element] += 1;
  
  return recalculateBalance(result);
}

export function applyLetterRemoval(
  baseResult: LetterBalanceResponse,
  letterIndex: number
): LetterBalanceResponse {
  const result = deepClone(baseResult);
  
  if (letterIndex < 0 || letterIndex >= result.letter_analysis.length) {
    return result;
  }
  
  const removedLetter = result.letter_analysis[letterIndex];
  result.letter_analysis.splice(letterIndex, 1);
  
  result.letter_count -= 1;
  result.total_numeric_value -= removedLetter.value;
  
  if (result.element_distribution[removedLetter.element]) {
    result.element_distribution[removedLetter.element] -= 1;
    if (result.element_distribution[removedLetter.element] <= 0) {
      delete result.element_distribution[removedLetter.element];
    }
  }
  
  return recalculateBalance(result);
}

function recalculateBalance(result: LetterBalanceResponse): LetterBalanceResponse {
  const maxElement = Object.entries(result.element_distribution).reduce(
    (max, [el, count]) =>
      count > max.count ? { element: el, count } : max,
    { element: result.dominant_element, count: 0 }
  );
  
  result.dominant_element = maxElement.element;
  
  result.balance_assessment.distance_from_ideal = calculateDistanceFromIdeal(result.nature);
  
  return result;
}

function calculateDistanceFromIdeal(nature: Nature): number {
  const hotCold = nature.hot_cold.value;
  const wetDry = nature.wet_dry.value;
  return Math.sqrt(hotCold * hotCold + wetDry * wetDry);
}

function generateNatureDescription(dimension: 'hot_cold' | 'wet_dry', value: number): string {
  if (dimension === 'hot_cold') {
    if (value >= 3) return 'Extremely Hot';
    if (value >= 1) return 'Hot';
    if (value <= -3) return 'Extremely Cold';
    if (value <= -1) return 'Cold';
    return 'Neutral';
  } else {
    if (value >= 3) return 'Extremely Moist';
    if (value >= 1) return 'Moist';
    if (value <= -3) return 'Extremely Dry';
    if (value <= -1) return 'Dry';
    return 'Neutral';
  }
}

export function compareResults(
  before: LetterBalanceResponse,
  after: LetterBalanceResponse
): WhatIfComparison[] {
  const comparisons: WhatIfComparison[] = [];
  
  comparisons.push({
    metric: 'Dominant Element',
    before: before.dominant_element,
    after: after.dominant_element,
    delta: before.dominant_element === after.dominant_element ? 'No change' : 'Changed',
    interpretation: before.dominant_element === after.dominant_element
      ? 'Element dominance remains stable'
      : `Shifted from ${before.dominant_element} to ${after.dominant_element}`,
  });
  
  const hotColdDelta = after.nature.hot_cold.value - before.nature.hot_cold.value;
  comparisons.push({
    metric: 'Hot/Cold',
    before: before.nature.hot_cold.value,
    after: after.nature.hot_cold.value,
    delta: hotColdDelta > 0 ? `+${hotColdDelta}` : hotColdDelta,
    interpretation: interpretNatureDelta('hot_cold', hotColdDelta),
  });
  
  const wetDryDelta = after.nature.wet_dry.value - before.nature.wet_dry.value;
  comparisons.push({
    metric: 'Wet/Dry',
    before: before.nature.wet_dry.value,
    after: after.nature.wet_dry.value,
    delta: wetDryDelta > 0 ? `+${wetDryDelta}` : wetDryDelta,
    interpretation: interpretNatureDelta('wet_dry', wetDryDelta),
  });
  
  const distanceDelta = after.balance_assessment.distance_from_ideal - 
                         before.balance_assessment.distance_from_ideal;
  comparisons.push({
    metric: 'Distance from Ideal',
    before: before.balance_assessment.distance_from_ideal.toFixed(2),
    after: after.balance_assessment.distance_from_ideal.toFixed(2),
    delta: distanceDelta.toFixed(2),
    interpretation: distanceDelta < 0
      ? 'Improved balance (closer to ideal)'
      : distanceDelta > 0
      ? 'Reduced balance (farther from ideal)'
      : 'No change in balance',
  });
  
  return comparisons;
}

function interpretNatureDelta(dimension: 'hot_cold' | 'wet_dry', delta: number): string {
  if (delta === 0) return 'No change';
  
  if (dimension === 'hot_cold') {
    if (delta > 0) return `Shifted ${Math.abs(delta)} degrees warmer`;
    return `Shifted ${Math.abs(delta)} degrees colder`;
  } else {
    if (delta > 0) return `Shifted ${Math.abs(delta)} degrees moister`;
    return `Shifted ${Math.abs(delta)} degrees drier`;
  }
}

export function simulateRebalancing(
  baseResult: LetterBalanceResponse,
  targetHotCold: number = 0,
  targetWetDry: number = 0
): LetterBalanceResponse {
  const result = deepClone(baseResult);
  
  const currentHotCold = result.nature.hot_cold.value;
  const currentWetDry = result.nature.wet_dry.value;
  
  const hotColdAdjustment = Math.round((targetHotCold - currentHotCold) * 0.5);
  const wetDryAdjustment = Math.round((targetWetDry - currentWetDry) * 0.5);
  
  result.nature.hot_cold = {
    value: currentHotCold + hotColdAdjustment,
    description: generateNatureDescription('hot_cold', currentHotCold + hotColdAdjustment),
  };
  
  result.nature.wet_dry = {
    value: currentWetDry + wetDryAdjustment,
    description: generateNatureDescription('wet_dry', currentWetDry + wetDryAdjustment),
  };
  
  result.balance_assessment.distance_from_ideal = calculateDistanceFromIdeal(result.nature);
  result.balance_assessment.quality = result.balance_assessment.distance_from_ideal < 1
    ? 'Excellent'
    : result.balance_assessment.distance_from_ideal < 2
    ? 'Good'
    : result.balance_assessment.distance_from_ideal < 3
    ? 'Moderate'
    : 'Poor';
  
  return result;
}

export function createWhatIfScenario(
  baseRecordId: string,
  baseResult: LetterBalanceResponse,
  modifications: WhatIfModification[],
  name: string
): WhatIfScenario {
  let simulatedResult = deepClone(baseResult);
  
  for (const mod of modifications) {
    switch (mod.type) {
      case 'shift_element':
        simulatedResult = applyElementShift(
          simulatedResult,
          mod.params.element as string,
          mod.params.amount as number
        );
        break;
      case 'adjust_nature':
        simulatedResult = applyNatureAdjustment(
          simulatedResult,
          mod.params.dimension as 'hot_cold' | 'wet_dry',
          mod.params.adjustment as number
        );
        break;
      case 'rebalance':
        simulatedResult = simulateRebalancing(
          simulatedResult,
          mod.params.targetHotCold as number,
          mod.params.targetWetDry as number
        );
        break;
      case 'add_letter':
        simulatedResult = applyLetterAddition(
          simulatedResult,
          mod.params.letter as string,
          mod.params.value as number,
          mod.params.element as string,
          mod.params.nature as string
        );
        break;
      case 'remove_letter':
        simulatedResult = applyLetterRemoval(
          simulatedResult,
          mod.params.index as number
        );
        break;
    }
  }
  
  return {
    id: `what-if-${Date.now()}`,
    name,
    baseRecordId,
    baseResult,
    modifications,
    simulatedResult,
    createdAt: new Date().toISOString(),
  };
}
