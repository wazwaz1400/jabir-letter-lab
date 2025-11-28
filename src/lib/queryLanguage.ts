import type { AnalysisRecord } from '@/types/api';

export type QueryField = 'dominant' | 'element' | 'distance' | 'system' | 'letter' | 'tag' | 'name';
export type QueryOp = 'eq' | 'lt' | 'gt' | 'lte' | 'gte' | 'contains';

export interface QueryClause {
  field: QueryField;
  op: QueryOp;
  value: string | number;
}

export interface ParsedQuery {
  clauses: QueryClause[];
  errors: string[];
}

const FIELD_ALIASES: Record<string, QueryField> = {
  'dominant': 'dominant',
  'dom': 'dominant',
  'element': 'element',
  'elem': 'element',
  'el': 'element',
  'distance': 'distance',
  'dist': 'distance',
  'd': 'distance',
  'system': 'system',
  'sys': 'system',
  'letter': 'letter',
  'let': 'letter',
  'l': 'letter',
  'tag': 'tag',
  'name': 'name',
};

const OPERATORS: Record<string, QueryOp> = {
  ':': 'eq',
  '=': 'eq',
  '<': 'lt',
  '>': 'gt',
  '<=': 'lte',
  '>=': 'gte',
  '~': 'contains',
};

export function parseQuery(queryString: string): ParsedQuery {
  const clauses: QueryClause[] = [];
  const errors: string[] = [];

  if (!queryString.trim()) {
    return { clauses, errors };
  }

  const tokens = queryString.trim().split(/\s+/);

  for (const token of tokens) {
    const match = token.match(/^([a-z_]+)([:=<>~]+)(.+)$/i);

    if (!match) {
      errors.push(`Invalid token: "${token}"`);
      continue;
    }

    const [, fieldStr, opStr, valueStr] = match;

    const field = FIELD_ALIASES[fieldStr.toLowerCase()];
    if (!field) {
      errors.push(`Unknown field: "${fieldStr}"`);
      continue;
    }

    const op = OPERATORS[opStr];
    if (!op) {
      errors.push(`Unknown operator: "${opStr}"`);
      continue;
    }

    if (['distance'].includes(field)) {
      const numValue = parseFloat(valueStr);
      if (isNaN(numValue)) {
        errors.push(`Expected number for "${field}", got "${valueStr}"`);
        continue;
      }
      clauses.push({ field, op, value: numValue });
    } else {
      clauses.push({ field, op, value: valueStr });
    }
  }

  return { clauses, errors };
}

export function evaluateQuery(query: ParsedQuery, records: AnalysisRecord[]): AnalysisRecord[] {
  if (query.clauses.length === 0) {
    return records;
  }

  return records.filter(record => {
    for (const clause of query.clauses) {
      if (!evaluateClause(clause, record)) {
        return false;
      }
    }
    return true;
  });
}

function evaluateClause(clause: QueryClause, record: AnalysisRecord): boolean {
  const { field, op, value } = clause;

  let fieldValue: string | number | string[] | undefined;

  switch (field) {
    case 'dominant':
      fieldValue = record.result.dominant_element.toLowerCase();
      break;
    case 'element':
      fieldValue = record.result.dominant_element.toLowerCase();
      break;
    case 'distance':
      fieldValue = record.result.distance_from_ideal;
      break;
    case 'system':
      fieldValue = record.systemId.toLowerCase();
      break;
    case 'letter':
      fieldValue = record.result.letter_analysis?.map(l => l.letter) || [];
      break;
    case 'tag':
      fieldValue = record.tags || [];
      break;
    case 'name':
      fieldValue = record.name.toLowerCase();
      break;
    default:
      return false;
  }

  if (Array.isArray(fieldValue)) {
    if (op === 'eq' || op === 'contains') {
      return fieldValue.some(v => v.toLowerCase() === String(value).toLowerCase());
    }
    return false;
  }

  if (typeof fieldValue === 'number' && typeof value === 'number') {
    switch (op) {
      case 'eq':
        return Math.abs(fieldValue - value) < 0.01;
      case 'lt':
        return fieldValue < value;
      case 'gt':
        return fieldValue > value;
      case 'lte':
        return fieldValue <= value;
      case 'gte':
        return fieldValue >= value;
      default:
        return false;
    }
  }

  if (typeof fieldValue === 'string' && typeof value === 'string') {
    const fv = fieldValue.toLowerCase();
    const v = value.toLowerCase();
    
    switch (op) {
      case 'eq':
        return fv === v;
      case 'contains':
        return fv.includes(v);
      default:
        return false;
    }
  }

  return false;
}

export function summarizeQuery(query: ParsedQuery): string {
  if (query.clauses.length === 0) {
    return 'All records';
  }

  const parts = query.clauses.map(clause => {
    const opDesc = clause.op === 'eq' ? 'is' :
                   clause.op === 'lt' ? '<' :
                   clause.op === 'gt' ? '>' :
                   clause.op === 'lte' ? '≤' :
                   clause.op === 'gte' ? '≥' :
                   clause.op === 'contains' ? 'contains' : '';
    
    return `${clause.field} ${opDesc} ${clause.value}`;
  });

  return parts.join(' AND ');
}

export function validateQuery(query: ParsedQuery): { valid: boolean; message: string } {
  if (query.errors.length > 0) {
    return { valid: false, message: query.errors.join('; ') };
  }

  if (query.clauses.length === 0) {
    return { valid: true, message: 'Query is empty (matches all records)' };
  }

  return { valid: true, message: `Valid query with ${query.clauses.length} condition(s)` };
}
