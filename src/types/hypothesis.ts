export type HypothesisKind =
  | "letter_element_bias"
  | "name_length_vs_distance"
  | "element_mix_vs_balance"
  | "system_difference";

export interface Hypothesis {
  id: string;
  title: string;
  description: string;
  kind: HypothesisKind;
  config: Record<string, unknown>;
  createdAt: string;
  source: "user" | "engine";
}

export interface HypothesisEvaluation {
  hypothesisId: string;
  sampleSize: number;
  supportRatio: number;
  verdict: "supported" | "neutral" | "contradicted";
  notes: string[];
  metrics: Record<string, number>;
}

export interface HypothesisWithEvaluation {
  hypothesis: Hypothesis;
  evaluation?: HypothesisEvaluation;
}
