import type { ExperimentConfig, ExperimentResult, ExperimentDerivedMetrics, ValidationMetrics } from '@/types/validation';
import type { NameDataset, LetterSystem } from '@/types/api';
import { getDatasetById, datasetToGroundTruth } from '@/lib/datasets';
import { analyzeSubstance } from '@/api/jabirClient';
import { computeValidationMetrics } from '@/lib/validationEngine';
import type { ModelPrediction } from '@/types/validation';

function normalizeElement(element: string): "fire" | "water" | "air" | "earth" {
  const lower = element.toLowerCase();
  if (lower.includes("fire") || lower === "نار") return "fire";
  if (lower.includes("water") || lower === "ماء") return "water";
  if (lower.includes("air") || lower === "هواء") return "air";
  if (lower.includes("earth") || lower === "تراب") return "earth";
  return "fire";
}

export async function runExperiment(
  config: ExperimentConfig
): Promise<ExperimentResult> {
  const startedAt = new Date().toISOString();
  const runId = `run-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const perSystemMetrics: Record<string, ValidationMetrics | ExperimentDerivedMetrics> = {};
  const globalNotes: string[] = [];

  for (const systemId of config.systemIds) {
    for (const datasetId of config.datasetIds) {
      const dataset = getDatasetById(datasetId);
      
      if (!dataset) {
        globalNotes.push(`Dataset ${datasetId} not found`);
        continue;
      }

      const key = `${systemId}-${datasetId}`;
      
      if (dataset.kind === "groundTruth" && dataset.groundTruthData) {
        const groundTruth = datasetToGroundTruth(dataset);
        const predictions: ModelPrediction[] = [];

        for (const gt of groundTruth) {
          try {
            const result = await analyzeSubstance(gt.name, systemId);
            predictions.push({
              id: gt.id,
              name: gt.name,
              systemId,
              dominantElementPred: normalizeElement(result.dominant_element),
              hotCold: result.hot_cold_value,
              wetDry: result.moist_dry_value,
              distanceFromIdeal: result.distance_from_ideal,
            });
          } catch (error) {
            globalNotes.push(`Failed to analyze ${gt.name} with ${systemId}: ${error}`);
          }
        }

        if (predictions.length > 0) {
          const metrics = computeValidationMetrics(groundTruth, predictions);
          perSystemMetrics[key] = metrics;
        }
      } else {
        const derivedMetrics = await computeDerivedMetrics(dataset, systemId);
        perSystemMetrics[key] = derivedMetrics;
        
        if (derivedMetrics.sampleSize === 0) {
          globalNotes.push(`No data processed for ${systemId} on ${datasetId}`);
        }
      }
    }
  }

  const finishedAt = new Date().toISOString();

  return {
    configId: config.id,
    runId,
    startedAt,
    finishedAt,
    perSystemMetrics,
    globalNotes,
  };
}

async function computeDerivedMetrics(
  dataset: NameDataset,
  systemId: string
): Promise<ExperimentDerivedMetrics> {
  const distances: number[] = [];
  const hotColdValues: number[] = [];
  const wetDryValues: number[] = [];
  const elementCounts: Record<string, number> = {
    fire: 0,
    water: 0,
    air: 0,
    earth: 0,
  };

  for (const name of dataset.names) {
    try {
      const result = await analyzeSubstance(name, systemId);
      distances.push(result.distance_from_ideal);
      hotColdValues.push(result.hot_cold_value);
      wetDryValues.push(result.moist_dry_value);
      
      const elem = normalizeElement(result.dominant_element);
      elementCounts[elem] = (elementCounts[elem] || 0) + 1;
    } catch (error) {
      continue;
    }
  }

  const sampleSize = distances.length;
  
  if (sampleSize === 0) {
    return {
      sampleSize: 0,
      distanceMean: 0,
      distanceStdDev: 0,
      balanceRatio: 0,
      elementDistribution: {},
      avgHotCold: 0,
      avgWetDry: 0,
    };
  }

  const distanceMean = distances.reduce((a, b) => a + b, 0) / sampleSize;
  const distanceVariance = distances.reduce((sum, d) => sum + Math.pow(d - distanceMean, 2), 0) / sampleSize;
  const distanceStdDev = Math.sqrt(distanceVariance);
  
  const balanceThreshold = 2.0;
  const balancedCount = distances.filter(d => d < balanceThreshold).length;
  const balanceRatio = balancedCount / sampleSize;

  const avgHotCold = hotColdValues.reduce((a, b) => a + b, 0) / sampleSize;
  const avgWetDry = wetDryValues.reduce((a, b) => a + b, 0) / sampleSize;

  return {
    sampleSize,
    distanceMean,
    distanceStdDev,
    balanceRatio,
    elementDistribution: elementCounts,
    avgHotCold,
    avgWetDry,
  };
}

export function buildPublicationTable(
  result: ExperimentResult,
  systems: LetterSystem[]
): string {
  let md = `# Experiment Results\n\n`;
  md += `**Run ID:** ${result.runId}\n`;
  md += `**Started:** ${new Date(result.startedAt).toLocaleString()}\n`;
  md += `**Finished:** ${new Date(result.finishedAt).toLocaleString()}\n\n`;

  md += `## Performance Summary\n\n`;
  md += `| System-Dataset | Sample Size | Accuracy/Balance | Macro F1/Distance |\n`;
  md += `|----------------|-------------|------------------|-------------------|\n`;

  for (const [key, metrics] of Object.entries(result.perSystemMetrics)) {
    if ('accuracy' in metrics) {
      const vm = metrics as ValidationMetrics;
      md += `| ${key} | ${vm.sampleSize} | ${(vm.accuracy * 100).toFixed(1)}% | ${(vm.macroF1 * 100).toFixed(1)}% |\n`;
    } else {
      const dm = metrics as ExperimentDerivedMetrics;
      md += `| ${key} | ${dm.sampleSize} | ${(dm.balanceRatio * 100).toFixed(1)}% | ${dm.distanceMean.toFixed(2)} |\n`;
    }
  }

  if (result.globalNotes.length > 0) {
    md += `\n## Notes\n\n`;
    result.globalNotes.forEach(note => {
      md += `- ${note}\n`;
    });
  }

  return md;
}

export function exportExperimentAsCSV(result: ExperimentResult): string {
  let csv = "System-Dataset,Sample Size,Metric Type,Value1,Value2\n";

  for (const [key, metrics] of Object.entries(result.perSystemMetrics)) {
    if ('accuracy' in metrics) {
      const vm = metrics as ValidationMetrics;
      csv += `${key},${vm.sampleSize},Accuracy,${vm.accuracy.toFixed(4)},${vm.macroF1.toFixed(4)}\n`;
    } else {
      const dm = metrics as ExperimentDerivedMetrics;
      csv += `${key},${dm.sampleSize},Balance,${dm.balanceRatio.toFixed(4)},${dm.distanceMean.toFixed(4)}\n`;
    }
  }

  return csv;
}

const EXPERIMENTS_STORAGE_KEY = "jabir_experiment_configs";
const RESULTS_STORAGE_KEY = "jabir_experiment_results";

export function saveExperimentConfig(config: ExperimentConfig): void {
  const configs = getAllExperimentConfigs();
  const existing = configs.findIndex(c => c.id === config.id);
  
  if (existing >= 0) {
    configs[existing] = config;
  } else {
    configs.push(config);
  }
  
  localStorage.setItem(EXPERIMENTS_STORAGE_KEY, JSON.stringify(configs));
}

export function getAllExperimentConfigs(): ExperimentConfig[] {
  try {
    const stored = localStorage.getItem(EXPERIMENTS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveExperimentResult(result: ExperimentResult): void {
  const results = getAllExperimentResults();
  results.push(result);
  localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(results));
}

export function getAllExperimentResults(): ExperimentResult[] {
  try {
    const stored = localStorage.getItem(RESULTS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function getResultsForConfig(configId: string): ExperimentResult[] {
  return getAllExperimentResults().filter(r => r.configId === configId);
}
