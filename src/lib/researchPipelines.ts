import type { AnalysisRecord, LetterSystem } from '@/types/api';
import { v4 as uuidv4 } from 'uuid';

export type PipelineStepType =
  | 'single_analysis'
  | 'batch_analysis'
  | 'cluster'
  | 'insight_scan'
  | 'save_to_question'
  | 'tag_results'
  | 'export_snapshot'
  | 'compare'
  | 'apply_macro'
  | 'sensitivity_test';

export interface PipelineStepConfig {
  id: string;
  type: PipelineStepType;
  name: string;
  description?: string;
  config: Record<string, unknown>;
}

export interface ResearchPipeline {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  steps: PipelineStepConfig[];
  tags?: string[];
}

export interface PipelineExecution {
  id: string;
  pipelineId: string;
  startedAt: string;
  completedAt?: string;
  status: 'running' | 'completed' | 'failed' | 'paused';
  currentStepIndex: number;
  stepResults: PipelineStepResult[];
  error?: string;
}

export interface PipelineStepResult {
  stepId: string;
  startedAt: string;
  completedAt?: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  output?: any;
  error?: string;
  recordIds?: string[];
}

export function createPipeline(
  title: string,
  description?: string,
  steps: PipelineStepConfig[] = []
): ResearchPipeline {
  return {
    id: uuidv4(),
    title,
    description,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    steps,
    tags: [],
  };
}

export function createPipelineStep(
  type: PipelineStepType,
  name: string,
  config: Record<string, unknown> = {},
  description?: string
): PipelineStepConfig {
  return {
    id: uuidv4(),
    type,
    name,
    description,
    config,
  };
}

export function validatePipelineStep(step: PipelineStepConfig): { valid: boolean; error?: string } {
  switch (step.type) {
    case 'single_analysis':
      if (!step.config.name || !step.config.systemId) {
        return { valid: false, error: 'Single analysis requires name and systemId' };
      }
      break;
    case 'batch_analysis':
      if (!Array.isArray(step.config.names) || !step.config.systemId) {
        return { valid: false, error: 'Batch analysis requires names array and systemId' };
      }
      break;
    case 'cluster':
      if (typeof step.config.clusterCount !== 'number' || step.config.clusterCount < 2) {
        return { valid: false, error: 'Cluster requires clusterCount >= 2' };
      }
      break;
    case 'compare':
      if (!Array.isArray(step.config.recordIds) || step.config.recordIds.length < 2) {
        return { valid: false, error: 'Compare requires at least 2 record IDs' };
      }
      break;
    case 'tag_results':
      if (!Array.isArray(step.config.tags) || step.config.tags.length === 0) {
        return { valid: false, error: 'Tag results requires tags array' };
      }
      break;
    case 'export_snapshot':
      if (!step.config.format || !['json', 'csv', 'markdown'].includes(step.config.format as string)) {
        return { valid: false, error: 'Export requires valid format (json, csv, or markdown)' };
      }
      break;
  }
  
  return { valid: true };
}

export function duplicatePipeline(pipeline: ResearchPipeline): ResearchPipeline {
  return {
    ...pipeline,
    id: uuidv4(),
    title: `${pipeline.title} (Copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    steps: pipeline.steps.map(step => ({ ...step, id: uuidv4() })),
  };
}

export const PIPELINE_TEMPLATES: ResearchPipeline[] = [
  {
    id: 'template-element-survey',
    title: 'Elemental Survey',
    description: 'Batch analyze multiple substances and cluster by elemental properties',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    steps: [
      createPipelineStep('batch_analysis', 'Analyze Substance List', {
        names: [],
        systemId: 'outer',
      }, 'Run analysis on a list of substance names'),
      createPipelineStep('cluster', 'Cluster by Properties', {
        clusterCount: 3,
        method: 'element',
      }, 'Group results into 3 clusters by elemental balance'),
      createPipelineStep('insight_scan', 'Generate Insights', {
        minConfidence: 0.6,
      }, 'Extract patterns and insights from clustered data'),
      createPipelineStep('tag_results', 'Tag Results', {
        tags: ['elemental-survey'],
      }, 'Tag all results with survey identifier'),
    ],
    tags: ['template', 'survey'],
  },
  {
    id: 'template-comparative-study',
    title: 'Comparative Study',
    description: 'Compare specific substances across multiple dimensions',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    steps: [
      createPipelineStep('batch_analysis', 'Analyze Target Substances', {
        names: [],
        systemId: 'outer',
      }),
      createPipelineStep('compare', 'Multi-dimensional Comparison', {
        recordIds: [],
        dimensions: ['element', 'nature', 'balance'],
      }),
      createPipelineStep('export_snapshot', 'Export Results', {
        format: 'json',
        includeMetadata: true,
      }),
    ],
    tags: ['template', 'comparison'],
  },
];

export function getPipelineStepTypeLabel(type: PipelineStepType): string {
  const labels: Record<PipelineStepType, string> = {
    single_analysis: 'Single Analysis',
    batch_analysis: 'Batch Analysis',
    cluster: 'Cluster Analysis',
    insight_scan: 'Insight Scan',
    save_to_question: 'Save to Research Question',
    tag_results: 'Tag Results',
    export_snapshot: 'Export Snapshot',
    compare: 'Comparison',
    apply_macro: 'Apply Macro',
    sensitivity_test: 'Sensitivity Test',
  };
  return labels[type] || type;
}

export function createExecution(pipelineId: string): PipelineExecution {
  return {
    id: uuidv4(),
    pipelineId,
    startedAt: new Date().toISOString(),
    status: 'running',
    currentStepIndex: 0,
    stepResults: [],
  };
}
