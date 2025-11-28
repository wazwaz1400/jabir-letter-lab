import type { LetterSystem, LetterBalanceResponse } from '@/types/api';

export const DEMO_LETTER_SYSTEMS: LetterSystem[] = [
  {
    id: 'abjad',
    name: 'Abjad System',
    description: 'Traditional Arabic letter value system using standard abjad numerals',
  },
  {
    id: 'kabir',
    name: 'Al-Kabir System',
    description: 'Greater letter value system with extended numerical correspondences',
  },
];

export const DEMO_SUBSTANCES: Record<string, LetterBalanceResponse> = {
  'ذهب': {
    substance_name: 'ذهب',
    system: 'abjad',
    total_numeric_value: 1010,
    letter_count: 3,
    dominant_element: 'Fire',
    nature: {
      hot_cold: {
        value: 2,
        description: 'Hot in the second degree',
      },
      wet_dry: {
        value: -1,
        description: 'Dry in the first degree',
      },
    },
    element_distribution: {
      Fire: 2,
      Air: 0,
      Water: 0,
      Earth: 1,
    },
    balance_assessment: {
      status: 'Moderately balanced',
      quality: 'Good',
      distance_from_ideal: 2.24,
    },
    letter_analysis: [
      { letter: 'ذ', value: 700, element: 'Fire', nature: 'Hot & Dry' },
      { letter: 'ه', value: 5, element: 'Fire', nature: 'Hot & Dry' },
      { letter: 'ب', value: 2, element: 'Earth', nature: 'Cold & Dry' },
    ],
    source: 'demo',
  },
  'زئبق': {
    substance_name: 'زئبق',
    system: 'abjad',
    total_numeric_value: 311,
    letter_count: 4,
    dominant_element: 'Water',
    nature: {
      hot_cold: {
        value: -1,
        description: 'Cold in the first degree',
      },
      wet_dry: {
        value: 2,
        description: 'Moist in the second degree',
      },
    },
    element_distribution: {
      Fire: 0,
      Air: 1,
      Water: 2,
      Earth: 1,
    },
    balance_assessment: {
      status: 'Well balanced',
      quality: 'Excellent',
      distance_from_ideal: 2.24,
    },
    letter_analysis: [
      { letter: 'ز', value: 7, element: 'Air', nature: 'Hot & Moist' },
      { letter: 'ئ', value: 1, element: 'Earth', nature: 'Cold & Dry' },
      { letter: 'ب', value: 2, element: 'Water', nature: 'Cold & Moist' },
      { letter: 'ق', value: 100, element: 'Water', nature: 'Cold & Moist' },
    ],
    source: 'demo',
  },
  'كبريت': {
    substance_name: 'كبريت',
    system: 'abjad',
    total_numeric_value: 632,
    letter_count: 5,
    dominant_element: 'Fire',
    nature: {
      hot_cold: {
        value: 3,
        description: 'Hot in the third degree',
      },
      wet_dry: {
        value: -2,
        description: 'Dry in the second degree',
      },
    },
    element_distribution: {
      Fire: 3,
      Air: 0,
      Water: 0,
      Earth: 2,
    },
    balance_assessment: {
      status: 'Imbalanced',
      quality: 'Fair',
      distance_from_ideal: 3.61,
    },
    letter_analysis: [
      { letter: 'ك', value: 20, element: 'Fire', nature: 'Hot & Dry' },
      { letter: 'ب', value: 2, element: 'Earth', nature: 'Cold & Dry' },
      { letter: 'ر', value: 200, element: 'Fire', nature: 'Hot & Dry' },
      { letter: 'ي', value: 10, element: 'Earth', nature: 'Cold & Dry' },
      { letter: 'ت', value: 400, element: 'Fire', nature: 'Hot & Dry' },
    ],
    source: 'demo',
  },
};

export function getDemoLetterSystems(): LetterSystem[] {
  return DEMO_LETTER_SYSTEMS;
}

export function getDemoLetterBalance(name: string = 'ذهب'): LetterBalanceResponse {
  return DEMO_SUBSTANCES[name] || DEMO_SUBSTANCES['ذهب'];
}
