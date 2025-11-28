import type { LetterBalanceResponse } from '@/types/api';

export interface ComparisonSummary {
  en: string[];
  ar: string[];
}

export function buildComparisonSummary(results: LetterBalanceResponse[]): ComparisonSummary {
  if (results.length < 2) {
    return {
      en: ['Not enough substances to compare. Please analyze at least 2 substances.'],
      ar: ['لا توجد مواد كافية للمقارنة. يرجى تحليل مادتين على الأقل.'],
    };
  }

  const summaryEn: string[] = [];
  const summaryAr: string[] = [];

  const closestToBalance = results.reduce((prev, current) => 
    current.balance_assessment.distance_from_ideal < prev.balance_assessment.distance_from_ideal ? current : prev
  );

  const hottest = results.reduce((prev, current) => 
    current.nature.hot_cold.value > prev.nature.hot_cold.value ? current : prev
  );

  const coldest = results.reduce((prev, current) => 
    current.nature.hot_cold.value < prev.nature.hot_cold.value ? current : prev
  );

  const moistest = results.reduce((prev, current) => 
    current.nature.wet_dry.value > prev.nature.wet_dry.value ? current : prev
  );

  const driest = results.reduce((prev, current) => 
    current.nature.wet_dry.value < prev.nature.wet_dry.value ? current : prev
  );

  summaryEn.push(
    `Among the ${results.length} substances analyzed, **${closestToBalance.substance_name}** is closest to ideal balance with a distance of ${closestToBalance.balance_assessment.distance_from_ideal.toFixed(2)} units.`
  );
  summaryAr.push(
    `من بين ${results.length} مواد تم تحليلها، **${closestToBalance.substance_name}** هي الأقرب إلى التوازن المثالي بمسافة ${closestToBalance.balance_assessment.distance_from_ideal.toFixed(2)} وحدة.`
  );

  if (hottest.substance_name !== coldest.substance_name) {
    summaryEn.push(
      `**${hottest.substance_name}** exhibits the strongest hot quality (${hottest.nature.hot_cold.value.toFixed(2)}), while **${coldest.substance_name}** shows the strongest cold quality (${coldest.nature.hot_cold.value.toFixed(2)}).`
    );
    summaryAr.push(
      `**${hottest.substance_name}** يظهر أقوى صفة حارة (${hottest.nature.hot_cold.value.toFixed(2)})، بينما **${coldest.substance_name}** يظهر أقوى صفة باردة (${coldest.nature.hot_cold.value.toFixed(2)}).`
    );
  }

  if (moistest.substance_name !== driest.substance_name) {
    summaryEn.push(
      `**${moistest.substance_name}** is the most moist (${moistest.nature.wet_dry.value.toFixed(2)}), whereas **${driest.substance_name}** is the most dry (${driest.nature.wet_dry.value.toFixed(2)}).`
    );
    summaryAr.push(
      `**${moistest.substance_name}** هو الأكثر رطوبة (${moistest.nature.wet_dry.value.toFixed(2)})، في حين أن **${driest.substance_name}** هو الأكثر جفافاً (${driest.nature.wet_dry.value.toFixed(2)}).`
    );
  }

  const dominantElements = new Set(results.map(r => r.dominant_element));
  if (dominantElements.size === 1) {
    summaryEn.push(
      `All substances share **${Array.from(dominantElements)[0]}** as their dominant element, suggesting similar elemental composition despite differences in degree.`
    );
    summaryAr.push(
      `جميع المواد تشترك في **${Array.from(dominantElements)[0]}** كعنصر غالب، مما يشير إلى تركيب عنصري متشابه على الرغم من الاختلافات في الدرجة.`
    );
  } else {
    const elementList = Array.from(dominantElements).join(', ');
    summaryEn.push(
      `The substances exhibit diverse elemental dominance: ${elementList}, reflecting their different alchemical natures.`
    );
    summaryAr.push(
      `تظهر المواد هيمنة عنصرية متنوعة: ${elementList}، مما يعكس طبائعها الكيميائية المختلفة.`
    );
  }

  return {
    en: summaryEn,
    ar: summaryAr,
  };
}
