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

export interface LetterBalanceResponse {
  substance_name: string;
  system: string;
  total_numeric_value: number;
  letter_count: number;
  dominant_element: string;
  nature: Nature;
  element_distribution: Record<string, number>;
  balance_assessment: BalanceAssessment;
  letter_analysis: unknown[];
}

export interface LetterSystemsResponse {
  systems: string[];
}

export interface HealthResponse {
  status: string;
  service: string;
}

export interface AnalysisRequest {
  name: string;
  system: string;
}
