import { analyzeSubstance } from '@/api/jabirClient';
import type { LetterBalanceResponse } from '@/types/api';

export type LetterEditKind = "insert" | "delete" | "replace";

export interface LetterEdit {
  kind: LetterEditKind;
  index: number;
  from?: string;
  to?: string;
}

export interface NameVariant {
  id: string;
  text: string;
  systemId: string;
  edits: LetterEdit[];
  metrics: {
    hotCold: number;
    wetDry: number;
    distanceFromIdeal: number;
  };
}

export interface VariantConfig {
  baseName: string;
  systemId: string;
  maxVariants?: number;
}

const ARABIC_LETTERS = [
  'ا', 'ب', 'ج', 'د', 'ه', 'و', 'ز', 'ح', 'ط', 'ي',
  'ك', 'ل', 'م', 'ن', 'س', 'ع', 'ف', 'ص', 'ق', 'ر',
  'ش', 'ت', 'ث', 'خ', 'ذ', 'ض', 'ظ', 'غ'
];

function splitIntoLetters(text: string): string[] {
  return Array.from(text);
}

function generateInsertVariants(baseName: string, maxPerPosition: number = 3): Array<{ text: string; edit: LetterEdit }> {
  const variants: Array<{ text: string; edit: LetterEdit }> = [];
  const letters = splitIntoLetters(baseName);
  
  for (let i = 0; i <= letters.length && variants.length < maxPerPosition * (letters.length + 1); i++) {
    const samplesToAdd = Math.min(maxPerPosition, ARABIC_LETTERS.length);
    const selectedLetters = ARABIC_LETTERS.slice(0, samplesToAdd);
    
    for (const letter of selectedLetters) {
      const newLetters = [...letters.slice(0, i), letter, ...letters.slice(i)];
      const newText = newLetters.join('');
      
      variants.push({
        text: newText,
        edit: {
          kind: "insert",
          index: i,
          to: letter
        }
      });
      
      if (variants.length >= maxPerPosition * (letters.length + 1)) break;
    }
  }
  
  return variants;
}

function generateDeleteVariants(baseName: string): Array<{ text: string; edit: LetterEdit }> {
  const variants: Array<{ text: string; edit: LetterEdit }> = [];
  const letters = splitIntoLetters(baseName);
  
  if (letters.length <= 1) return variants;
  
  for (let i = 0; i < letters.length; i++) {
    const newLetters = [...letters.slice(0, i), ...letters.slice(i + 1)];
    const newText = newLetters.join('');
    
    variants.push({
      text: newText,
      edit: {
        kind: "delete",
        index: i,
        from: letters[i]
      }
    });
  }
  
  return variants;
}

function generateReplaceVariants(baseName: string, maxPerPosition: number = 3): Array<{ text: string; edit: LetterEdit }> {
  const variants: Array<{ text: string; edit: LetterEdit }> = [];
  const letters = splitIntoLetters(baseName);
  
  for (let i = 0; i < letters.length && variants.length < maxPerPosition * letters.length; i++) {
    const originalLetter = letters[i];
    const samplesToAdd = Math.min(maxPerPosition, ARABIC_LETTERS.length);
    const selectedLetters = ARABIC_LETTERS.filter(l => l !== originalLetter).slice(0, samplesToAdd);
    
    for (const newLetter of selectedLetters) {
      const newLetters = [...letters];
      newLetters[i] = newLetter;
      const newText = newLetters.join('');
      
      variants.push({
        text: newText,
        edit: {
          kind: "replace",
          index: i,
          from: originalLetter,
          to: newLetter
        }
      });
      
      if (variants.length >= maxPerPosition * letters.length) break;
    }
  }
  
  return variants;
}

export async function generateLocalVariants(
  config: VariantConfig
): Promise<NameVariant[]> {
  const { baseName, systemId, maxVariants = 20 } = config;
  
  if (!baseName || baseName.trim().length === 0) {
    return [];
  }
  
  const baseResult = await analyzeSubstance(baseName, systemId);
  
  const insertVariants = generateInsertVariants(baseName, 2);
  const deleteVariants = generateDeleteVariants(baseName);
  const replaceVariants = generateReplaceVariants(baseName, 2);
  
  const allCandidates = [...insertVariants, ...deleteVariants, ...replaceVariants];
  
  const uniqueCandidates = Array.from(
    new Map(allCandidates.map(v => [v.text, v])).values()
  ).filter(v => v.text !== baseName);
  
  const selectedCandidates = uniqueCandidates.slice(0, Math.min(maxVariants, uniqueCandidates.length));
  
  const variants: NameVariant[] = [];
  
  for (const candidate of selectedCandidates) {
    try {
      const result = await analyzeSubstance(candidate.text, systemId);
      
      variants.push({
        id: `variant-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text: candidate.text,
        systemId,
        edits: [candidate.edit],
        metrics: {
          hotCold: result.hot_cold_value,
          wetDry: result.moist_dry_value,
          distanceFromIdeal: result.distance_from_ideal
        }
      });
    } catch (error) {
      console.warn(`Failed to analyze variant: ${candidate.text}`, error);
    }
  }
  
  const baseVariant: NameVariant = {
    id: `variant-base-${Date.now()}`,
    text: baseName,
    systemId,
    edits: [],
    metrics: {
      hotCold: baseResult.hot_cold_value,
      wetDry: baseResult.moist_dry_value,
      distanceFromIdeal: baseResult.distance_from_ideal
    }
  };
  
  return [baseVariant, ...variants];
}

export function sortByProximityToIdeal(
  variants: NameVariant[]
): NameVariant[] {
  return [...variants].sort((a, b) => {
    return a.metrics.distanceFromIdeal - b.metrics.distanceFromIdeal;
  });
}

export function getVariantDelta(
  variant: NameVariant,
  baseVariant: NameVariant
): {
  deltaHotCold: number;
  deltaWetDry: number;
  deltaDistance: number;
} {
  return {
    deltaHotCold: variant.metrics.hotCold - baseVariant.metrics.hotCold,
    deltaWetDry: variant.metrics.wetDry - baseVariant.metrics.wetDry,
    deltaDistance: variant.metrics.distanceFromIdeal - baseVariant.metrics.distanceFromIdeal
  };
}

export function formatEdit(edit: LetterEdit): string {
  switch (edit.kind) {
    case "insert":
      return `Insert '${edit.to}' at position ${edit.index}`;
    case "delete":
      return `Delete '${edit.from}' from position ${edit.index}`;
    case "replace":
      return `Replace '${edit.from}' with '${edit.to}' at position ${edit.index}`;
    default:
      return "Unknown edit";
  }
}
