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
  hot_cold: number;
  moist_dry: number;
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
  hot_cold_value: number;
  moist_dry_value: number;
  distance_from_ideal: number;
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
  note?: string;
  links?: string[];
  metadata?: Record<string, unknown>;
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

export interface ResearchProtocolStep {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  view: 'single' | 'cipher' | 'compare' | 'history';
}

export interface ResearchProtocol {
  id: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  steps: ResearchProtocolStep[];
}

export interface ProtocolProgress {
  protocolId: string;
  currentStepIndex: number;
  completedSteps: string[];
  startedAt: string;
  lastActiveAt: string;
}

export interface ResearchSession {
  id: string;
  name: string;
  content: string;
  lastModified: string;
  purpose?: string;
  author?: string;
  context?: string;
  recordIds?: string[];
}

export interface DerivedMetrics {
  balanceIndex: number;
  polarityIndex: number;
  elementVector: {
    Fire: number;
    Water: number;
    Air: number;
    Earth: number;
  };
}

export interface WorkspaceBackup {
  version: string;
  exportedAt: string;
  sessions: ResearchSession[];
  history: AnalysisRecord[];
  hypothesisTags: HypothesisTag[];
  preferences: {
    theme?: string;
    [key: string]: any;
  };
}

export interface ImportResult {
  success: boolean;
  sessionsImported: number;
  recordsImported: number;
  tagsImported: number;
  errors: string[];
}

export interface UserAction {
  id: string;
  timestamp: string;
  type: 'analysis' | 'session_create' | 'session_edit' | 'import' | 'export' | 'protocol_start' | 'protocol_complete';
  description: string;
  metadata?: any;
}

export interface ResearchQueryFilter {
  namePattern?: string;
  systemId?: string;
  dominantElement?: string;
  distanceRange?: [number, number];
  hotColdRange?: [number, number];
  wetDryRange?: [number, number];
  balanceIndexRange?: [number, number];
  tags?: string[];
  createdAfter?: string;
  createdBefore?: string;
}

export interface ResearchQuestion {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn?: string;
  descriptionAr?: string;
  filters: ResearchQueryFilter;
  createdAt: string;
  lastRun?: string;
  resultCount?: number;
}

export interface ConceptNode {
  id: string;
  titleEn: string;
  titleAr: string;
  category: 'element' | 'quality' | 'system' | 'concept' | 'custom';
  descriptionEn?: string;
  descriptionAr?: string;
  relatedNodeIds: string[];
  relatedSubstances: string[];
  relatedTags: string[];
  metadata?: Record<string, any>;
}

export interface KnowledgeMap {
  id: string;
  nameEn: string;
  nameAr: string;
  descriptionEn?: string;
  descriptionAr?: string;
  nodes: ConceptNode[];
  createdAt: string;
  lastModified: string;
}

export interface LearningObjective {
  id: string;
  titleEn: string;
  titleAr: string;
  category: 'basics' | 'elements' | 'qualities' | 'systems' | 'analysis' | 'advanced';
  descriptionEn: string;
  descriptionAr: string;
  requiredActions: {
    type: 'analysis_count' | 'system_used' | 'element_explored' | 'comparison_done' | 'protocol_completed';
    target: number | string;
    current?: number | boolean;
  }[];
  completed: boolean;
  completedAt?: string;
}

export interface LearningProgress {
  objectiveId: string;
  progress: number;
  completed: boolean;
  completedAt?: string;
  milestones: {
    description: string;
    achievedAt: string;
  }[];
}

export interface TeachingModule {
  id: string;
  titleEn: string;
  titleAr: string;
  category: 'tutorial' | 'concept' | 'exercise' | 'reference';
  contentEn: string;
  contentAr: string;
  exercises?: {
    id: string;
    promptEn: string;
    promptAr: string;
    expectedAction: string;
    validationFn?: string;
  }[];
  prerequisites?: string[];
  nextModules?: string[];
}

export interface NameDataset {
  id: string;
  label: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  source?: "manual" | "text_import" | "research_question" | "pipeline_output";
  systemId?: string;
  tags: string[];
  names: string[];
  kind?: "raw" | "groundTruth";
  groundTruthData?: Array<{
    name: string;
    dominantElement: "fire" | "water" | "air" | "earth";
    expectedHotCold?: number;
    expectedWetDry?: number;
  }>;
}
