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

export interface ExplanationFragment {
  id: string;
  label: string;
  value: string;
  detailEn: string;
  detailAr: string;
}

function getHotColdDetail(value: number): { en: string; ar: string } {
  const range = findQualitativeRange(value, HOT_COLD_RANGES);
  return {
    en: `The hot/cold value of ${value.toFixed(2)} falls within the range where ${range.labelEn} is observed. According to Jabirian theory, values between ${range.min === -Infinity ? '-∞' : range.min} and ${range.max === Infinity ? '+∞' : range.max} indicate ${range.degreeEn || 'balance'}. This is derived from the sum of hot and cold qualities assigned to each letter in the substance's Arabic name.`,
    ar: `قيمة الحار/البارد ${value.toFixed(2)} تقع ضمن النطاق الذي يُلاحظ فيه ${range.labelAr}. وفقًا للنظرية الجابرية، تشير القيم بين ${range.min === -Infinity ? '-∞' : range.min} و ${range.max === Infinity ? '+∞' : range.max} إلى ${range.degreeAr || 'التوازن'}. يُشتق هذا من مجموع الصفات الحارة والباردة المخصصة لكل حرف في الاسم العربي للمادة.`
  };
}

function getWetDryDetail(value: number): { en: string; ar: string } {
  const range = findQualitativeRange(value, WET_DRY_RANGES);
  return {
    en: `The moist/dry value of ${value.toFixed(2)} falls within the range where ${range.labelEn} is observed. According to Jabirian theory, values between ${range.min === -Infinity ? '-∞' : range.min} and ${range.max === Infinity ? '+∞' : range.max} indicate ${range.degreeEn || 'balance'}. This reflects the combined moisture and dryness qualities of the letters.`,
    ar: `قيمة الرطب/اليابس ${value.toFixed(2)} تقع ضمن النطاق الذي يُلاحظ فيه ${range.labelAr}. وفقًا للنظرية الجابرية، تشير القيم بين ${range.min === -Infinity ? '-∞' : range.min} و ${range.max === Infinity ? '+∞' : range.max} إلى ${range.degreeAr || 'التوازن'}. يعكس هذا الصفات الرطبة واليابسة المجتمعة للحروف.`
  };
}

function getDistanceDetail(distance: number): { en: string; ar: string } {
  return {
    en: `The distance from ideal balance (${distance.toFixed(2)}) is calculated using the Euclidean distance formula: √(hot_cold² + wet_dry²). A value of 0 represents perfect balance, while higher values indicate stronger elemental imbalance. This geometric interpretation treats the hot/cold and moist/dry axes as perpendicular dimensions of a substance's nature.`,
    ar: `البعد عن التوازن المثالي (${distance.toFixed(2)}) يُحسب باستخدام صيغة المسافة الإقليدية: √(حار_بارد² + رطب_يابس²). تمثل القيمة 0 التوازن المثالي، بينما تشير القيم الأعلى إلى اختلال عنصري أقوى. يعامل هذا التفسير الهندسي المحورين الحار/البارد والرطب/اليابس كأبعاد متعامدة لطبيعة المادة.`
  };
}

function getDominantElementDetail(element: string, distribution: Record<string, number>): { en: string; ar: string } {
  const elementDesc = getDominantElementDescription(element);
  const count = distribution[element] || 0;
  const total = Object.values(distribution).reduce((sum, val) => sum + val, 0);
  const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : '0';
  
  return {
    en: `${elementDesc.en} is the dominant element, appearing ${count} times out of ${total} total elemental assignments (${percentage}%). Each letter in the Arabic alphabet is assigned to one of the four classical elements based on its numeric value and position in traditional systems. The dominant element influences the overall temperament and qualities of the substance.`,
    ar: `${elementDesc.ar} هو العنصر الغالب، ويظهر ${count} مرة من أصل ${total} تخصيصًا عنصريًا (${percentage}٪). يُخصص كل حرف في الأبجدية العربية لأحد العناصر الأربعة الكلاسيكية بناءً على قيمته الرقمية وموقعه في الأنظمة التقليدية. يؤثر العنصر الغالب على المزاج العام وصفات المادة.`
  };
}

export function getExplanationFragments(result: LetterBalanceResponse): ExplanationFragment[] {
  const hotColdDetail = getHotColdDetail(result.nature.hot_cold.value);
  const wetDryDetail = getWetDryDetail(result.nature.wet_dry.value);
  const distanceDetail = getDistanceDetail(result.balance_assessment.distance_from_ideal);
  const elementDetail = getDominantElementDetail(result.dominant_element, result.element_distribution);
  
  return [
    {
      id: 'hot-cold',
      label: 'Hot/Cold Quality',
      value: result.nature.hot_cold.value.toFixed(2),
      detailEn: hotColdDetail.en,
      detailAr: hotColdDetail.ar,
    },
    {
      id: 'wet-dry',
      label: 'Moist/Dry Quality',
      value: result.nature.wet_dry.value.toFixed(2),
      detailEn: wetDryDetail.en,
      detailAr: wetDryDetail.ar,
    },
    {
      id: 'distance',
      label: 'Distance from Ideal',
      value: result.balance_assessment.distance_from_ideal.toFixed(2),
      detailEn: distanceDetail.en,
      detailAr: distanceDetail.ar,
    },
    {
      id: 'element',
      label: 'Dominant Element',
      value: result.dominant_element,
      detailEn: elementDetail.en,
      detailAr: elementDetail.ar,
    },
  ];
}
