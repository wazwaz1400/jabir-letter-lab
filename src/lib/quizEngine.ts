import type { AnalysisRecord } from '@/types/api';
import type { QuizItem, QuizAnalysis, QuizAnswer } from '@/types/quiz';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function generateQuiz(records: AnalysisRecord[], count: number): QuizItem[] {
  if (records.length === 0) return [];

  const shuffledRecords = shuffleArray(records).slice(0, Math.min(count * 2, records.length));
  const items: QuizItem[] = [];

  for (const record of shuffledRecords) {
    if (items.length >= count) break;

    const questionType = Math.random();

    if (questionType < 0.5) {
      const item = generateDominantElementQuestion(record, records);
      if (item) items.push(item);
    } else {
      const item = generateBalanceQuestion(record);
      if (item) items.push(item);
    }
  }

  return items;
}

function generateDominantElementQuestion(
  record: AnalysisRecord,
  allRecords: AnalysisRecord[]
): QuizItem | null {
  const correctElement = record.result.dominant_element;
  const allElements = ['Fire', 'Air', 'Water', 'Earth'];
  
  const otherElements = allElements.filter(e => e !== correctElement);
  const shuffledOthers = shuffleArray(otherElements).slice(0, 3);
  
  const options = shuffleArray([correctElement, ...shuffledOthers]);
  const correctIndex = options.indexOf(correctElement);

  return {
    id: generateId(),
    prompt: `What is the dominant element of "${record.name}"?`,
    options,
    correctIndex,
    metadata: {
      name: record.name,
      systemId: record.systemId,
      metrics: {
        dominantElement: record.result.dominant_element,
        hotCold: record.result.hot_cold_value,
        wetDry: record.result.moist_dry_value,
        distanceFromIdeal: record.result.distance_from_ideal,
      },
    },
  };
}

function generateBalanceQuestion(record: AnalysisRecord): QuizItem | null {
  const distance = record.result.distance_from_ideal;
  const isBalanced = distance < 3;

  const correctAnswer = isBalanced ? 'Balanced' : 'Unbalanced';
  const wrongAnswer = isBalanced ? 'Unbalanced' : 'Balanced';

  const options = Math.random() < 0.5 ? [correctAnswer, wrongAnswer] : [wrongAnswer, correctAnswer];
  const correctIndex = options.indexOf(correctAnswer);

  return {
    id: generateId(),
    prompt: `Is "${record.name}" balanced or unbalanced (distance from ideal: ${distance.toFixed(2)})?`,
    options,
    correctIndex,
    metadata: {
      name: record.name,
      systemId: record.systemId,
      metrics: {
        dominantElement: record.result.dominant_element,
        hotCold: record.result.hot_cold_value,
        wetDry: record.result.moist_dry_value,
        distanceFromIdeal: record.result.distance_from_ideal,
      },
    },
  };
}

export function analyzeQuizResults(
  items: QuizItem[],
  answers: QuizAnswer[]
): QuizAnalysis {
  const totalQuestions = items.length;
  const correctAnswers = answers.filter(a => a.isCorrect).length;
  const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

  const timeValues = answers.map(a => a.timeSpent).filter(t => t > 0);
  const averageTime = timeValues.length > 0
    ? timeValues.reduce((sum, t) => sum + t, 0) / timeValues.length
    : 0;

  const wrongAnswers = answers.filter(a => !a.isCorrect);
  const elementErrors = new Map<string, number>();
  const balanceErrors = { balanced: 0, unbalanced: 0 };

  for (const answer of wrongAnswers) {
    const item = items.find(i => i.id === answer.itemId);
    if (!item) continue;

    if (item.options.includes('Fire') || item.options.includes('Water')) {
      const element = item.metadata.metrics.dominantElement;
      elementErrors.set(element, (elementErrors.get(element) || 0) + 1);
    } else {
      const isBalanced = item.metadata.metrics.distanceFromIdeal < 3;
      if (isBalanced) {
        balanceErrors.balanced++;
      } else {
        balanceErrors.unbalanced++;
      }
    }
  }

  const weaknesses: string[] = [];
  const strengths: string[] = [];

  if (score >= 80) {
    strengths.push('Excellent overall understanding');
  }

  const sortedErrors = Array.from(elementErrors.entries()).sort((a, b) => b[1] - a[1]);
  if (sortedErrors.length > 0 && sortedErrors[0][1] >= 2) {
    weaknesses.push(`Difficulty identifying ${sortedErrors[0][0]}-dominant names`);
  }

  if (balanceErrors.balanced >= 2) {
    weaknesses.push('Tendency to misclassify balanced names as unbalanced');
  }
  if (balanceErrors.unbalanced >= 2) {
    weaknesses.push('Tendency to misclassify unbalanced names as balanced');
  }

  if (correctAnswers === totalQuestions) {
    strengths.push('Perfect score - all questions answered correctly');
  } else if (score >= 70) {
    strengths.push('Strong grasp of fundamental concepts');
  }

  if (elementErrors.size === 0 && wrongAnswers.length > 0) {
    strengths.push('Good understanding of elemental dominance');
  }

  if (weaknesses.length === 0 && score < 100) {
    weaknesses.push('Minor areas for improvement');
  }

  return {
    totalQuestions,
    correctAnswers,
    score,
    averageTime,
    weaknesses,
    strengths,
  };
}

export function generateExplanation(item: QuizItem, selectedIndex: number): string {
  const { metrics } = item.metadata;
  const isCorrect = selectedIndex === item.correctIndex;

  if (item.options.includes('Fire') || item.options.includes('Water')) {
    if (isCorrect) {
      return `Correct! "${item.metadata.name}" is ${metrics.dominantElement}-dominant with hot/cold: ${metrics.hotCold.toFixed(2)}, wet/dry: ${metrics.wetDry.toFixed(2)}.`;
    } else {
      return `The correct answer is ${metrics.dominantElement}. This name has hot/cold: ${metrics.hotCold.toFixed(2)}, wet/dry: ${metrics.wetDry.toFixed(2)}, indicating ${metrics.dominantElement} dominance.`;
    }
  } else {
    const threshold = 3;
    const isBalanced = metrics.distanceFromIdeal < threshold;
    const status = isBalanced ? 'balanced' : 'unbalanced';

    if (isCorrect) {
      return `Correct! With distance from ideal = ${metrics.distanceFromIdeal.toFixed(2)}, this name is ${status}.`;
    } else {
      return `The correct answer is ${status}. Distance from ideal is ${metrics.distanceFromIdeal.toFixed(2)} (threshold: ${threshold}).`;
    }
  }
}
