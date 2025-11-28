import { analyzeSubstance } from '@/api/jabirClient';
import type { LetterBalanceResponse } from '@/types/api';

export interface DiagnosticCase {
  name: string;
  systemId: string;
  expectedElement?: string;
}

export interface DiagnosticResult {
  case: DiagnosticCase;
  passed: boolean;
  message: string;
  response?: LetterBalanceResponse;
  error?: string;
}

export interface DiagnosticsSummary {
  totalCases: number;
  passed: number;
  failed: number;
  results: DiagnosticResult[];
}

const DIAGNOSTIC_CASES: DiagnosticCase[] = [
  { name: 'ذهب', systemId: 'balance_of_letters', expectedElement: 'Fire' },
  { name: 'ماء', systemId: 'balance_of_letters', expectedElement: 'Water' },
  { name: 'نار', systemId: 'balance_of_letters', expectedElement: 'Fire' },
  { name: 'هواء', systemId: 'balance_of_letters', expectedElement: 'Air' },
];

function validateResponse(response: LetterBalanceResponse, testCase: DiagnosticCase): { passed: boolean; message: string } {
  if (!response.substance_name) {
    return { passed: false, message: 'Missing substance_name field' };
  }

  if (!response.dominant_element) {
    return { passed: false, message: 'Missing dominant_element field' };
  }

  if (typeof response.nature.hot_cold.value !== 'number' || isNaN(response.nature.hot_cold.value)) {
    return { passed: false, message: 'Invalid hot_cold value (NaN or not a number)' };
  }

  if (typeof response.nature.wet_dry.value !== 'number' || isNaN(response.nature.wet_dry.value)) {
    return { passed: false, message: 'Invalid wet_dry value (NaN or not a number)' };
  }

  if (typeof response.balance_assessment.distance_from_ideal !== 'number' || isNaN(response.balance_assessment.distance_from_ideal)) {
    return { passed: false, message: 'Invalid distance_from_ideal (NaN or not a number)' };
  }

  if (response.balance_assessment.distance_from_ideal < 0) {
    return { passed: false, message: 'distance_from_ideal cannot be negative' };
  }

  if (!Array.isArray(response.letter_analysis) || response.letter_analysis.length === 0) {
    return { passed: false, message: 'letter_analysis is empty or not an array' };
  }

  if (testCase.expectedElement && response.dominant_element !== testCase.expectedElement) {
    return {
      passed: false,
      message: `Expected element ${testCase.expectedElement}, got ${response.dominant_element} (may indicate data change, not necessarily an error)`,
    };
  }

  return { passed: true, message: 'All checks passed' };
}

export async function runDiagnostics(
  onProgress?: (current: number, total: number, caseName: string) => void
): Promise<DiagnosticsSummary> {
  const results: DiagnosticResult[] = [];

  for (let i = 0; i < DIAGNOSTIC_CASES.length; i++) {
    const testCase = DIAGNOSTIC_CASES[i];
    
    if (onProgress) {
      onProgress(i + 1, DIAGNOSTIC_CASES.length, testCase.name);
    }

    try {
      const response = await analyzeSubstance(testCase.name, testCase.systemId);
      const validation = validateResponse(response, testCase);

      results.push({
        case: testCase,
        passed: validation.passed,
        message: validation.message,
        response,
      });
    } catch (error) {
      results.push({
        case: testCase,
        passed: false,
        message: `API call failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;

  return {
    totalCases: DIAGNOSTIC_CASES.length,
    passed,
    failed,
    results,
  };
}

export function getDiagnosticsSummaryText(summary: DiagnosticsSummary): string {
  if (summary.failed === 0) {
    return `✓ All ${summary.totalCases} diagnostic tests passed. Frontend integration is working correctly.`;
  }

  return `⚠ ${summary.failed} of ${summary.totalCases} tests failed. Check results for details.`;
}
