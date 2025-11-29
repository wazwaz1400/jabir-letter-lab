import type { CorpusItem, CorpusSummary } from './corpusExplorerEngine';
import { analyzeCorpus } from './corpusExplorerEngine';

export interface DatasetDiagnostics {
  datasetId: string;
  systemId: string;
  size: number;
  coverage: {
    lettersUsed: number;
    lettersMissing: string[];
    averageLength: number;
  };
  skewness: {
    hotColdSkew: number;
    wetDrySkew: number;
  };
  outliers: {
    count: number;
    exampleIds: string[];
  };
  qualityScore: number;
  flags: string[];
}

export interface DiagnosticsConfig {
  datasetId: string;
  systemId: string;
}

const STANDARD_ARABIC_ALPHABET = [
  'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض',
  'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'
];

function extractAllLetters(text: string): Set<string> {
  const arabicLetterRegex = /[\u0621-\u064A]/g;
  const matches = text.match(arabicLetterRegex);
  return new Set(matches || []);
}

function calculateSkewness(values: number[]): number {
  if (values.length < 3) return 0;

  const n = values.length;
  const mean = values.reduce((sum, val) => sum + val, 0) / n;
  
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
  const stdDev = Math.sqrt(variance);

  if (stdDev === 0) return 0;

  const skewness = values.reduce((sum, val) => sum + Math.pow((val - mean) / stdDev, 3), 0) / n;

  return skewness;
}

function identifyOutliers(values: number[], threshold: number = 2.5): number[] {
  if (values.length < 3) return [];

  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);

  if (stdDev === 0) return [];

  return values
    .map((val, idx) => ({ val, idx, zScore: Math.abs((val - mean) / stdDev) }))
    .filter(item => item.zScore > threshold)
    .map(item => item.idx);
}

function calculateQualityScore(diagnostics: Omit<DatasetDiagnostics, 'qualityScore' | 'flags'>): number {
  let score = 0;

  const sizeWeight = 30;
  if (diagnostics.size >= 500) score += sizeWeight;
  else if (diagnostics.size >= 200) score += sizeWeight * 0.8;
  else if (diagnostics.size >= 100) score += sizeWeight * 0.6;
  else if (diagnostics.size >= 50) score += sizeWeight * 0.4;
  else score += sizeWeight * 0.2;

  const coverageWeight = 25;
  const coverageRatio = diagnostics.coverage.lettersUsed / STANDARD_ARABIC_ALPHABET.length;
  score += coverageWeight * coverageRatio;

  const skewnessWeight = 25;
  const maxAcceptableSkew = 1.5;
  const avgSkew = (Math.abs(diagnostics.skewness.hotColdSkew) + Math.abs(diagnostics.skewness.wetDrySkew)) / 2;
  const skewPenalty = Math.min(avgSkew / maxAcceptableSkew, 1);
  score += skewnessWeight * (1 - skewPenalty);

  const outlierWeight = 20;
  const outlierRatio = diagnostics.outliers.count / diagnostics.size;
  const maxAcceptableOutlierRatio = 0.1;
  const outlierPenalty = Math.min(outlierRatio / maxAcceptableOutlierRatio, 1);
  score += outlierWeight * (1 - outlierPenalty);

  return Math.round(Math.max(0, Math.min(100, score)));
}

function generateFlags(diagnostics: Omit<DatasetDiagnostics, 'qualityScore' | 'flags'>): string[] {
  const flags: string[] = [];

  if (diagnostics.size < 50) {
    flags.push(`Dataset is very small (${diagnostics.size} items); conclusions may be highly unstable.`);
  } else if (diagnostics.size < 100) {
    flags.push(`Dataset is small (${diagnostics.size} items); consider expanding for more robust analysis.`);
  }

  if (diagnostics.coverage.lettersMissing.length > 10) {
    const missingStr = diagnostics.coverage.lettersMissing.slice(0, 5).join(', ');
    flags.push(`Many letters are missing (${diagnostics.coverage.lettersMissing.length} total): ${missingStr}...`);
  } else if (diagnostics.coverage.lettersMissing.length > 0) {
    flags.push(`Some letters are missing: ${diagnostics.coverage.lettersMissing.join(', ')}`);
  }

  if (Math.abs(diagnostics.skewness.hotColdSkew) > 1.5) {
    const direction = diagnostics.skewness.hotColdSkew > 0 ? 'hot' : 'cold';
    flags.push(`Hot/Cold distribution is highly skewed toward ${direction} (skew: ${diagnostics.skewness.hotColdSkew.toFixed(2)}).`);
  }

  if (Math.abs(diagnostics.skewness.wetDrySkew) > 1.5) {
    const direction = diagnostics.skewness.wetDrySkew > 0 ? 'wet' : 'dry';
    flags.push(`Wet/Dry distribution is highly skewed toward ${direction} (skew: ${diagnostics.skewness.wetDrySkew.toFixed(2)}).`);
  }

  const outlierPercentage = (diagnostics.outliers.count / diagnostics.size) * 100;
  if (outlierPercentage > 15) {
    flags.push(`High number of outliers (${diagnostics.outliers.count}, ${outlierPercentage.toFixed(1)}%); review data quality.`);
  } else if (outlierPercentage > 10) {
    flags.push(`Notable outliers present (${diagnostics.outliers.count}, ${outlierPercentage.toFixed(1)}%).`);
  }

  if (diagnostics.coverage.averageLength < 3) {
    flags.push(`Average name length is very short (${diagnostics.coverage.averageLength.toFixed(1)} letters); limited analytical depth.`);
  }

  if (flags.length === 0) {
    flags.push('Dataset quality appears good with no major concerns detected.');
  }

  return flags;
}

export async function runDatasetDiagnostics(config: DiagnosticsConfig): Promise<DatasetDiagnostics> {
  const corpusSummary: CorpusSummary = await analyzeCorpus({
    datasetId: config.datasetId,
    systemId: config.systemId,
  });

  const allLettersUsed = new Set<string>();
  corpusSummary.letterStats.forEach(stat => allLettersUsed.add(stat.letter));

  const lettersMissing = STANDARD_ARABIC_ALPHABET.filter(letter => !allLettersUsed.has(letter));

  const hotColdSkew = calculateSkewness(corpusSummary.histogram.hotColdBuckets);
  const wetDrySkew = calculateSkewness(corpusSummary.histogram.wetDryBuckets);

  const distanceBuckets = corpusSummary.histogram.distanceBuckets;
  const totalItems = distanceBuckets.reduce((sum, count) => sum + count, 0);
  const highPercentileThreshold = Math.floor(totalItems * 0.95);
  
  let cumulativeCount = 0;
  let outlierThresholdBucket = distanceBuckets.length - 1;
  for (let i = 0; i < distanceBuckets.length; i++) {
    cumulativeCount += distanceBuckets[i];
    if (cumulativeCount >= highPercentileThreshold) {
      outlierThresholdBucket = i + 1;
      break;
    }
  }

  let outlierCount = 0;
  for (let i = outlierThresholdBucket; i < distanceBuckets.length; i++) {
    outlierCount += distanceBuckets[i];
  }

  const exampleIds: string[] = [];

  const diagnosticsData = {
    datasetId: config.datasetId,
    systemId: config.systemId,
    size: corpusSummary.size,
    coverage: {
      lettersUsed: allLettersUsed.size,
      lettersMissing,
      averageLength: corpusSummary.size > 0 
        ? corpusSummary.letterStats.reduce((sum, stat) => sum + stat.count, 0) / corpusSummary.size
        : 0,
    },
    skewness: {
      hotColdSkew,
      wetDrySkew,
    },
    outliers: {
      count: outlierCount,
      exampleIds,
    },
  };

  const qualityScore = calculateQualityScore(diagnosticsData);
  const flags = generateFlags(diagnosticsData);

  return {
    ...diagnosticsData,
    qualityScore,
    flags,
  };
}

export function getQualityLevel(score: number): 'Low' | 'Medium' | 'High' {
  if (score >= 70) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}

export function getQualityColor(level: 'Low' | 'Medium' | 'High'): string {
  switch (level) {
    case 'High': return 'text-green-600 dark:text-green-400';
    case 'Medium': return 'text-yellow-600 dark:text-yellow-400';
    case 'Low': return 'text-red-600 dark:text-red-400';
  }
}
