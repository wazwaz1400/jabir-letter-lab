import { analyzeSubstance } from '@/api/jabirClient';
import { getDatasetById } from './datasets';

export interface SystemScore {
  systemId: string;
  meanDistanceFromIdeal: number;
  stdDistanceFromIdeal: number;
  sampleSize: number;
}

export interface ReliabilityResult {
  datasetId: string;
  systems: SystemScore[];
  agreementIndex: number;
  remarks: string[];
}

export interface ReliabilityConfig {
  datasetId: string;
  systemIds: string[];
}

function calculateMean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

function calculateStdDev(values: number[], mean: number): number {
  if (values.length === 0) return 0;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  return Math.sqrt(variance);
}

function calculateSpearmanCorrelation(ranks1: number[], ranks2: number[]): number {
  if (ranks1.length !== ranks2.length || ranks1.length === 0) return 0;
  
  const n = ranks1.length;
  let sumD2 = 0;
  
  for (let i = 0; i < n; i++) {
    const d = ranks1[i] - ranks2[i];
    sumD2 += d * d;
  }
  
  return 1 - (6 * sumD2) / (n * (n * n - 1));
}

function rankValues(values: number[]): number[] {
  const indexed = values.map((value, index) => ({ value, index }));
  indexed.sort((a, b) => a.value - b.value);
  
  const ranks = new Array(values.length);
  for (let i = 0; i < indexed.length; i++) {
    ranks[indexed[i].index] = i + 1;
  }
  
  return ranks;
}

export async function evaluateReliability(
  config: ReliabilityConfig
): Promise<ReliabilityResult> {
  const { datasetId, systemIds } = config;
  
  const dataset = getDatasetById(datasetId);
  if (!dataset) {
    throw new Error(`Dataset not found: ${datasetId}`);
  }
  
  if (systemIds.length === 0) {
    throw new Error('At least one system must be specified');
  }
  
  const names = dataset.names;
  if (names.length === 0) {
    return {
      datasetId,
      systems: [],
      agreementIndex: 0,
      remarks: ['Dataset contains no names']
    };
  }
  
  const systemScores: SystemScore[] = [];
  const systemDistances: Map<string, number[]> = new Map();
  
  for (const systemId of systemIds) {
    const distances: number[] = [];
    
    for (const name of names) {
      try {
        const result = await analyzeSubstance(name, systemId);
        distances.push(result.distance_from_ideal);
      } catch (error) {
        console.warn(`Failed to analyze ${name} with system ${systemId}:`, error);
      }
    }
    
    if (distances.length > 0) {
      const mean = calculateMean(distances);
      const std = calculateStdDev(distances, mean);
      
      systemScores.push({
        systemId,
        meanDistanceFromIdeal: mean,
        stdDistanceFromIdeal: std,
        sampleSize: distances.length
      });
      
      systemDistances.set(systemId, distances);
    }
  }
  
  let agreementIndex = 0;
  if (systemIds.length >= 2 && systemDistances.size >= 2) {
    const systemIdArray = Array.from(systemDistances.keys());
    const allCorrelations: number[] = [];
    
    for (let i = 0; i < systemIdArray.length; i++) {
      for (let j = i + 1; j < systemIdArray.length; j++) {
        const system1 = systemIdArray[i];
        const system2 = systemIdArray[j];
        
        const distances1 = systemDistances.get(system1)!;
        const distances2 = systemDistances.get(system2)!;
        
        const minLength = Math.min(distances1.length, distances2.length);
        const trimmed1 = distances1.slice(0, minLength);
        const trimmed2 = distances2.slice(0, minLength);
        
        const ranks1 = rankValues(trimmed1);
        const ranks2 = rankValues(trimmed2);
        
        const correlation = calculateSpearmanCorrelation(ranks1, ranks2);
        allCorrelations.push(correlation);
      }
    }
    
    if (allCorrelations.length > 0) {
      agreementIndex = calculateMean(allCorrelations);
      agreementIndex = Math.max(0, Math.min(1, agreementIndex));
    }
  }
  
  const remarks = generateRemarks(systemScores, agreementIndex);
  
  return {
    datasetId,
    systems: systemScores,
    agreementIndex,
    remarks
  };
}

function generateRemarks(systemScores: SystemScore[], agreementIndex: number): string[] {
  const remarks: string[] = [];
  
  if (systemScores.length === 0) {
    remarks.push('No system data available for analysis.');
    return remarks;
  }
  
  if (systemScores.length === 1) {
    const score = systemScores[0];
    remarks.push(`Single system analysis: Mean distance = ${score.meanDistanceFromIdeal.toFixed(3)}, Std Dev = ${score.stdDistanceFromIdeal.toFixed(3)}`);
    
    if (score.stdDistanceFromIdeal > score.meanDistanceFromIdeal * 0.5) {
      remarks.push('High variability detected; results span a wide range of balance values.');
    } else {
      remarks.push('Low variability; results are relatively consistent across the dataset.');
    }
    
    return remarks;
  }
  
  if (agreementIndex > 0.8) {
    remarks.push(`High agreement between systems (index = ${agreementIndex.toFixed(3)}). Systems rank substances similarly.`);
  } else if (agreementIndex > 0.5) {
    remarks.push(`Moderate agreement between systems (index = ${agreementIndex.toFixed(3)}). Some differences in ranking detected.`);
  } else if (agreementIndex > 0.2) {
    remarks.push(`Low agreement between systems (index = ${agreementIndex.toFixed(3)}). Systems produce notably different rankings.`);
  } else {
    remarks.push(`Very low agreement between systems (index = ${agreementIndex.toFixed(3)}). Systems yield divergent results.`);
  }
  
  const maxStd = Math.max(...systemScores.map(s => s.stdDistanceFromIdeal));
  const minStd = Math.min(...systemScores.map(s => s.stdDistanceFromIdeal));
  
  if (maxStd > minStd * 2) {
    const extremeSystem = systemScores.find(s => s.stdDistanceFromIdeal === maxStd);
    if (extremeSystem) {
      remarks.push(`System '${extremeSystem.systemId}' shows higher variability (std = ${extremeSystem.stdDistanceFromIdeal.toFixed(3)}) compared to others.`);
    }
  }
  
  const overallMean = calculateMean(systemScores.map(s => s.meanDistanceFromIdeal));
  remarks.push(`Overall mean distance across systems: ${overallMean.toFixed(3)}`);
  
  return remarks;
}
