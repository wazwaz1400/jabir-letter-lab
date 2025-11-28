import type { LetterBalanceResponse } from '@/types/api';

export interface BilingualExplanation {
  titleEn: string;
  titleAr: string;
  paragraphsEn: string[];
  paragraphsAr: string[];
}

interface QualitativeRange {
  min: number;
  max: number;
  labelEn: string;
  labelAr: string;
  degreeEn: string;
  degreeAr: string;
}

const HOT_COLD_RANGES: QualitativeRange[] = [
  { min: -Infinity, max: -5, labelEn: 'extremely cold', labelAr: 'بارد جدًا', degreeEn: 'fourth degree', degreeAr: 'الدرجة الرابعة' },
  { min: -5, max: -2, labelEn: 'very cold', labelAr: 'بارد في', degreeEn: 'third degree', degreeAr: 'الدرجة الثالثة' },
  { min: -2, max: -0.5, labelEn: 'moderately cold', labelAr: 'بارد في', degreeEn: 'second degree', degreeAr: 'الدرجة الثانية' },
  { min: -0.5, max: 0.5, labelEn: 'balanced (neither hot nor cold)', labelAr: 'متوازن (لا حار ولا بارد)', degreeEn: '', degreeAr: '' },
  { min: 0.5, max: 2, labelEn: 'moderately hot', labelAr: 'حار في', degreeEn: 'second degree', degreeAr: 'الدرجة الثانية' },
  { min: 2, max: 5, labelEn: 'very hot', labelAr: 'حار في', degreeEn: 'third degree', degreeAr: 'الدرجة الثالثة' },
  { min: 5, max: Infinity, labelEn: 'extremely hot', labelAr: 'حار جدًا', degreeEn: 'fourth degree', degreeAr: 'الدرجة الرابعة' },
];

const WET_DRY_RANGES: QualitativeRange[] = [
  { min: -Infinity, max: -5, labelEn: 'extremely dry', labelAr: 'يابس جدًا', degreeEn: 'fourth degree', degreeAr: 'الدرجة الرابعة' },
  { min: -5, max: -2, labelEn: 'very dry', labelAr: 'يابس في', degreeEn: 'third degree', degreeAr: 'الدرجة الثالثة' },
  { min: -2, max: -0.5, labelEn: 'moderately dry', labelAr: 'يابس في', degreeEn: 'second degree', degreeAr: 'الدرجة الثانية' },
  { min: -0.5, max: 0.5, labelEn: 'balanced (neither moist nor dry)', labelAr: 'متوازن (لا رطب ولا يابس)', degreeEn: '', degreeAr: '' },
  { min: 0.5, max: 2, labelEn: 'moderately moist', labelAr: 'رطب في', degreeEn: 'second degree', degreeAr: 'الدرجة الثانية' },
  { min: 2, max: 5, labelEn: 'very moist', labelAr: 'رطب في', degreeEn: 'third degree', degreeAr: 'الدرجة الثالثة' },
  { min: 5, max: Infinity, labelEn: 'extremely moist', labelAr: 'رطب جدًا', degreeEn: 'fourth degree', degreeAr: 'الدرجة الرابعة' },
];

function findQualitativeRange(value: number, ranges: QualitativeRange[]): QualitativeRange {
  for (const range of ranges) {
    if (value > range.min && value <= range.max) {
      return range;
    }
  }
  return ranges[3];
}

function getBalanceQualityDescription(status: string, distance: number): { en: string; ar: string } {
  const statusLower = status.toLowerCase();
  
  if (statusLower.includes('balanced') || statusLower.includes('ideal')) {
    return {
      en: 'This substance exhibits exceptional balance across all elemental qualities.',
      ar: 'هذه المادة تظهر توازنًا استثنائيًا في جميع الصفات العنصرية.'
    };
  }
  
  if (distance < 2) {
    return {
      en: 'This substance is nearly balanced with only minor deviations from the ideal.',
      ar: 'هذه المادة متوازنة تقريبًا مع انحرافات طفيفة فقط عن التوازن المثالي.'
    };
  }
  
  if (distance < 5) {
    return {
      en: 'This substance shows moderate imbalance in its elemental composition.',
      ar: 'هذه المادة تظهر اختلالًا معتدلاً في تركيبها العنصري.'
    };
  }
  
  return {
    en: 'This substance exhibits strong elemental imbalance, with pronounced qualities.',
    ar: 'هذه المادة تظهر اختلالًا عنصريًا قويًا مع صفات بارزة.'
  };
}

function getDominantElementDescription(element: string): { en: string; ar: string } {
  const elementMap: Record<string, { en: string; ar: string }> = {
    'Fire': { en: 'Fire', ar: 'النار' },
    'Air': { en: 'Air', ar: 'الهواء' },
    'Water': { en: 'Water', ar: 'الماء' },
    'Earth': { en: 'Earth', ar: 'التراب' },
  };
  
  return elementMap[element] || { en: element, ar: element };
}

export function buildNatureExplanation(result: LetterBalanceResponse): BilingualExplanation {
  const hotColdValue = result.nature.hot_cold.value;
  const wetDryValue = result.nature.wet_dry.value;
  
  const hotColdRange = findQualitativeRange(hotColdValue, HOT_COLD_RANGES);
  const wetDryRange = findQualitativeRange(wetDryValue, WET_DRY_RANGES);
  
  const hotColdDescEn = hotColdRange.degreeEn 
    ? `${hotColdRange.labelEn} (${hotColdRange.degreeEn})`
    : hotColdRange.labelEn;
    
  const hotColdDescAr = hotColdRange.degreeAr
    ? `${hotColdRange.labelAr} ${hotColdRange.degreeAr}`
    : hotColdRange.labelAr;
  
  const wetDryDescEn = wetDryRange.degreeEn
    ? `${wetDryRange.labelEn} (${wetDryRange.degreeEn})`
    : wetDryRange.labelEn;
    
  const wetDryDescAr = wetDryRange.degreeAr
    ? `${wetDryRange.labelAr} ${wetDryRange.degreeAr}`
    : wetDryRange.labelAr;
  
  const titleEn = `${result.substance_name} is ${hotColdDescEn} and ${wetDryDescEn}`;
  const titleAr = `${result.substance_name} ${hotColdDescAr} و${wetDryDescAr}`;
  
  const balanceDesc = getBalanceQualityDescription(
    result.balance_assessment.status,
    result.balance_assessment.distance_from_ideal
  );
  
  const elementDesc = getDominantElementDescription(result.dominant_element);
  
  const paragraphsEn: string[] = [
    `According to the ${result.system} letter system, this substance has a thermal nature of ${hotColdValue.toFixed(2)} (${hotColdDescEn}) and a moisture nature of ${wetDryValue.toFixed(2)} (${wetDryDescEn}).`,
    `The dominant element is ${elementDesc.en}, which imparts its characteristic qualities to the overall composition. ${balanceDesc.en}`,
    `The distance from perfect balance is ${result.balance_assessment.distance_from_ideal.toFixed(2)} units, indicating ${result.balance_assessment.quality.toLowerCase()}.`
  ];
  
  const paragraphsAr: string[] = [
    `وفقًا لنظام الحروف ${result.system}، هذه المادة لها طبيعة حرارية بقيمة ${hotColdValue.toFixed(2)} (${hotColdDescAr}) وطبيعة رطوبة بقيمة ${wetDryValue.toFixed(2)} (${wetDryDescAr}).`,
    `العنصر الغالب هو ${elementDesc.ar}، الذي يضفي صفاته المميزة على التركيب الكلي. ${balanceDesc.ar}`,
    `البعد عن التوازن المثالي هو ${result.balance_assessment.distance_from_ideal.toFixed(2)} وحدة، مما يشير إلى ${result.balance_assessment.quality}.`
  ];
  
  return {
    titleEn,
    titleAr,
    paragraphsEn,
    paragraphsAr,
  };
}

export function summarizePosition(result: LetterBalanceResponse): string {
  const hotColdRange = findQualitativeRange(result.nature.hot_cold.value, HOT_COLD_RANGES);
  const wetDryRange = findQualitativeRange(result.nature.wet_dry.value, WET_DRY_RANGES);
  
  const elementDesc = getDominantElementDescription(result.dominant_element);
  
  return `${hotColdRange.labelEn} & ${wetDryRange.labelEn} • ${elementDesc.en} dominant`;
}

export function getQuadrantName(hotCold: number, wetDry: number): { en: string; ar: string } {
  const isHot = hotCold > 0;
  const isMoist = wetDry > 0;
  
  if (isHot && isMoist) {
    return { en: 'Hot & Moist (Air)', ar: 'حار ورطب (الهواء)' };
  } else if (isHot && !isMoist) {
    return { en: 'Hot & Dry (Fire)', ar: 'حار ويابس (النار)' };
  } else if (!isHot && isMoist) {
    return { en: 'Cold & Moist (Water)', ar: 'بارد ورطب (الماء)' };
  } else {
    return { en: 'Cold & Dry (Earth)', ar: 'بارد ويابس (التراب)' };
  }
}
