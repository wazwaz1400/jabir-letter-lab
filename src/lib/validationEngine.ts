import type { GroundTruthRecord, ModelPrediction, ValidationMetrics } from '@/types/validation';

type ElementType = "fire" | "water" | "air" | "earth";

const ELEMENT_ORDER: ElementType[] = ["fire", "water", "air", "earth"];

export function computeValidationMetrics(
  groundTruth: GroundTruthRecord[],
  predictions: ModelPrediction[]
): ValidationMetrics {
  if (groundTruth.length !== predictions.length) {
    throw new Error("Ground truth and predictions must have the same length");
  }

  const sampleSize = groundTruth.length;
  
  if (sampleSize === 0) {
    return {
      sampleSize: 0,
      accuracy: 0,
      perElementPrecision: {},
      perElementRecall: {},
      macroF1: 0,
      confusionMatrix: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    };
  }

  const confusionMatrix: number[][] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];

  let correctCount = 0;
  let totalHotColdError = 0;
  let totalWetDryError = 0;
  let hotColdCount = 0;
  let wetDryCount = 0;

  for (let i = 0; i < sampleSize; i++) {
    const gt = groundTruth[i];
    const pred = predictions[i];

    const trueIdx = ELEMENT_ORDER.indexOf(gt.dominantElementLabel);
    const predIdx = ELEMENT_ORDER.indexOf(pred.dominantElementPred);

    if (trueIdx >= 0 && predIdx >= 0) {
      confusionMatrix[trueIdx][predIdx]++;
    }

    if (gt.dominantElementLabel === pred.dominantElementPred) {
      correctCount++;
    }

    if (gt.expectedHotCold !== undefined) {
      totalHotColdError += Math.abs(gt.expectedHotCold - pred.hotCold);
      hotColdCount++;
    }

    if (gt.expectedWetDry !== undefined) {
      totalWetDryError += Math.abs(gt.expectedWetDry - pred.wetDry);
      wetDryCount++;
    }
  }

  const accuracy = correctCount / sampleSize;

  const perElementPrecision: Record<string, number> = {};
  const perElementRecall: Record<string, number> = {};
  const f1Scores: number[] = [];

  for (let i = 0; i < ELEMENT_ORDER.length; i++) {
    const element = ELEMENT_ORDER[i];
    
    const truePositive = confusionMatrix[i][i];
    const predictedPositive = confusionMatrix.reduce((sum, row) => sum + row[i], 0);
    const actualPositive = confusionMatrix[i].reduce((sum, val) => sum + val, 0);

    const precision = predictedPositive > 0 ? truePositive / predictedPositive : 0;
    const recall = actualPositive > 0 ? truePositive / actualPositive : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

    perElementPrecision[element] = precision;
    perElementRecall[element] = recall;
    
    if (actualPositive > 0 || predictedPositive > 0) {
      f1Scores.push(f1);
    }
  }

  const macroF1 = f1Scores.length > 0 
    ? f1Scores.reduce((sum, f1) => sum + f1, 0) / f1Scores.length 
    : 0;

  const result: ValidationMetrics = {
    sampleSize,
    accuracy,
    perElementPrecision,
    perElementRecall,
    macroF1,
    confusionMatrix,
  };

  if (hotColdCount > 0) {
    result.meanAbsErrorHotCold = totalHotColdError / hotColdCount;
  }

  if (wetDryCount > 0) {
    result.meanAbsErrorWetDry = totalWetDryError / wetDryCount;
  }

  return result;
}

export function summarizeValidation(metrics: ValidationMetrics): string[] {
  const summary: string[] = [];

  summary.push(`Sample size: ${metrics.sampleSize}`);
  summary.push(`Overall accuracy: ${(metrics.accuracy * 100).toFixed(1)}%`);
  summary.push(`Macro-averaged F1: ${(metrics.macroF1 * 100).toFixed(1)}%`);

  const confusions = findTopConfusions(metrics.confusionMatrix);
  if (confusions.length > 0) {
    confusions.forEach(confusion => {
      summary.push(confusion);
    });
  }

  if (metrics.meanAbsErrorHotCold !== undefined) {
    summary.push(`Mean absolute error (Hot/Cold): ${metrics.meanAbsErrorHotCold.toFixed(2)}`);
  }

  if (metrics.meanAbsErrorWetDry !== undefined) {
    summary.push(`Mean absolute error (Wet/Dry): ${metrics.meanAbsErrorWetDry.toFixed(2)}`);
  }

  return summary;
}

function findTopConfusions(confusionMatrix: number[][]): string[] {
  const confusions: { from: string; to: string; count: number }[] = [];

  for (let i = 0; i < ELEMENT_ORDER.length; i++) {
    for (let j = 0; j < ELEMENT_ORDER.length; j++) {
      if (i !== j && confusionMatrix[i][j] > 0) {
        confusions.push({
          from: ELEMENT_ORDER[i],
          to: ELEMENT_ORDER[j],
          count: confusionMatrix[i][j],
        });
      }
    }
  }

  confusions.sort((a, b) => b.count - a.count);

  return confusions.slice(0, 3).map(c => 
    `${capitalize(c.from)} is often confused with ${capitalize(c.to)} (${c.count} cases)`
  );
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function exportMetricsAsJSON(metrics: ValidationMetrics): string {
  return JSON.stringify(metrics, null, 2);
}

export function exportMetricsAsMarkdown(
  metrics: ValidationMetrics,
  runName: string,
  systemName: string
): string {
  let md = `# Validation Metrics: ${runName}\n\n`;
  md += `**System:** ${systemName}\n\n`;
  md += `**Sample Size:** ${metrics.sampleSize}\n\n`;
  md += `## Overall Performance\n\n`;
  md += `- **Accuracy:** ${(metrics.accuracy * 100).toFixed(2)}%\n`;
  md += `- **Macro F1:** ${(metrics.macroF1 * 100).toFixed(2)}%\n\n`;

  md += `## Per-Element Metrics\n\n`;
  md += `| Element | Precision | Recall |\n`;
  md += `|---------|-----------|--------|\n`;
  
  ELEMENT_ORDER.forEach(element => {
    const prec = (metrics.perElementPrecision[element] * 100).toFixed(1);
    const rec = (metrics.perElementRecall[element] * 100).toFixed(1);
    md += `| ${capitalize(element)} | ${prec}% | ${rec}% |\n`;
  });

  md += `\n## Confusion Matrix\n\n`;
  md += `|        | Fire | Water | Air | Earth |\n`;
  md += `|--------|------|-------|-----|-------|\n`;
  
  ELEMENT_ORDER.forEach((element, i) => {
    md += `| ${capitalize(element)} `;
    metrics.confusionMatrix[i].forEach((count: number) => {
      md += `| ${count} `;
    });
    md += `|\n`;
  });

  if (metrics.meanAbsErrorHotCold !== undefined) {
    md += `\n## Numeric Errors\n\n`;
    md += `- **Mean Absolute Error (Hot/Cold):** ${metrics.meanAbsErrorHotCold.toFixed(3)}\n`;
  }

  if (metrics.meanAbsErrorWetDry !== undefined) {
    if (metrics.meanAbsErrorHotCold === undefined) {
      md += `\n## Numeric Errors\n\n`;
    }
    md += `- **Mean Absolute Error (Wet/Dry):** ${metrics.meanAbsErrorWetDry.toFixed(3)}\n`;
  }

  return md;
}
