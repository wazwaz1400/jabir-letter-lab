export interface LetterSystem {
  id: string;
  name: string;
  description: string;
}

export interface NatureQuality {
  value: number;
  description: string;
}

export interface Nature {
  hot_cold: NatureQuality;
  wet_dry: NatureQuality;
}

export interface BalanceAssessment {
  status: string;
  quality: string;
  distance_from_ideal: number;
}

export interface LetterAnalysisItem {
  letter: string;
  value: number;
  element: string;
  nature: string;
}

export interface LetterBalanceResponse {
  substance_name: string;
  system: string;
  total_numeric_value: number;
  letter_count: number;
  dominant_element: string;
  nature: Nature;
  element_distribution: Record<string, number>;
  balance_assessment: BalanceAssessment;
  letter_analysis: LetterAnalysisItem[];
  source?: 'live' | 'demo';
}

export interface HealthResponse {
  status: string;
  service: string;
}

export interface AnalysisRequest {
  name: string;
  system: string;
}

export interface ErrorDetail {
  detail: string;
}

export type ElementName = 'Fire' | 'Air' | 'Water' | 'Earth' | string;

export type ErrorType = 'NETWORK_ERROR' | 'TIMEOUT_ERROR' | 'HTTP_ERROR' | 'UNKNOWN_ERROR';

export interface LetterSystemsWithSource {
  systems: LetterSystem[];
  source: 'live' | 'demo';
}

export interface HypothesisTag {
  id: string;
  label: string;
  description?: string;
  color?: string;
}

export interface AnalysisRecord {
  id: string;
  timestamp: string;
  name: string;
  systemId: string;
  result: LetterBalanceResponse;
  source: 'live' | 'demo';
  notes?: string;
  tags?: string[];
  summary?: string;
  hypothesisTags?: string[];
}

export interface CipherWorkspaceRow {
  id: string;
  originalText: string;
  normalizedText: string;
  result?: LetterBalanceResponse;
  status: 'pending' | 'analyzing' | 'complete' | 'error';
  error?: string;
  hypothesisTags?: string[];
}

export interface PatternSummary {
  totalCount: number;
  elementCounts: Record<string, number>;
  mostFrequentElement: string;
  hotColdDistribution: Record<number, number>;
  wetDryDistribution: Record<number, number>;
  averageDistance: number;
  averageHotCold: number;
  averageWetDry: number;
}

export interface Cluster {
  id: string;
  centroid: {
    hotCold: number;
    wetDry: number;
    distance: number;
  };
  members: CipherWorkspaceRow[];
  averageProfile: {
    dominantElement: string;
    hotCold: number;
    wetDry: number;
    distance: number;
  };
}
