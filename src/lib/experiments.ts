export interface ResearchExperiment {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  substances: string[];
  suggestedSystem?: string;
  observationHintEn?: string;
  observationHintAr?: string;
}

export const RESEARCH_EXPERIMENTS: ResearchExperiment[] = [
  {
    id: 'metals-balance',
    titleEn: 'Metals Balance Study',
    titleAr: 'دراسة توازن المعادن',
    descriptionEn: 'Compare the elemental balance of classical metallic substances.',
    descriptionAr: 'قارن التوازن العنصري للمواد المعدنية الكلاسيكية.',
    substances: ['ذهب', 'فضة', 'نحاس'],
    suggestedSystem: 'balance_of_letters',
    observationHintEn: 'Observe how different metals cluster in terms of hot/cold and wet/dry qualities. Look for patterns in their distance from ideal balance.',
    observationHintAr: 'لاحظ كيف تتجمع المعادن المختلفة من حيث الصفات الحارة/الباردة والرطبة/الجافة. ابحث عن أنماط في مسافتها من التوازن المثالي.',
  },
  {
    id: 'al-prefix-effect',
    titleEn: 'Effect of Adding ال',
    titleAr: 'تأثير إضافة ال',
    descriptionEn: 'Test how the definite article ال affects elemental analysis.',
    descriptionAr: 'اختبر كيف تؤثر أداة التعريف ال على التحليل العنصري.',
    substances: ['ذهب', 'الذهب'],
    suggestedSystem: 'balance_of_letters',
    observationHintEn: 'Compare the same substance with and without the definite article. Note changes in numeric value, dominant element, and balance quality.',
    observationHintAr: 'قارن نفس المادة مع وبدون أداة التعريف. لاحظ التغييرات في القيمة الرقمية والعنصر المهيمن وجودة التوازن.',
  },
  {
    id: 'four-elements-symbolic',
    titleEn: 'Symbolic Four-Element Set',
    titleAr: 'مجموعة العناصر الأربعة الرمزية',
    descriptionEn: 'Analyze substances that symbolically represent each classical element.',
    descriptionAr: 'حلل المواد التي تمثل رمزيًا كل عنصر كلاسيكي.',
    substances: ['نار', 'هواء', 'ماء'],
    suggestedSystem: 'balance_of_letters',
    observationHintEn: 'Do the Arabic words for elemental concepts align with their predicted elemental dominance? Note any surprising inversions or alignments.',
    observationHintAr: 'هل تتماشى الكلمات العربية للمفاهيم العنصرية مع هيمنتها العنصرية المتوقعة؟ لاحظ أي انعكاسات أو توافقات مفاجئة.',
  },
  {
    id: 'plant-medicines',
    titleEn: 'Medicinal Plants Comparison',
    titleAr: 'مقارنة النباتات الطبية',
    descriptionEn: 'Compare traditional medicinal plant substances.',
    descriptionAr: 'قارن المواد النباتية الطبية التقليدية.',
    substances: ['زعفران', 'زنجبيل', 'كمون'],
    suggestedSystem: 'balance_of_letters',
    observationHintEn: 'Examine whether plants with similar traditional uses show similar elemental profiles. Consider hot/dry vs. cold/moist classifications.',
    observationHintAr: 'افحص ما إذا كانت النباتات ذات الاستخدامات التقليدية المماثلة تظهر ملامح عنصرية مماثلة. ضع في اعتبارك تصنيفات الحار/الجاف مقابل البارد/الرطب.',
  },
  {
    id: 'chemical-compounds',
    titleEn: 'Chemical Compounds Study',
    titleAr: 'دراسة المركبات الكيميائية',
    descriptionEn: 'Analyze traditional alchemical compound names.',
    descriptionAr: 'حلل أسماء المركبات الكيميائية التقليدية.',
    substances: ['زئبق', 'كبريت', 'ملح'],
    suggestedSystem: 'balance_of_letters',
    observationHintEn: 'These substances form the tria prima in Western alchemy. Observe their elemental distribution and how they relate to Mercury, Sulfur, and Salt principles.',
    observationHintAr: 'تشكل هذه المواد الثلاثية الأولية في الكيمياء الغربية. لاحظ توزيعها العنصري وكيف ترتبط بمبادئ الزئبق والكبريت والملح.',
  },
  {
    id: 'mineral-stones',
    titleEn: 'Precious Stones Analysis',
    titleAr: 'تحليل الأحجار الكريمة',
    descriptionEn: 'Compare elemental properties of gemstones and minerals.',
    descriptionAr: 'قارن الخصائص العنصرية للأحجار الكريمة والمعادن.',
    substances: ['ياقوت', 'زمرد', 'لؤلؤ'],
    suggestedSystem: 'balance_of_letters',
    observationHintEn: 'Investigate whether precious stones show patterns related to their traditional astrological or medicinal associations.',
    observationHintAr: 'ابحث عما إذا كانت الأحجار الكريمة تظهر أنماطًا مرتبطة بارتباطاتها الفلكية أو الطبية التقليدية.',
  },
];

export function getExperimentById(id: string): ResearchExperiment | undefined {
  return RESEARCH_EXPERIMENTS.find(exp => exp.id === id);
}

export function getExperimentsByCategory(): Record<string, ResearchExperiment[]> {
  return {
    'Materials': RESEARCH_EXPERIMENTS.filter(e =>
      ['metals-balance', 'chemical-compounds', 'mineral-stones'].includes(e.id)
    ),
    'Linguistic': RESEARCH_EXPERIMENTS.filter(e =>
      ['al-prefix-effect', 'four-elements-symbolic'].includes(e.id)
    ),
    'Natural': RESEARCH_EXPERIMENTS.filter(e =>
      ['plant-medicines'].includes(e.id)
    ),
  };
}
