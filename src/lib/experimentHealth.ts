import type { AnalysisRecord, NameDataset } from '@/types/api';

export interface HealthSummary {
  score: number;
  label: "low" | "medium" | "high";
  reasons: string[];
}

export function computeExperimentHealth(records: AnalysisRecord[]): HealthSummary {
  if (records.length === 0) {
    return {
      score: 0,
      label: "low",
      reasons: ["No analyses in this experiment"],
    };
  }

  const reasons: string[] = [];
  let score = 100;

  const uniqueNames = new Set(records.map(r => r.name));
  const nameDiversity = uniqueNames.size / records.length;

  if (nameDiversity < 0.5) {
    score -= 15;
    reasons.push("Low name diversity - many repeated names");
  }

  const elementCounts: Record<string, number> = {};
  for (const record of records) {
    const elem = record.result.dominant_element;
    elementCounts[elem] = (elementCounts[elem] || 0) + 1;
  }

  const maxElementCount = Math.max(...Object.values(elementCounts));
  const elementBalance = 1 - (maxElementCount / records.length);

  if (elementBalance < 0.4) {
    score -= 20;
    const dominantElem = Object.keys(elementCounts).find(k => elementCounts[k] === maxElementCount);
    reasons.push(`Imbalanced: ${Math.round((maxElementCount / records.length) * 100)}% are ${dominantElem}`);
  }

  const distances = records.map(r => r.result.distance_from_ideal);
  const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length;
  const variance = distances.reduce((sum, d) => sum + Math.pow(d - avgDistance, 2), 0) / distances.length;
  const stdDev = Math.sqrt(variance);

  if (stdDev < 0.5) {
    score -= 10;
    reasons.push("Low variance in distance values - limited coverage");
  }

  if (records.length < 5) {
    score -= 20;
    reasons.push(`Sample size too small (n=${records.length})`);
  }

  const elementCoverage = Object.keys(elementCounts).length;
  if (elementCoverage < 3) {
    score -= 15;
    reasons.push(`Only ${elementCoverage} elements represented`);
  }

  if (score > 80 && reasons.length === 0) {
    reasons.push("Well-balanced dataset with good diversity");
  }

  const label = score >= 70 ? "high" : score >= 40 ? "medium" : "low";

  return {
    score: Math.max(0, Math.min(100, score)),
    label,
    reasons,
  };
}

export function computeDatasetHealth(dataset: NameDataset, records: AnalysisRecord[]): HealthSummary {
  const datasetRecords = records.filter(r => dataset.names.includes(r.name));
  return computeExperimentHealth(datasetRecords);
}
