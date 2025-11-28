import type { AnalysisRecord } from '@/types/api';
import type { Hypothesis, HypothesisEvaluation, HypothesisKind } from '@/types/hypothesis';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function generateCandidateHypotheses(data: AnalysisRecord[]): Hypothesis[] {
  if (data.length < 10) {
    return [];
  }

  const hypotheses: Hypothesis[] = [];

  hypotheses.push(...generateLetterElementBiasHypotheses(data));
  hypotheses.push(...generateNameLengthHypotheses(data));
  hypotheses.push(...generateElementMixHypotheses(data));
  hypotheses.push(...generateSystemDifferenceHypotheses(data));

  return hypotheses;
}

function generateLetterElementBiasHypotheses(data: AnalysisRecord[]): Hypothesis[] {
  const hypotheses: Hypothesis[] = [];
  const letterElementMap = new Map<string, Map<string, number>>();

  for (const record of data) {
    const { result } = record;
    if (!result.letter_analysis || result.letter_analysis.length === 0) continue;

    const dominantElement = result.dominant_element;

    for (const item of result.letter_analysis) {
      if (!letterElementMap.has(item.letter)) {
        letterElementMap.set(item.letter, new Map());
      }
      const elementCounts = letterElementMap.get(item.letter)!;
      elementCounts.set(dominantElement, (elementCounts.get(dominantElement) || 0) + 1);
    }
  }

  for (const [letter, elementCounts] of letterElementMap) {
    const total = Array.from(elementCounts.values()).reduce((a, b) => a + b, 0);
    if (total < 30) continue;

    for (const [element, count] of elementCounts) {
      const ratio = count / total;
      if (ratio >= 0.6) {
        hypotheses.push({
          id: generateId(),
          title: `Letter '${letter}' strongly associates with ${element}`,
          description: `In the dataset, letter '${letter}' appears predominantly in names with ${element} dominance (${Math.round(ratio * 100)}% of ${total} occurrences).`,
          kind: 'letter_element_bias',
          config: {
            letter,
            element,
            threshold: 0.6,
            minSamples: 30,
          },
          createdAt: new Date().toISOString(),
          source: 'engine',
        });
      }
    }
  }

  return hypotheses;
}

function generateNameLengthHypotheses(data: AnalysisRecord[]): Hypothesis[] {
  const hypotheses: Hypothesis[] = [];
  
  const shortNames = data.filter(r => r.name.length <= 4);
  const longNames = data.filter(r => r.name.length >= 8);

  if (shortNames.length < 10 || longNames.length < 10) return hypotheses;

  const avgDistanceShort = shortNames.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / shortNames.length;
  const avgDistanceLong = longNames.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / longNames.length;

  const difference = Math.abs(avgDistanceShort - avgDistanceLong);

  if (difference > 1.5) {
    if (avgDistanceLong > avgDistanceShort) {
      hypotheses.push({
        id: generateId(),
        title: 'Longer names tend toward greater imbalance',
        description: `Longer names (≥8 letters) show average distance ${avgDistanceLong.toFixed(2)}, while shorter names (≤4 letters) show ${avgDistanceShort.toFixed(2)}.`,
        kind: 'name_length_vs_distance',
        config: {
          shortThreshold: 4,
          longThreshold: 8,
          minDifference: 1.5,
        },
        createdAt: new Date().toISOString(),
        source: 'engine',
      });
    } else {
      hypotheses.push({
        id: generateId(),
        title: 'Shorter names tend toward greater imbalance',
        description: `Shorter names (≤4 letters) show average distance ${avgDistanceShort.toFixed(2)}, while longer names (≥8 letters) show ${avgDistanceLong.toFixed(2)}.`,
        kind: 'name_length_vs_distance',
        config: {
          shortThreshold: 4,
          longThreshold: 8,
          minDifference: 1.5,
        },
        createdAt: new Date().toISOString(),
        source: 'engine',
      });
    }
  }

  return hypotheses;
}

function generateElementMixHypotheses(data: AnalysisRecord[]): Hypothesis[] {
  const hypotheses: Hypothesis[] = [];

  const mixedElementRecords = data.filter(r => {
    const dist = r.result.element_distribution;
    const values = Object.values(dist);
    const max = Math.max(...values);
    const total = values.reduce((a, b) => a + b, 0);
    return max / total < 0.5;
  });

  if (mixedElementRecords.length < 15) return hypotheses;

  const avgDistanceMixed = mixedElementRecords.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / mixedElementRecords.length;
  const avgDistanceAll = data.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / data.length;

  if (avgDistanceMixed < avgDistanceAll - 0.5) {
    hypotheses.push({
      id: generateId(),
      title: 'Balanced element mix correlates with lower distance',
      description: `Names with no single dominant element (< 50%) have average distance ${avgDistanceMixed.toFixed(2)}, compared to overall average ${avgDistanceAll.toFixed(2)}.`,
      kind: 'element_mix_vs_balance',
      config: {
        dominanceThreshold: 0.5,
        minSamples: 15,
      },
      createdAt: new Date().toISOString(),
      source: 'engine',
    });
  }

  return hypotheses;
}

function generateSystemDifferenceHypotheses(data: AnalysisRecord[]): Hypothesis[] {
  const hypotheses: Hypothesis[] = [];

  const systemGroups = new Map<string, AnalysisRecord[]>();
  for (const record of data) {
    if (!systemGroups.has(record.systemId)) {
      systemGroups.set(record.systemId, []);
    }
    systemGroups.get(record.systemId)!.push(record);
  }

  if (systemGroups.size < 2) return hypotheses;

  const systems = Array.from(systemGroups.keys());
  for (let i = 0; i < systems.length; i++) {
    for (let j = i + 1; j < systems.length; j++) {
      const sys1 = systems[i];
      const sys2 = systems[j];
      const records1 = systemGroups.get(sys1)!;
      const records2 = systemGroups.get(sys2)!;

      if (records1.length < 10 || records2.length < 10) continue;

      const avgDist1 = records1.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / records1.length;
      const avgDist2 = records2.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / records2.length;

      if (Math.abs(avgDist1 - avgDist2) > 1.0) {
        hypotheses.push({
          id: generateId(),
          title: `System ${sys1} and ${sys2} yield different balance patterns`,
          description: `System ${sys1} produces average distance ${avgDist1.toFixed(2)}, while system ${sys2} produces ${avgDist2.toFixed(2)}.`,
          kind: 'system_difference',
          config: {
            system1: sys1,
            system2: sys2,
            minDifference: 1.0,
          },
          createdAt: new Date().toISOString(),
          source: 'engine',
        });
      }
    }
  }

  return hypotheses;
}

export function evaluateHypothesis(
  hypothesis: Hypothesis,
  data: AnalysisRecord[]
): HypothesisEvaluation {
  switch (hypothesis.kind) {
    case 'letter_element_bias':
      return evaluateLetterElementBias(hypothesis, data);
    case 'name_length_vs_distance':
      return evaluateNameLength(hypothesis, data);
    case 'element_mix_vs_balance':
      return evaluateElementMix(hypothesis, data);
    case 'system_difference':
      return evaluateSystemDifference(hypothesis, data);
    default:
      return {
        hypothesisId: hypothesis.id,
        sampleSize: 0,
        supportRatio: 0,
        verdict: 'neutral',
        notes: ['Unknown hypothesis kind'],
        metrics: {},
      };
  }
}

function evaluateLetterElementBias(
  hypothesis: Hypothesis,
  data: AnalysisRecord[]
): HypothesisEvaluation {
  const { letter, element, threshold } = hypothesis.config as {
    letter: string;
    element: string;
    threshold: number;
  };

  let totalOccurrences = 0;
  let matchingOccurrences = 0;

  for (const record of data) {
    if (!record.result.letter_analysis) continue;
    
    for (const item of record.result.letter_analysis) {
      if (item.letter === letter) {
        totalOccurrences++;
        if (record.result.dominant_element === element) {
          matchingOccurrences++;
        }
      }
    }
  }

  if (totalOccurrences === 0) {
    return {
      hypothesisId: hypothesis.id,
      sampleSize: 0,
      supportRatio: 0,
      verdict: 'neutral',
      notes: [`Letter '${letter}' not found in dataset`],
      metrics: { totalOccurrences: 0, matchingOccurrences: 0 },
    };
  }

  const supportRatio = matchingOccurrences / totalOccurrences;
  const verdict = supportRatio >= 0.7 ? 'supported' : supportRatio <= 0.4 ? 'contradicted' : 'neutral';

  return {
    hypothesisId: hypothesis.id,
    sampleSize: totalOccurrences,
    supportRatio,
    verdict,
    notes: [
      `Found ${totalOccurrences} occurrences of '${letter}'`,
      `${matchingOccurrences} (${Math.round(supportRatio * 100)}%) appeared in ${element}-dominant names`,
      verdict === 'supported' ? 'Strong association confirmed' : verdict === 'contradicted' ? 'Association not supported by data' : 'Weak or mixed association',
    ],
    metrics: {
      totalOccurrences,
      matchingOccurrences,
      supportRatio,
    },
  };
}

function evaluateNameLength(
  hypothesis: Hypothesis,
  data: AnalysisRecord[]
): HypothesisEvaluation {
  const { shortThreshold, longThreshold } = hypothesis.config as {
    shortThreshold: number;
    longThreshold: number;
  };

  const shortNames = data.filter(r => r.name.length <= shortThreshold);
  const longNames = data.filter(r => r.name.length >= longThreshold);

  if (shortNames.length === 0 || longNames.length === 0) {
    return {
      hypothesisId: hypothesis.id,
      sampleSize: data.length,
      supportRatio: 0,
      verdict: 'neutral',
      notes: ['Insufficient data for comparison'],
      metrics: { shortCount: shortNames.length, longCount: longNames.length },
    };
  }

  const avgDistanceShort = shortNames.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / shortNames.length;
  const avgDistanceLong = longNames.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / longNames.length;
  const difference = Math.abs(avgDistanceShort - avgDistanceLong);

  const supportRatio = Math.min(1, difference / 2.0);
  const verdict = difference >= 1.5 ? 'supported' : difference <= 0.5 ? 'contradicted' : 'neutral';

  return {
    hypothesisId: hypothesis.id,
    sampleSize: shortNames.length + longNames.length,
    supportRatio,
    verdict,
    notes: [
      `Short names (≤${shortThreshold}): ${shortNames.length} samples, avg distance ${avgDistanceShort.toFixed(2)}`,
      `Long names (≥${longThreshold}): ${longNames.length} samples, avg distance ${avgDistanceLong.toFixed(2)}`,
      `Difference: ${difference.toFixed(2)}`,
    ],
    metrics: {
      avgDistanceShort,
      avgDistanceLong,
      difference,
      shortCount: shortNames.length,
      longCount: longNames.length,
    },
  };
}

function evaluateElementMix(
  hypothesis: Hypothesis,
  data: AnalysisRecord[]
): HypothesisEvaluation {
  const { dominanceThreshold } = hypothesis.config as { dominanceThreshold: number };

  const mixedElementRecords = data.filter(r => {
    const dist = r.result.element_distribution;
    const values = Object.values(dist);
    const max = Math.max(...values);
    const total = values.reduce((a, b) => a + b, 0);
    return max / total < dominanceThreshold;
  });

  if (mixedElementRecords.length === 0) {
    return {
      hypothesisId: hypothesis.id,
      sampleSize: 0,
      supportRatio: 0,
      verdict: 'neutral',
      notes: ['No names with mixed element distribution found'],
      metrics: {},
    };
  }

  const avgDistanceMixed = mixedElementRecords.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / mixedElementRecords.length;
  const avgDistanceAll = data.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / data.length;
  const difference = avgDistanceAll - avgDistanceMixed;

  const supportRatio = Math.min(1, Math.max(0, difference / 1.5));
  const verdict = difference >= 0.5 ? 'supported' : difference <= -0.5 ? 'contradicted' : 'neutral';

  return {
    hypothesisId: hypothesis.id,
    sampleSize: mixedElementRecords.length,
    supportRatio,
    verdict,
    notes: [
      `Mixed-element names: ${mixedElementRecords.length} samples, avg distance ${avgDistanceMixed.toFixed(2)}`,
      `All names: ${data.length} samples, avg distance ${avgDistanceAll.toFixed(2)}`,
      difference > 0 ? 'Mixed elements show better balance' : 'Mixed elements show worse balance',
    ],
    metrics: {
      avgDistanceMixed,
      avgDistanceAll,
      difference,
      mixedCount: mixedElementRecords.length,
    },
  };
}

function evaluateSystemDifference(
  hypothesis: Hypothesis,
  data: AnalysisRecord[]
): HypothesisEvaluation {
  const { system1, system2 } = hypothesis.config as { system1: string; system2: string };

  const records1 = data.filter(r => r.systemId === system1);
  const records2 = data.filter(r => r.systemId === system2);

  if (records1.length === 0 || records2.length === 0) {
    return {
      hypothesisId: hypothesis.id,
      sampleSize: 0,
      supportRatio: 0,
      verdict: 'neutral',
      notes: ['Insufficient data for both systems'],
      metrics: {},
    };
  }

  const avgDist1 = records1.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / records1.length;
  const avgDist2 = records2.reduce((sum, r) => sum + r.result.distance_from_ideal, 0) / records2.length;
  const difference = Math.abs(avgDist1 - avgDist2);

  const supportRatio = Math.min(1, difference / 2.0);
  const verdict = difference >= 1.0 ? 'supported' : difference <= 0.3 ? 'contradicted' : 'neutral';

  return {
    hypothesisId: hypothesis.id,
    sampleSize: records1.length + records2.length,
    supportRatio,
    verdict,
    notes: [
      `System ${system1}: ${records1.length} samples, avg distance ${avgDist1.toFixed(2)}`,
      `System ${system2}: ${records2.length} samples, avg distance ${avgDist2.toFixed(2)}`,
      `Difference: ${difference.toFixed(2)}`,
    ],
    metrics: {
      avgDist1,
      avgDist2,
      difference,
      count1: records1.length,
      count2: records2.length,
    },
  };
}

export function summariseEvaluations(
  evaluations: HypothesisEvaluation[]
): {
  stronglySupported: HypothesisEvaluation[];
  contradicted: HypothesisEvaluation[];
} {
  const stronglySupported = evaluations.filter(e => e.verdict === 'supported' && e.supportRatio >= 0.7);
  const contradicted = evaluations.filter(e => e.verdict === 'contradicted');

  return { stronglySupported, contradicted };
}
