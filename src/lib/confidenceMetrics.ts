import type { LetterBalanceResponse } from '@/types/api';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface ConfidenceScore {
  score: number;
  level: ConfidenceLevel;
  labelEn: string;
  labelAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

const MIN_NAME_LENGTH_FOR_HIGH_CONFIDENCE = 3;
const IDEAL_NAME_LENGTH = 7;

export function calculateConfidenceScore(result: LetterBalanceResponse): ConfidenceScore {
  let score = 1.0;
  
  const nameLength = result.substance_name.trim().length;
  if (nameLength < MIN_NAME_LENGTH_FOR_HIGH_CONFIDENCE) {
    score *= 0.5;
  } else if (nameLength < IDEAL_NAME_LENGTH) {
    score *= 0.7 + (0.3 * (nameLength - MIN_NAME_LENGTH_FOR_HIGH_CONFIDENCE) / (IDEAL_NAME_LENGTH - MIN_NAME_LENGTH_FOR_HIGH_CONFIDENCE));
  }
  
  if (result.letter_analysis && result.letter_analysis.length > 0) {
    const recognizedLetters = result.letter_analysis.filter(l => l.value > 0).length;
    const totalLetters = result.letter_analysis.length;
    if (totalLetters > 0) {
      const recognitionRatio = recognizedLetters / totalLetters;
      score *= recognitionRatio;
    }
  }
  
  if (result.source === 'demo') {
    score *= 0.9;
  }
  
  score = Math.max(0, Math.min(1, score));
  
  const level = scoreToLevel(score);
  
  return {
    score,
    level,
    ...getLevelLabels(level),
    ...getScoreDescription(score)
  };
}

function scoreToLevel(score: number): ConfidenceLevel {
  if (score >= 0.75) return 'high';
  if (score >= 0.5) return 'medium';
  return 'low';
}

function getLevelLabels(level: ConfidenceLevel): { labelEn: string; labelAr: string } {
  switch (level) {
    case 'high':
      return {
        labelEn: 'High Confidence',
        labelAr: 'ثقة عالية'
      };
    case 'medium':
      return {
        labelEn: 'Medium Confidence',
        labelAr: 'ثقة متوسطة'
      };
    case 'low':
      return {
        labelEn: 'Low Confidence',
        labelAr: 'ثقة منخفضة'
      };
  }
}

function getScoreDescription(score: number): { descriptionEn: string; descriptionAr: string } {
  if (score >= 0.9) {
    return {
      descriptionEn: 'Analysis is highly reliable based on complete data',
      descriptionAr: 'التحليل موثوق للغاية بناءً على بيانات كاملة'
    };
  } else if (score >= 0.75) {
    return {
      descriptionEn: 'Analysis is reliable with good data quality',
      descriptionAr: 'التحليل موثوق بجودة بيانات جيدة'
    };
  } else if (score >= 0.5) {
    return {
      descriptionEn: 'Analysis has moderate reliability; some data may be incomplete',
      descriptionAr: 'التحليل له موثوقية معتدلة؛ قد تكون بعض البيانات غير كاملة'
    };
  } else if (score >= 0.25) {
    return {
      descriptionEn: 'Analysis has limited reliability due to data quality issues',
      descriptionAr: 'التحليل له موثوقية محدودة بسبب مشاكل جودة البيانات'
    };
  } else {
    return {
      descriptionEn: 'Analysis has very low reliability; results should be interpreted with caution',
      descriptionAr: 'التحليل له موثوقية منخفضة جدًا؛ يجب تفسير النتائج بحذر'
    };
  }
}

export function getConfidenceBadgeColor(level: ConfidenceLevel): string {
  switch (level) {
    case 'high':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
    case 'low':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
  }
}
