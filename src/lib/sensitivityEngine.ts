import { analyzeSubstance } from '@/api/jabirClient';
import type { LetterBalanceResponse } from '@/types/api';

export interface SensitivityResult {
  variantLabel: string;
  name: string;
  response: LetterBalanceResponse;
  error?: string;
}

export interface SensitivityAnalysis {
  baseName: string;
  systemId: string;
  variants: SensitivityResult[];
  summary: {
    isStable: boolean;
    distanceVariance: number;
    elementChanges: string[];
  };
}

function normalizeArabic(text: string): string {
  return text
    .replace(/[ًٌٍَُِّْ]/g, '')
    .replace(/ٱ/g, 'ا')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

function generateVariants(baseName: string): Array<{ label: string; name: string }> {
  const variants: Array<{ label: string; name: string }> = [];
  const normalized = normalizeArabic(baseName);

  variants.push({ label: 'Original', name: baseName });

  if (normalized !== baseName) {
    variants.push({ label: 'Normalized', name: normalized });
  }

  if (baseName.startsWith('ال')) {
    const withoutAl = baseName.substring(2);
    if (withoutAl.length > 0) {
      variants.push({ label: 'Without ال', name: withoutAl });
    }
  } else if (!baseName.startsWith('ال')) {
    const withAl = `ال${baseName}`;
    variants.push({ label: 'With ال', name: withAl });
  }

  if (baseName.length > 2) {
    const withoutLast = baseName.substring(0, baseName.length - 1);
    variants.push({ label: 'Without last letter', name: withoutLast });
  }

  const uniqueVariants = variants.filter((v, index, self) =>
    index === self.findIndex((t) => t.name === v.name)
  );

  return uniqueVariants.slice(0, 4);
}

export async function runSensitivityAnalysis(
  baseName: string,
  systemId: string
): Promise<SensitivityAnalysis> {
  const variants = generateVariants(baseName);
  const results: SensitivityResult[] = [];

  for (const variant of variants) {
    try {
      const response = await analyzeSubstance(variant.name, systemId);
      results.push({
        variantLabel: variant.label,
        name: variant.name,
        response,
      });
    } catch (error) {
      results.push({
        variantLabel: variant.label,
        name: variant.name,
        response: null as unknown as LetterBalanceResponse,
        error: error instanceof Error ? error.message : 'Analysis failed',
      });
    }
  }

  const successfulResults = results.filter(r => !r.error && r.response);
  const distances = successfulResults.map(r => r.response.balance_assessment.distance_from_ideal);
  const elements = successfulResults.map(r => r.response.dominant_element);

  const distanceVariance = distances.length > 1
    ? Math.max(...distances) - Math.min(...distances)
    : 0;

  const uniqueElements = [...new Set(elements)];
  const isStable = distanceVariance < 0.5 && uniqueElements.length === 1;

  const elementChanges = uniqueElements.length > 1
    ? [`Dominant element varies: ${uniqueElements.join(', ')}`]
    : [];

  return {
    baseName,
    systemId,
    variants: results,
    summary: {
      isStable,
      distanceVariance,
      elementChanges,
    },
  };
}

export function getSensitivitySummaryText(analysis: SensitivityAnalysis): { en: string; ar: string } {
  const { summary, variants } = analysis;
  const successCount = variants.filter(v => !v.error).length;

  if (successCount === 0) {
    return {
      en: 'Unable to complete sensitivity analysis due to errors.',
      ar: 'تعذر إكمال تحليل الحساسية بسبب أخطاء.',
    };
  }

  if (summary.isStable) {
    return {
      en: `Results are stable across ${successCount} spelling variants (distance variance: ${summary.distanceVariance.toFixed(2)}). Dominant element remains consistent.`,
      ar: `النتائج مستقرة عبر ${successCount} أشكال الإملاء (تباين المسافة: ${summary.distanceVariance.toFixed(2)}). العنصر المهيمن يبقى ثابتًا.`,
    };
  }

  const changeDesc = summary.elementChanges.length > 0
    ? ` ${summary.elementChanges[0]}.`
    : '';

  return {
    en: `Results show sensitivity to spelling (distance variance: ${summary.distanceVariance.toFixed(2)}).${changeDesc} Consider which form is most authoritative.`,
    ar: `تُظهر النتائج حساسية للإملاء (تباين المسافة: ${summary.distanceVariance.toFixed(2)}).${changeDesc} تحقق من الشكل الأكثر موثوقية.`,
  };
}
