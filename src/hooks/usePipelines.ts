import { useKV } from '@github/spark/hooks';
import type { ResearchPipeline, PipelineExecution } from '@/lib/researchPipelines';

export function usePipelines() {
  const [pipelines, setPipelines] = useKV<ResearchPipeline[]>('research-pipelines', []);
  const [executions, setExecutions] = useKV<PipelineExecution[]>('pipeline-executions', []);

  const addPipeline = (pipeline: ResearchPipeline) => {
    setPipelines(current => [...(current || []), pipeline]);
  };

  const updatePipeline = (id: string, updates: Partial<ResearchPipeline>) => {
    setPipelines(current =>
      (current || []).map(p => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p))
    );
  };

  const deletePipeline = (id: string) => {
    setPipelines(current => (current || []).filter(p => p.id !== id));
  };

  const getPipeline = (id: string) => {
    return (pipelines || []).find(p => p.id === id);
  };

  const addExecution = (execution: PipelineExecution) => {
    setExecutions(current => [execution, ...(current || [])].slice(0, 50));
  };

  const updateExecution = (id: string, updates: Partial<PipelineExecution>) => {
    setExecutions(current =>
      (current || []).map(e => (e.id === id ? { ...e, ...updates } : e))
    );
  };

  const getExecutionsForPipeline = (pipelineId: string) => {
    return (executions || []).filter(e => e.pipelineId === pipelineId);
  };

  return {
    pipelines: pipelines || [],
    executions: executions || [],
    addPipeline,
    updatePipeline,
    deletePipeline,
    getPipeline,
    addExecution,
    updateExecution,
    getExecutionsForPipeline,
  };
}
