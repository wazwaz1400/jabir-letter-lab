export interface GlossaryEntry {
  id: string;
  termEn: string;
  termAr: string;
  shortEn: string;
  shortAr: string;
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'letter-balance',
    termEn: 'Letter Balance',
    termAr: 'ميزان الحروف',
    shortEn: 'A system in medieval Islamic alchemy that assigns numerical values to Arabic letters to analyze substances and predict their properties.',
    shortAr: 'نظام في الخيمياء الإسلامية يعين قيمًا عددية للحروف العربية لتحليل المواد والتنبؤ بخصائصها.',
  },
  {
    id: 'hot-cold',
    termEn: 'Hot/Cold (Thermal Quality)',
    termAr: 'حرارة – برودة (الصفة الحرارية)',
    shortEn: 'A primary quality in humoral theory ranging from extremely cold to extremely hot, affecting the thermal nature of substances.',
    shortAr: 'صفة أساسية في نظرية الأخلاط تتراوح من البرودة الشديدة إلى الحرارة الشديدة، تؤثر على الطبيعة الحرارية للمواد.',
  },
  {
    id: 'moist-dry',
    termEn: 'Moist/Dry (Humidity Quality)',
    termAr: 'رطوبة – يبوسة (الصفة الرطوبية)',
    shortEn: 'A primary quality in humoral theory ranging from extremely dry to extremely moist, affecting the moisture content of substances.',
    shortAr: 'صفة أساسية في نظرية الأخلاط تتراوح من اليبوسة الشديدة إلى الرطوبة الشديدة، تؤثر على محتوى الرطوبة في المواد.',
  },
  {
    id: 'dominant-element',
    termEn: 'Dominant Element',
    termAr: 'العنصر الغالب',
    shortEn: 'The primary element (Fire, Air, Water, or Earth) that has the strongest presence in a substance based on letter analysis.',
    shortAr: 'العنصر الأساسي (النار أو الهواء أو الماء أو التراب) الذي له الحضور الأقوى في المادة بناءً على تحليل الحروف.',
  },
  {
    id: 'distance-from-ideal',
    termEn: 'Distance from Ideal',
    termAr: 'البعد عن التوازن المثالي',
    shortEn: 'A numeric measure of how far a substance deviates from perfect elemental balance; lower values indicate greater balance.',
    shortAr: 'مقياس رقمي لمدى انحراف المادة عن التوازن العنصري المثالي؛ القيم المنخفضة تشير إلى توازن أكبر.',
  },
  {
    id: 'abjad-system',
    termEn: 'Abjad System',
    termAr: 'نظام أبجد',
    shortEn: 'A traditional Arabic letter-numbering system where each letter has a specific numeric value used in letter balance calculations.',
    shortAr: 'نظام ترقيم عربي تقليدي حيث لكل حرف قيمة عددية محددة تُستخدم في حسابات ميزان الحروف.',
  },
  {
    id: 'four-elements',
    termEn: 'Four Elements',
    termAr: 'العناصر الأربعة',
    shortEn: 'Fire (hot & dry), Air (hot & moist), Water (cold & moist), and Earth (cold & dry) - the foundational substances in classical alchemy.',
    shortAr: 'النار (حار ويابس)، الهواء (حار ورطب)، الماء (بارد ورطب)، والتراب (بارد ويابس) - المواد الأساسية في الخيمياء الكلاسيكية.',
  },
  {
    id: 'jabir-ibn-hayyan',
    termEn: 'Jabir ibn Hayyan (Geber)',
    termAr: 'جابر بن حيان',
    shortEn: 'An 8th-century Islamic polymath and alchemist who developed the letter balance theory and foundational alchemical methods.',
    shortAr: 'عالم موسوعي وخيميائي إسلامي من القرن الثامن طور نظرية ميزان الحروف والطرق الخيميائية الأساسية.',
  },
  {
    id: 'elemental-nature',
    termEn: 'Elemental Nature',
    termAr: 'الطبيعة العنصرية',
    shortEn: 'The combination of hot/cold and moist/dry qualities that characterize how a substance relates to the four classical elements.',
    shortAr: 'مزيج من الصفات الحارة/الباردة والرطبة/اليابسة التي تميز كيفية ارتباط المادة بالعناصر الأربعة الكلاسيكية.',
  },
  {
    id: 'balance-assessment',
    termEn: 'Balance Assessment',
    termAr: 'تقييم التوازن',
    shortEn: 'An evaluation of how well-balanced or imbalanced a substance is across all elemental qualities.',
    shortAr: 'تقييم لمدى توازن أو اختلال المادة عبر جميع الصفات العنصرية.',
  },
  {
    id: 'degrees-of-quality',
    termEn: 'Degrees of Quality',
    termAr: 'درجات الصفة',
    shortEn: 'Classical medical and alchemical theory divided qualities into four degrees of intensity, from mild (first) to extreme (fourth).',
    shortAr: 'قسمت النظرية الطبية والخيميائية الكلاسيكية الصفات إلى أربع درجات من الشدة، من الخفيفة (الأولى) إلى الشديدة (الرابعة).',
  },
  {
    id: 'humoral-theory',
    termEn: 'Humoral Theory',
    termAr: 'نظرية الأخلاط',
    shortEn: 'Ancient medical theory positing that health depends on balance between four bodily humors, each associated with an element and quality.',
    shortAr: 'نظرية طبية قديمة تفترض أن الصحة تعتمد على التوازن بين أربعة أخلاط جسدية، كل منها مرتبط بعنصر وصفة.',
  },
];
