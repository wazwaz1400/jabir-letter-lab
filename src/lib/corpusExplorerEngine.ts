import type { LetterBalanceResponse } from '@/types/api';
import { analyzeSubstance } from '@/api/jabirClient';
import { getDatasetById } from './datasets';

export interface CorpusItem {
  id: string;
  text: string;
  systemId: string;
  metrics: {
    hotCold: number;
    wetDry: number;
    distanceFromIdeal: number;
  };
}

export interface LetterStat {
  letter: string;
  count: number;
  meanHotCold: number;
  meanWetDry: number;
}

export interface CorpusSummary {
  datasetId: string;
  size: number;
  overall: {
    meanHotCold: number;
    meanWetDry: number;
    meanDistanceFromIdeal: number;
  };
  histogram: {
    hotColdBuckets: number[];
    wetDryBuckets: number[];
    distanceBuckets: number[];
  };
  letterStats: LetterStat[];
}

export interface CorpusConfig {
  datasetId: string;
  systemId: string;
  maxItems?: number;
}

const DEFAULT_MAX_ITEMS = 2000;
const BUCKET_COUNT = 10;

function createBuckets(values: number[], min: number, max: number, bucketCount: number): number[] {
  const buckets = new Array(bucketCount).fill(0);
  const range = max - min;
  const bucketSize = range / bucketCount;

  if (bucketSize === 0) {
    buckets[0] = values.length;
    return buckets;
  }

  for (const value of values) {
    let bucketIndex = Math.floor((value - min) / bucketSize);
    if (bucketIndex >= bucketCount) bucketIndex = bucketCount - 1;
    if (bucketIndex < 0) bucketIndex = 0;
    buckets[bucketIndex]++;
  }

  return buckets;
}

function extractLetters(text: string): string[] {
  const arabicLetterRegex = /[\u0621-\u064A]/g;
  const matches = text.match(arabicLetterRegex);
  return matches || [];
}

function calculateLetterStats(items: CorpusItem[]): LetterStat[] {
  const letterMap = new Map<string, { count: number; hotColdSum: number; wetDrySum: number }>();

  for (const item of items) {
    const letters = extractLetters(item.text);
    const uniqueLetters = Array.from(new Set(letters));

    for (const letter of uniqueLetters) {
      const existing = letterMap.get(letter);
      if (existing) {
        existing.count++;
        existing.hotColdSum += item.metrics.hotCold;
        existing.wetDrySum += item.metrics.wetDry;
      } else {
        letterMap.set(letter, {
          count: 1,
          hotColdSum: item.metrics.hotCold,
          wetDrySum: item.metrics.wetDry,
        });
      }
    }
  }

  const stats: LetterStat[] = [];
  for (const [letter, data] of letterMap.entries()) {
    stats.push({
      letter,
      count: data.count,
      meanHotCold: data.hotColdSum / data.count,
      meanWetDry: data.wetDrySum / data.count,
    });
  }

  stats.sort((a, b) => b.count - a.count);

  return stats;
}

export async function analyzeCorpus(config: CorpusConfig): Promise<CorpusSummary> {
  const { datasetId, systemId, maxItems = DEFAULT_MAX_ITEMS } = config;

  const dataset = getDatasetById(datasetId);
  if (!dataset) {
    throw new Error(`Dataset not found: ${datasetId}`);
  }

  const namesToAnalyze = dataset.names.slice(0, maxItems);
  const items: CorpusItem[] = [];

  for (const name of namesToAnalyze) {
    try {
      const result: LetterBalanceResponse = await analyzeSubstance(name, systemId);
      items.push({
        id: `${datasetId}-${name}`,
        text: name,
        systemId,
        metrics: {
          hotCold: result.hot_cold_value,
          wetDry: result.moist_dry_value,
          distanceFromIdeal: result.distance_from_ideal,
        },
      });
    } catch (error) {
      console.warn(`Failed to analyze "${name}":`, error);
    }
  }

  if (items.length === 0) {
    throw new Error('No items were successfully analyzed');
  }

  const hotColdValues = items.map(i => i.metrics.hotCold);
  const wetDryValues = items.map(i => i.metrics.wetDry);
  const distanceValues = items.map(i => i.metrics.distanceFromIdeal);

  const sumHotCold = hotColdValues.reduce((sum, val) => sum + val, 0);
  const sumWetDry = wetDryValues.reduce((sum, val) => sum + val, 0);
  const sumDistance = distanceValues.reduce((sum, val) => sum + val, 0);

  const meanHotCold = sumHotCold / items.length;
  const meanWetDry = sumWetDry / items.length;
  const meanDistanceFromIdeal = sumDistance / items.length;

  const hotColdBuckets = createBuckets(hotColdValues, -4, 4, BUCKET_COUNT);
  const wetDryBuckets = createBuckets(wetDryValues, -4, 4, BUCKET_COUNT);
  const distanceBuckets = createBuckets(distanceValues, 0, Math.max(...distanceValues), BUCKET_COUNT);

  const letterStats = calculateLetterStats(items);

  return {
    datasetId,
    size: items.length,
    overall: {
      meanHotCold,
      meanWetDry,
      meanDistanceFromIdeal,
    },
    histogram: {
      hotColdBuckets,
      wetDryBuckets,
      distanceBuckets,
    },
    letterStats,
  };
}

export function getLetterTendencies(letterStats: LetterStat[]): {
  hotTendency: LetterStat[];
  coldTendency: LetterStat[];
  wetTendency: LetterStat[];
  dryTendency: LetterStat[];
} {
  const sorted = [...letterStats];

  const hotTendency = sorted.filter(s => s.meanHotCold > 0).sort((a, b) => b.meanHotCold - a.meanHotCold).slice(0, 10);
  const coldTendency = sorted.filter(s => s.meanHotCold < 0).sort((a, b) => a.meanHotCold - b.meanHotCold).slice(0, 10);
  const wetTendency = sorted.filter(s => s.meanWetDry > 0).sort((a, b) => b.meanWetDry - a.meanWetDry).slice(0, 10);
  const dryTendency = sorted.filter(s => s.meanWetDry < 0).sort((a, b) => a.meanWetDry - b.meanWetDry).slice(0, 10);

  return { hotTendency, coldTendency, wetTendency, dryTendency };
}
