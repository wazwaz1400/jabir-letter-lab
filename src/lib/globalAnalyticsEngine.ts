import type { AnalysisRecord } from '@/types/api';
import type { GlobalAnalytics } from '@/types/validation';

function normalizeElement(element: string): string {
  const lower = element.toLowerCase();
  if (lower.includes("fire") || lower === "نار") return "Fire";
  if (lower.includes("water") || lower === "ماء") return "Water";
  if (lower.includes("air") || lower === "هواء") return "Air";
  if (lower.includes("earth") || lower === "تراب") return "Earth";
  return element;
}

export function computeGlobalAnalytics(
  records: AnalysisRecord[],
  options?: {
    systemFilter?: string;
    timeRangeStart?: string;
    timeRangeEnd?: string;
  }
): GlobalAnalytics {
  let filteredRecords = records;

  if (options?.systemFilter) {
    filteredRecords = filteredRecords.filter(r => r.systemId === options.systemFilter);
  }

  if (options?.timeRangeStart) {
    filteredRecords = filteredRecords.filter(r => r.timestamp >= options.timeRangeStart!);
  }

  if (options?.timeRangeEnd) {
    filteredRecords = filteredRecords.filter(r => r.timestamp <= options.timeRangeEnd!);
  }

  if (filteredRecords.length === 0) {
    return {
      totalAnalyses: 0,
      elementDistribution: {},
      distanceHistogram: [],
      averageDistance: 0,
      mostCommonElement: "N/A",
      balancedPercentage: 0,
      perElementStats: {},
    };
  }

  const elementDistribution: Record<string, number> = {};
  const distances: number[] = [];
  const perElementData: Record<string, {
    hotColds: number[];
    wetDrys: number[];
    distances: number[];
  }> = {};

  for (const record of filteredRecords) {
    const element = normalizeElement(record.result.dominant_element);
    elementDistribution[element] = (elementDistribution[element] || 0) + 1;
    
    const distance = record.result.distance_from_ideal;
    distances.push(distance);

    if (!perElementData[element]) {
      perElementData[element] = {
        hotColds: [],
        wetDrys: [],
        distances: [],
      };
    }

    perElementData[element].hotColds.push(record.result.hot_cold_value);
    perElementData[element].wetDrys.push(record.result.moist_dry_value);
    perElementData[element].distances.push(distance);
  }

  const totalAnalyses = filteredRecords.length;
  const averageDistance = distances.reduce((a, b) => a + b, 0) / totalAnalyses;

  const balanceThreshold = 2.0;
  const balancedCount = distances.filter(d => d < balanceThreshold).length;
  const balancedPercentage = (balancedCount / totalAnalyses) * 100;

  const sortedElements = Object.entries(elementDistribution).sort((a, b) => b[1] - a[1]);
  const mostCommonElement = sortedElements.length > 0 ? sortedElements[0][0] : "N/A";

  const distanceHistogram = createDistanceHistogram(distances);

  const perElementStats: Record<string, {
    count: number;
    avgHotCold: number;
    avgWetDry: number;
    avgDistance: number;
  }> = {};

  for (const [element, data] of Object.entries(perElementData)) {
    const count = data.hotColds.length;
    perElementStats[element] = {
      count,
      avgHotCold: data.hotColds.reduce((a, b) => a + b, 0) / count,
      avgWetDry: data.wetDrys.reduce((a, b) => a + b, 0) / count,
      avgDistance: data.distances.reduce((a, b) => a + b, 0) / count,
    };
  }

  const timeSeriesData = createTimeSeriesData(filteredRecords);

  return {
    totalAnalyses,
    elementDistribution,
    distanceHistogram,
    averageDistance,
    mostCommonElement,
    balancedPercentage,
    perElementStats,
    timeSeriesData,
  };
}

function createDistanceHistogram(distances: number[]): Array<{
  bucket: string;
  count: number;
  percentage: number;
}> {
  const buckets = [
    { label: "0-1", min: 0, max: 1 },
    { label: "1-2", min: 1, max: 2 },
    { label: "2-4", min: 2, max: 4 },
    { label: "4+", min: 4, max: Infinity },
  ];

  const total = distances.length;
  
  return buckets.map(bucket => {
    const count = distances.filter(d => d >= bucket.min && d < bucket.max).length;
    return {
      bucket: bucket.label,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    };
  });
}

function createTimeSeriesData(records: AnalysisRecord[]): Array<{
  date: string;
  avgDistance: number;
  count: number;
}> {
  const byDate: Record<string, { distances: number[]; count: number }> = {};

  for (const record of records) {
    const date = record.timestamp.split('T')[0];
    
    if (!byDate[date]) {
      byDate[date] = { distances: [], count: 0 };
    }

    byDate[date].distances.push(record.result.distance_from_ideal);
    byDate[date].count++;
  }

  const result = Object.entries(byDate).map(([date, data]) => ({
    date,
    avgDistance: data.distances.reduce((a, b) => a + b, 0) / data.count,
    count: data.count,
  }));

  result.sort((a, b) => a.date.localeCompare(b.date));

  return result;
}

export function generateAnalyticsSummary(analytics: GlobalAnalytics): string[] {
  const summary: string[] = [];

  summary.push(`Total analyses: ${analytics.totalAnalyses}`);
  summary.push(`Average distance from ideal: ${analytics.averageDistance.toFixed(2)}`);
  summary.push(`Most common element: ${analytics.mostCommonElement}`);
  summary.push(`Balanced substances (distance < 2.0): ${analytics.balancedPercentage.toFixed(1)}%`);

  const topElements = Object.entries(analytics.elementDistribution)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  if (topElements.length > 0) {
    summary.push(`Element distribution:`);
    topElements.forEach(([elem, count]) => {
      const pct = ((count / analytics.totalAnalyses) * 100).toFixed(1);
      summary.push(`  - ${elem}: ${count} (${pct}%)`);
    });
  }

  return summary;
}
