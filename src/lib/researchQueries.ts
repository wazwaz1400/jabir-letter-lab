import type { ResearchQueryFilter, ResearchQuestion, AnalysisRecord } from '@/types/api';
import { calculateDerivedMetrics } from './derivedMetrics';

export function matchesFilter(record: AnalysisRecord, filter: ResearchQueryFilter): boolean {
  if (filter.namePattern) {
    const pattern = filter.namePattern.toLowerCase();
    if (!record.name.toLowerCase().includes(pattern)) {
      return false;
    }
  }

  if (filter.systemId && record.systemId !== filter.systemId) {
    return false;
  }

  if (filter.dominantElement && record.result.dominant_element !== filter.dominantElement) {
    return false;
  }

  if (filter.distanceRange) {
    const distance = record.result.balance_assessment.distance_from_ideal;
    if (distance < filter.distanceRange[0] || distance > filter.distanceRange[1]) {
      return false;
    }
  }

  if (filter.hotColdRange) {
    const hotCold = record.result.nature.hot_cold.value;
    if (hotCold < filter.hotColdRange[0] || hotCold > filter.hotColdRange[1]) {
      return false;
    }
  }

  if (filter.wetDryRange) {
    const wetDry = record.result.nature.wet_dry.value;
    if (wetDry < filter.wetDryRange[0] || wetDry > filter.wetDryRange[1]) {
      return false;
    }
  }

  if (filter.balanceIndexRange) {
    const metrics = calculateDerivedMetrics(record.result);
    if (metrics.balanceIndex < filter.balanceIndexRange[0] || 
        metrics.balanceIndex > filter.balanceIndexRange[1]) {
      return false;
    }
  }

  if (filter.tags && filter.tags.length > 0) {
    const recordTags = record.tags || [];
    const hasMatchingTag = filter.tags.some(tag => recordTags.includes(tag));
    if (!hasMatchingTag) {
      return false;
    }
  }

  if (filter.createdAfter) {
    if (new Date(record.timestamp) < new Date(filter.createdAfter)) {
      return false;
    }
  }

  if (filter.createdBefore) {
    if (new Date(record.timestamp) > new Date(filter.createdBefore)) {
      return false;
    }
  }

  return true;
}

export function executeQuery(
  records: AnalysisRecord[],
  filter: ResearchQueryFilter
): AnalysisRecord[] {
  return records.filter(record => matchesFilter(record, filter));
}

export function generateQuerySummary(
  question: ResearchQuestion,
  resultCount: number
): { en: string; ar: string } {
  const filters: string[] = [];
  const filtersAr: string[] = [];

  if (question.filters.namePattern) {
    filters.push(`name contains "${question.filters.namePattern}"`);
    filtersAr.push(`الاسم يحتوي "${question.filters.namePattern}"`);
  }

  if (question.filters.dominantElement) {
    filters.push(`element is ${question.filters.dominantElement}`);
    const elementAr = getElementNameAr(question.filters.dominantElement);
    filtersAr.push(`العنصر هو ${elementAr}`);
  }

  if (question.filters.hotColdRange) {
    filters.push(`hot/cold: ${question.filters.hotColdRange[0]} to ${question.filters.hotColdRange[1]}`);
    filtersAr.push(`حار/بارد: ${question.filters.hotColdRange[0]} إلى ${question.filters.hotColdRange[1]}`);
  }

  if (question.filters.wetDryRange) {
    filters.push(`wet/dry: ${question.filters.wetDryRange[0]} to ${question.filters.wetDryRange[1]}`);
    filtersAr.push(`رطب/جاف: ${question.filters.wetDryRange[0]} إلى ${question.filters.wetDryRange[1]}`);
  }

  if (question.filters.tags && question.filters.tags.length > 0) {
    filters.push(`tags: ${question.filters.tags.join(', ')}`);
    filtersAr.push(`الوسوم: ${question.filters.tags.join('، ')}`);
  }

  const filterText = filters.length > 0 ? filters.join('; ') : 'no filters';
  const filterTextAr = filtersAr.length > 0 ? filtersAr.join('؛ ') : 'بدون مرشحات';

  return {
    en: `Found ${resultCount} results matching: ${filterText}`,
    ar: `وجدت ${resultCount} نتيجة مطابقة: ${filterTextAr}`
  };
}

function getElementNameAr(element: string): string {
  const mapping: Record<string, string> = {
    'Fire': 'نار',
    'Water': 'ماء',
    'Air': 'هواء',
    'Earth': 'تراب'
  };
  return mapping[element] || element;
}

export const PRESET_RESEARCH_QUESTIONS: Omit<ResearchQuestion, 'id' | 'createdAt'>[] = [
  {
    titleEn: 'Highly Balanced Substances',
    titleAr: 'المواد المتوازنة للغاية',
    descriptionEn: 'Find substances with excellent balance (distance < 2)',
    descriptionAr: 'ابحث عن المواد ذات التوازن الممتاز (المسافة < 2)',
    filters: {
      distanceRange: [0, 2]
    }
  },
  {
    titleEn: 'Fire-Dominant Substances',
    titleAr: 'المواد المسيطر عليها النار',
    descriptionEn: 'All substances where Fire is the dominant element',
    descriptionAr: 'جميع المواد حيث النار هو العنصر المهيمن',
    filters: {
      dominantElement: 'Fire'
    }
  },
  {
    titleEn: 'Hot & Dry Substances',
    titleAr: 'المواد الحارة والجافة',
    descriptionEn: 'Substances with positive hot and negative dry values',
    descriptionAr: 'المواد ذات القيم الحارة الإيجابية والجافة السلبية',
    filters: {
      hotColdRange: [1, 4],
      wetDryRange: [-4, -1]
    }
  },
  {
    titleEn: 'Cold & Moist Substances',
    titleAr: 'المواد الباردة والرطبة',
    descriptionEn: 'Substances with negative cold and positive moist values',
    descriptionAr: 'المواد ذات القيم الباردة السلبية والرطبة الإيجابية',
    filters: {
      hotColdRange: [-4, -1],
      wetDryRange: [1, 4]
    }
  },
  {
    titleEn: 'Extreme Imbalances',
    titleAr: 'اختلالات التوازن الشديدة',
    descriptionEn: 'Highly imbalanced substances (distance > 8)',
    descriptionAr: 'المواد شديدة الاختلال (المسافة > 8)',
    filters: {
      distanceRange: [8, 100]
    }
  },
  {
    titleEn: 'Water-Dominant & Balanced',
    titleAr: 'المياه المهيمنة والمتوازنة',
    descriptionEn: 'Water-dominant substances with good balance',
    descriptionAr: 'المواد المهيمنة بالماء مع توازن جيد',
    filters: {
      dominantElement: 'Water',
      distanceRange: [0, 3]
    }
  }
];
