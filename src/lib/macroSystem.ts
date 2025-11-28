import type { AnalysisRecord } from '@/types/api';
import { v4 as uuidv4 } from 'uuid';

export type MacroActionType =
  | 'analyze'
  | 'tag'
  | 'set_notes'
  | 'export'
  | 'filter'
  | 'transform'
  | 'aggregate';

export interface MacroAction {
  id: string;
  type: MacroActionType;
  description: string;
  config: Record<string, unknown>;
}

export interface Macro {
  id: string;
  name: string;
  description?: string;
  actions: MacroAction[];
  createdAt: string;
  updatedAt: string;
  tags?: string[];
  runCount: number;
  lastRun?: string;
}

export interface MacroExecution {
  id: string;
  macroId: string;
  startedAt: string;
  completedAt?: string;
  status: 'running' | 'completed' | 'failed';
  actionResults: MacroActionResult[];
  error?: string;
}

export interface MacroActionResult {
  actionId: string;
  status: 'pending' | 'completed' | 'failed';
  output?: any;
  error?: string;
}

export function createMacro(
  name: string,
  actions: MacroAction[] = [],
  description?: string
): Macro {
  return {
    id: uuidv4(),
    name,
    description,
    actions,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: [],
    runCount: 0,
  };
}

export function createMacroAction(
  type: MacroActionType,
  description: string,
  config: Record<string, unknown> = {}
): MacroAction {
  return {
    id: uuidv4(),
    type,
    description,
    config,
  };
}

export function validateMacro(macro: Macro): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!macro.name || macro.name.trim() === '') {
    errors.push('Macro name is required');
  }

  if (macro.actions.length === 0) {
    errors.push('Macro must have at least one action');
  }

  macro.actions.forEach((action, index) => {
    const actionValidation = validateMacroAction(action);
    if (!actionValidation.valid) {
      errors.push(`Action ${index + 1}: ${actionValidation.error}`);
    }
  });

  return { valid: errors.length === 0, errors };
}

export function validateMacroAction(action: MacroAction): { valid: boolean; error?: string } {
  switch (action.type) {
    case 'analyze':
      if (!action.config.names && !action.config.namePattern) {
        return { valid: false, error: 'Analyze requires names or namePattern' };
      }
      if (!action.config.systemId) {
        return { valid: false, error: 'Analyze requires systemId' };
      }
      break;
    case 'tag':
      if (!Array.isArray(action.config.tags) || action.config.tags.length === 0) {
        return { valid: false, error: 'Tag requires tags array' };
      }
      break;
    case 'set_notes':
      if (typeof action.config.note !== 'string') {
        return { valid: false, error: 'Set notes requires note string' };
      }
      break;
    case 'export':
      if (!action.config.format || !['json', 'csv', 'markdown'].includes(action.config.format as string)) {
        return { valid: false, error: 'Export requires valid format' };
      }
      break;
    case 'filter':
      if (!action.config.criteria) {
        return { valid: false, error: 'Filter requires criteria' };
      }
      break;
  }

  return { valid: true };
}

export function duplicateMacro(macro: Macro): Macro {
  return {
    ...macro,
    id: uuidv4(),
    name: `${macro.name} (Copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    actions: macro.actions.map(action => ({ ...action, id: uuidv4() })),
    runCount: 0,
    lastRun: undefined,
  };
}

export const MACRO_TEMPLATES: Macro[] = [
  {
    id: 'template-quick-tag',
    name: 'Quick Tag Workflow',
    description: 'Analyze and tag a list of substances',
    actions: [
      createMacroAction('analyze', 'Analyze substance list', {
        names: [],
        systemId: 'outer',
      }),
      createMacroAction('tag', 'Apply tags', {
        tags: ['workflow'],
      }),
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: ['template'],
    runCount: 0,
  },
  {
    id: 'template-filter-export',
    name: 'Filter and Export',
    description: 'Filter records by criteria and export',
    actions: [
      createMacroAction('filter', 'Filter by element', {
        criteria: {
          dominantElement: 'Fire',
        },
      }),
      createMacroAction('export', 'Export filtered results', {
        format: 'json',
      }),
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: ['template'],
    runCount: 0,
  },
];

export function getMacroActionTypeLabel(type: MacroActionType): string {
  const labels: Record<MacroActionType, string> = {
    analyze: 'Analyze Substances',
    tag: 'Apply Tags',
    set_notes: 'Set Notes',
    export: 'Export Data',
    filter: 'Filter Records',
    transform: 'Transform Data',
    aggregate: 'Aggregate Results',
  };
  return labels[type] || type;
}

export function createMacroExecution(macroId: string): MacroExecution {
  return {
    id: uuidv4(),
    macroId,
    startedAt: new Date().toISOString(),
    status: 'running',
    actionResults: [],
  };
}

export function applyFilterAction(
  records: AnalysisRecord[],
  criteria: Record<string, any>
): AnalysisRecord[] {
  return records.filter(record => {
    if (criteria.dominantElement && record.result.dominant_element !== criteria.dominantElement) {
      return false;
    }
    if (criteria.minDistance !== undefined && 
        record.result.balance_assessment.distance_from_ideal < criteria.minDistance) {
      return false;
    }
    if (criteria.maxDistance !== undefined && 
        record.result.balance_assessment.distance_from_ideal > criteria.maxDistance) {
      return false;
    }
    if (criteria.tags && Array.isArray(criteria.tags)) {
      const recordTags = record.tags || [];
      if (!criteria.tags.some((tag: string) => recordTags.includes(tag))) {
        return false;
      }
    }
    return true;
  });
}
