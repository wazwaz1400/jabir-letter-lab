import { analyzeSubstance } from '@/api/jabirClient';
import { getDatasetById } from './datasets';

export interface TargetBalance {
  systemId: string;
  hotColdRange: [number, number];
  wetDryRange: [number, number];
  maxDistanceFromIdeal?: number;
}

export interface CandidateName {
  id: string;
  text: string;
  source: "dataset" | "synthetic";
  metrics: {
    hotCold: number;
    wetDry: number;
    distanceFromIdeal: number;
  };
  deviationScore: number;
}

export interface ScenarioConfig {
  target: TargetBalance;
  datasetId?: string;
  maxCandidates?: number;
  allowSynthetic?: boolean;
  lengthRange?: [number, number];
}

const CURATED_ARABIC_LETTERS = [
  'ا', 'ب', 'ج', 'د', 'ه', 'و', 'ز', 'ح', 'ط', 'ي',
  'ك', 'ل', 'م', 'ن', 'س', 'ع', 'ف', 'ص', 'ق', 'ر'
];

function calculateDeviationScore(
  actual: { hotCold: number; wetDry: number },
  target: TargetBalance
): number {
  const targetHotColdMid = (target.hotColdRange[0] + target.hotColdRange[1]) / 2;
  const targetWetDryMid = (target.wetDryRange[0] + target.wetDryRange[1]) / 2;
  
  const hotColdDiff = actual.hotCold - targetHotColdMid;
  const wetDryDiff = actual.wetDry - targetWetDryMid;
  
  return Math.sqrt(hotColdDiff * hotColdDiff + wetDryDiff * wetDryDiff);
}

function isWithinTarget(
  actual: { hotCold: number; wetDry: number; distanceFromIdeal: number },
  target: TargetBalance
): boolean {
  const hotColdInRange = actual.hotCold >= target.hotColdRange[0] && actual.hotCold <= target.hotColdRange[1];
  const wetDryInRange = actual.wetDry >= target.wetDryRange[0] && actual.wetDry <= target.wetDryRange[1];
  
  let withinDistance = true;
  if (target.maxDistanceFromIdeal !== undefined) {
    withinDistance = actual.distanceFromIdeal <= target.maxDistanceFromIdeal;
  }
  
  return hotColdInRange && wetDryInRange && withinDistance;
}

async function findDatasetCandidates(
  datasetId: string,
  target: TargetBalance,
  maxCandidates: number
): Promise<CandidateName[]> {
  const dataset = getDatasetById(datasetId);
  if (!dataset) {
    return [];
  }
  
  const candidates: CandidateName[] = [];
  
  for (const name of dataset.names) {
    try {
      const result = await analyzeSubstance(name, target.systemId);
      
      const metrics = {
        hotCold: result.hot_cold_value,
        wetDry: result.moist_dry_value,
        distanceFromIdeal: result.distance_from_ideal
      };
      
      const deviationScore = calculateDeviationScore(metrics, target);
      
      candidates.push({
        id: `dataset-candidate-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text: name,
        source: "dataset",
        metrics,
        deviationScore
      });
    } catch (error) {
      console.warn(`Failed to analyze dataset name: ${name}`, error);
    }
  }
  
  candidates.sort((a, b) => a.deviationScore - b.deviationScore);
  
  return candidates.slice(0, maxCandidates);
}

function generateSyntheticNames(
  lengthRange: [number, number],
  count: number
): string[] {
  const names: string[] = [];
  const seenNames = new Set<string>();
  
  const minLength = Math.max(1, lengthRange[0]);
  const maxLength = Math.min(8, lengthRange[1]);
  
  let attempts = 0;
  const maxAttempts = count * 10;
  
  while (names.length < count && attempts < maxAttempts) {
    attempts++;
    
    const length = minLength + Math.floor(Math.random() * (maxLength - minLength + 1));
    const letters: string[] = [];
    
    for (let i = 0; i < length; i++) {
      const randomLetter = CURATED_ARABIC_LETTERS[
        Math.floor(Math.random() * CURATED_ARABIC_LETTERS.length)
      ];
      letters.push(randomLetter);
    }
    
    const name = letters.join('');
    
    if (!seenNames.has(name)) {
      seenNames.add(name);
      names.push(name);
    }
  }
  
  return names;
}

async function findSyntheticCandidates(
  target: TargetBalance,
  lengthRange: [number, number],
  maxCandidates: number
): Promise<CandidateName[]> {
  const synthCount = Math.min(maxCandidates * 3, 30);
  const syntheticNames = generateSyntheticNames(lengthRange, synthCount);
  
  const candidates: CandidateName[] = [];
  
  for (const name of syntheticNames) {
    try {
      const result = await analyzeSubstance(name, target.systemId);
      
      const metrics = {
        hotCold: result.hot_cold_value,
        wetDry: result.moist_dry_value,
        distanceFromIdeal: result.distance_from_ideal
      };
      
      const deviationScore = calculateDeviationScore(metrics, target);
      
      candidates.push({
        id: `synthetic-candidate-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text: name,
        source: "synthetic",
        metrics,
        deviationScore
      });
    } catch (error) {
      console.warn(`Failed to analyze synthetic name: ${name}`, error);
    }
  }
  
  candidates.sort((a, b) => a.deviationScore - b.deviationScore);
  
  return candidates.slice(0, maxCandidates);
}

export async function findCandidateNames(
  config: ScenarioConfig
): Promise<CandidateName[]> {
  const {
    target,
    datasetId,
    maxCandidates = 20,
    allowSynthetic = false,
    lengthRange = [2, 5]
  } = config;
  
  const allCandidates: CandidateName[] = [];
  
  if (datasetId) {
    const datasetCandidates = await findDatasetCandidates(
      datasetId,
      target,
      maxCandidates
    );
    allCandidates.push(...datasetCandidates);
  }
  
  if (allowSynthetic) {
    const syntheticCandidates = await findSyntheticCandidates(
      target,
      lengthRange,
      maxCandidates
    );
    allCandidates.push(...syntheticCandidates);
  }
  
  allCandidates.sort((a, b) => a.deviationScore - b.deviationScore);
  
  return allCandidates.slice(0, maxCandidates);
}

export function filterByTargetCriteria(
  candidates: CandidateName[],
  target: TargetBalance
): CandidateName[] {
  return candidates.filter(c => isWithinTarget(c.metrics, target));
}
