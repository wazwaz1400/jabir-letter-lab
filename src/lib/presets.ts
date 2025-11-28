export interface SubstancePreset {
  id: string;
  labelEn: string;
  labelAr: string;
  descriptionEn: string;
  descriptionAr: string;
  substances: { name: string; systemId: string }[];
}

export const PRESETS: SubstancePreset[] = [
  {
    id: 'metals-trio',
    labelEn: 'Metals Trio',
    labelAr: 'ثلاثية المعادن',
    descriptionEn: 'Compare three classical metals: Gold, Silver, and Copper',
    descriptionAr: 'مقارنة ثلاثة معادن كلاسيكية: الذهب والفضة والنحاس',
    substances: [
      { name: 'ذهب', systemId: 'abjad' },
      { name: 'فضة', systemId: 'abjad' },
      { name: 'نحاس', systemId: 'abjad' },
    ],
  },
  {
    id: 'sulphur-mercury',
    labelEn: 'Sulphur-Mercury Pair',
    labelAr: 'ثنائي الكبريت والزئبق',
    descriptionEn: 'The fundamental alchemical pair of Sulphur and Mercury',
    descriptionAr: 'الزوج الخيميائي الأساسي من الكبريت والزئبق',
    substances: [
      { name: 'كبريت', systemId: 'abjad' },
      { name: 'زئبق', systemId: 'abjad' },
    ],
  },
  {
    id: 'four-elements',
    labelEn: 'Four Elements Symbolic',
    labelAr: 'رمزية العناصر الأربعة',
    descriptionEn: 'Substances symbolizing Fire, Water, Air, and Earth',
    descriptionAr: 'مواد ترمز إلى النار والماء والهواء والتراب',
    substances: [
      { name: 'نار', systemId: 'abjad' },
      { name: 'ماء', systemId: 'abjad' },
      { name: 'هواء', systemId: 'abjad' },
    ],
  },
  {
    id: 'single-gold',
    labelEn: 'Gold (Single)',
    labelAr: 'ذهب (فردي)',
    descriptionEn: 'Analyze gold, the perfect metal in alchemical tradition',
    descriptionAr: 'تحليل الذهب، المعدن المثالي في التقاليد الخيميائية',
    substances: [
      { name: 'ذهب', systemId: 'abjad' },
    ],
  },
  {
    id: 'single-silver',
    labelEn: 'Silver (Single)',
    labelAr: 'فضة (فردي)',
    descriptionEn: 'Analyze silver, the lunar metal',
    descriptionAr: 'تحليل الفضة، معدن القمر',
    substances: [
      { name: 'فضة', systemId: 'abjad' },
    ],
  },
  {
    id: 'salt-sulphur-mercury',
    labelEn: 'Tria Prima',
    labelAr: 'الثلاثة الأوليّة',
    descriptionEn: 'The three prime principles: Salt, Sulphur, and Mercury',
    descriptionAr: 'المبادئ الثلاثة الأساسية: الملح والكبريت والزئبق',
    substances: [
      { name: 'ملح', systemId: 'abjad' },
      { name: 'كبريت', systemId: 'abjad' },
      { name: 'زئبق', systemId: 'abjad' },
    ],
  },
];
