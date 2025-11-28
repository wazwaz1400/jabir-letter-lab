export interface GroundTruthRecord {
  id: string;
  name: string;
  systemId: string;
  dominantElementLabel: "fire" | "water" | "air" | "earth";
  expectedHotCold?: number;
  expectedWetDry?: number;
  tags?: string[];
}

export interface ModelPrediction {
  id: string;
  name: string;
  systemId: string;
  dominantElementPred: "fire" | "water" | "air" | "earth";
  hotCold: number;
  wetDry: number;
  distanceFromIdeal: number;
}

export interface ValidationMetrics {
  sampleSize: number;
  accuracy: number;
  perElementPrecision: Record<string, number>;
  perElementRecall: Record<string, number>;
  macroF1: number;
  confusionMatrix: number[][];
  meanAbsErrorHotCold?: number;
  meanAbsErrorWetDry?: number;
}

export interface ValidationRun {
  id: string;
  name: string;
  createdAt: string;
  systemId: string;
  datasetId: string;
  notes?: string;
  metrics: ValidationMetrics;
}

export interface ExperimentKind {
  type: "system_comparison" | "dataset_comparison";
}

export interface ExperimentConfig {
  id: string;
  name: string;
  kind: "system_comparison" | "dataset_comparison";
  description?: string;
  systemIds: string[];
  datasetIds: string[];
  metrics: ("accuracy" | "macroF1" | "distance_mean" | "balance_ratio")[];
  createdAt: string;
}

export interface ExperimentResult {
  configId: string;
  runId: string;
  startedAt: string;
  finishedAt: string;
  perSystemMetrics: Record<string, ValidationMetrics | ExperimentDerivedMetrics>;
  globalNotes: string[];
}

export interface ExperimentDerivedMetrics {
  sampleSize: number;
  distanceMean: number;
  distanceStdDev: number;
  balanceRatio: number;
  elementDistribution: Record<string, number>;
  avgHotCold: number;
  avgWetDry: number;
}

export interface GlobalAnalytics {
  totalAnalyses: number;
  elementDistribution: Record<string, number>;
  distanceHistogram: {
    bucket: string;
    count: number;
    percentage: number;
  }[];
  averageDistance: number;
  mostCommonElement: string;
  balancedPercentage: number;
  perElementStats: Record<string, {
    count: number;
    avgHotCold: number;
    avgWetDry: number;
    avgDistance: number;
  }>;
  timeSeriesData?: {
    date: string;
    avgDistance: number;
    count: number;
  }[];
}
