import type { AnalysisRecord, LetterSystem } from '@/types/api';
import type { Hypothesis, HypothesisEvaluation } from '@/types/hypothesis';
import { format } from 'date-fns';

export interface ReportConfig {
  title: string;
  titleAr?: string;
  author: string;
  includeExecutiveSummary: boolean;
  includeMethodology: boolean;
  includeRawData: boolean;
  includeVisualizations: boolean;
  includeStatistics: boolean;
  includeHypotheses: boolean;
  format: 'markdown' | 'html' | 'latex';
}

export interface ReportData {
  records: AnalysisRecord[];
  letterSystems: LetterSystem[];
  hypotheses?: Array<{ hypothesis: Hypothesis; evaluation?: HypothesisEvaluation }>;
  dateRange?: { start: string; end: string };
}

interface StatisticalSummary {
  totalAnalyses: number;
  uniqueSubstances: number;
  systemsUsed: string[];
  avgDistanceFromIdeal: number;
  elementDistribution: Record<string, number>;
  avgHotCold: number;
  avgMoistDry: number;
  mostBalanced: { name: string; distance: number } | null;
  leastBalanced: { name: string; distance: number } | null;
}

function generateStatistics(records: AnalysisRecord[]): StatisticalSummary {
  if (records.length === 0) {
    return {
      totalAnalyses: 0,
      uniqueSubstances: 0,
      systemsUsed: [],
      avgDistanceFromIdeal: 0,
      elementDistribution: {},
      avgHotCold: 0,
      avgMoistDry: 0,
      mostBalanced: null,
      leastBalanced: null,
    };
  }

  const uniqueNames = new Set(records.map(r => r.name));
  const uniqueSystems = new Set(records.map(r => r.systemId));
  
  const totalDistance = records.reduce((sum, r) => sum + r.result.distance_from_ideal, 0);
  const avgDistanceFromIdeal = totalDistance / records.length;

  const totalHotCold = records.reduce((sum, r) => sum + r.result.hot_cold_value, 0);
  const avgHotCold = totalHotCold / records.length;

  const totalMoistDry = records.reduce((sum, r) => sum + r.result.moist_dry_value, 0);
  const avgMoistDry = totalMoistDry / records.length;

  const elementCounts: Record<string, number> = {};
  records.forEach(r => {
    const elem = r.result.dominant_element;
    elementCounts[elem] = (elementCounts[elem] || 0) + 1;
  });

  const sortedByDistance = [...records].sort((a, b) => 
    a.result.distance_from_ideal - b.result.distance_from_ideal
  );

  return {
    totalAnalyses: records.length,
    uniqueSubstances: uniqueNames.size,
    systemsUsed: Array.from(uniqueSystems),
    avgDistanceFromIdeal,
    elementDistribution: elementCounts,
    avgHotCold,
    avgMoistDry,
    mostBalanced: sortedByDistance.length > 0 
      ? { name: sortedByDistance[0].name, distance: sortedByDistance[0].result.distance_from_ideal }
      : null,
    leastBalanced: sortedByDistance.length > 0
      ? { name: sortedByDistance[sortedByDistance.length - 1].name, distance: sortedByDistance[sortedByDistance.length - 1].result.distance_from_ideal }
      : null,
  };
}

function generateMarkdownReport(config: ReportConfig, data: ReportData): string {
  const stats = generateStatistics(data.records);
  const now = new Date();
  
  let report = '';

  report += `# ${config.title}\n\n`;
  if (config.titleAr) {
    report += `# ${config.titleAr}\n\n`;
  }
  
  report += `**Author:** ${config.author}\n\n`;
  report += `**Generated:** ${format(now, 'MMMM dd, yyyy HH:mm')}\n\n`;
  report += `**Analysis Period:** ${data.records.length > 0 ? format(new Date(data.records[0].timestamp), 'MMM dd, yyyy') : 'N/A'} to ${data.records.length > 0 ? format(new Date(data.records[data.records.length - 1].timestamp), 'MMM dd, yyyy') : 'N/A'}\n\n`;
  report += `---\n\n`;

  if (config.includeExecutiveSummary) {
    report += `## Executive Summary\n\n`;
    report += `This report presents an analysis of ${stats.totalAnalyses} alchemical letter balance computations performed on ${stats.uniqueSubstances} unique substances using the Jabir Letter Lab research console. `;
    report += `The analyses employed ${stats.systemsUsed.length} distinct letter system(s): ${stats.systemsUsed.join(', ')}.\n\n`;
    
    if (stats.mostBalanced) {
      report += `The most balanced substance analyzed was **${stats.mostBalanced.name}** with a distance from ideal of ${stats.mostBalanced.distance.toFixed(3)}. `;
    }
    if (stats.leastBalanced) {
      report += `The least balanced was **${stats.leastBalanced.name}** with a distance of ${stats.leastBalanced.distance.toFixed(3)}.\n\n`;
    }

    const dominantElement = Object.entries(stats.elementDistribution).sort((a, b) => b[1] - a[1])[0];
    if (dominantElement) {
      report += `The dominant element across all analyses was **${dominantElement[0]}**, appearing in ${dominantElement[1]} (${((dominantElement[1] / stats.totalAnalyses) * 100).toFixed(1)}%) of substances.\n\n`;
    }
    
    report += `---\n\n`;
  }

  if (config.includeStatistics) {
    report += `## Statistical Summary\n\n`;
    report += `### Overall Metrics\n\n`;
    report += `| Metric | Value |\n`;
    report += `|--------|-------|\n`;
    report += `| Total Analyses | ${stats.totalAnalyses} |\n`;
    report += `| Unique Substances | ${stats.uniqueSubstances} |\n`;
    report += `| Letter Systems Used | ${stats.systemsUsed.join(', ')} |\n`;
    report += `| Average Distance from Ideal | ${stats.avgDistanceFromIdeal.toFixed(3)} |\n`;
    report += `| Average Hot/Cold | ${stats.avgHotCold.toFixed(3)} |\n`;
    report += `| Average Moist/Dry | ${stats.avgMoistDry.toFixed(3)} |\n\n`;

    report += `### Element Distribution\n\n`;
    report += `| Element | Count | Percentage |\n`;
    report += `|---------|-------|------------|\n`;
    Object.entries(stats.elementDistribution)
      .sort((a, b) => b[1] - a[1])
      .forEach(([element, count]) => {
        const percentage = ((count / stats.totalAnalyses) * 100).toFixed(1);
        report += `| ${element} | ${count} | ${percentage}% |\n`;
      });
    report += `\n---\n\n`;
  }

  if (config.includeHypotheses && data.hypotheses && data.hypotheses.length > 0) {
    report += `## Hypothesis Testing Results\n\n`;
    
    const supported = data.hypotheses.filter(h => h.evaluation?.verdict === 'supported');
    const contradicted = data.hypotheses.filter(h => h.evaluation?.verdict === 'contradicted');
    const neutral = data.hypotheses.filter(h => h.evaluation?.verdict === 'neutral' || !h.evaluation);

    report += `**Summary:** ${supported.length} supported, ${contradicted.length} contradicted, ${neutral.length} neutral/untested\n\n`;

    if (supported.length > 0) {
      report += `### Supported Hypotheses\n\n`;
      supported.forEach(({ hypothesis, evaluation }) => {
        report += `#### ${hypothesis.title}\n\n`;
        report += `${hypothesis.description}\n\n`;
        if (evaluation) {
          report += `- **Sample Size:** ${evaluation.sampleSize}\n`;
          report += `- **Support Ratio:** ${(evaluation.supportRatio * 100).toFixed(1)}%\n`;
          report += `- **Findings:**\n`;
          evaluation.notes.forEach(note => {
            report += `  - ${note}\n`;
          });
        }
        report += `\n`;
      });
    }

    if (contradicted.length > 0) {
      report += `### Contradicted Hypotheses\n\n`;
      contradicted.forEach(({ hypothesis, evaluation }) => {
        report += `#### ${hypothesis.title}\n\n`;
        report += `${hypothesis.description}\n\n`;
        if (evaluation) {
          report += `- **Sample Size:** ${evaluation.sampleSize}\n`;
          report += `- **Support Ratio:** ${(evaluation.supportRatio * 100).toFixed(1)}%\n`;
          report += `- **Findings:**\n`;
          evaluation.notes.forEach(note => {
            report += `  - ${note}\n`;
          });
        }
        report += `\n`;
      });
    }
    
    report += `---\n\n`;
  }

  if (config.includeMethodology) {
    report += `## Methodology\n\n`;
    report += `### Letter Balance Theory\n\n`;
    report += `This analysis employs the traditional Jabirian letter balance (mīzān al-ḥurūf) system, a computational method attributed to the medieval alchemist Jābir ibn Ḥayyān. The system assigns elemental values (Fire, Water, Air, Earth) to Arabic letters and calculates the aggregate balance of any name or substance.\n\n`;
    
    report += `### Computational Process\n\n`;
    report += `1. **Letter Decomposition:** Each Arabic letter in the substance name is identified\n`;
    report += `2. **Elemental Assignment:** Letters are mapped to their corresponding elements based on the selected letter system\n`;
    report += `3. **Value Calculation:** Hot/Cold and Moist/Dry values are summed\n`;
    report += `4. **Normalization:** Values are normalized to a standard scale\n`;
    report += `5. **Balance Assessment:** Distance from the ideal balance point (0,0) is computed\n\n`;

    report += `### Letter Systems\n\n`;
    data.letterSystems.forEach(system => {
      report += `- **${system.name}:** ${system.description || 'Traditional Jabirian system'}\n`;
    });
    report += `\n`;

    report += `### Metrics Explained\n\n`;
    report += `- **Hot/Cold:** Ranges from -4 (extremely cold) to +4 (extremely hot)\n`;
    report += `- **Moist/Dry:** Ranges from -4 (extremely dry) to +4 (extremely moist)\n`;
    report += `- **Distance from Ideal:** Euclidean distance from perfect balance (0,0); lower values indicate better balance\n`;
    report += `- **Dominant Element:** The element with the highest representation in the substance\n\n`;

    report += `---\n\n`;
  }

  if (config.includeRawData && data.records.length > 0) {
    report += `## Analysis Records\n\n`;
    report += `| Substance | System | Hot/Cold | Moist/Dry | Distance | Dominant Element |\n`;
    report += `|-----------|--------|----------|-----------|----------|------------------|\n`;
    data.records.forEach(record => {
      report += `| ${record.name} | ${record.systemId} | ${record.result.hot_cold_value.toFixed(2)} | ${record.result.moist_dry_value.toFixed(2)} | ${record.result.distance_from_ideal.toFixed(3)} | ${record.result.dominant_element} |\n`;
    });
    report += `\n---\n\n`;
  }

  report += `## Conclusion\n\n`;
  report += `This report provides a comprehensive overview of alchemical letter balance analyses conducted using the Jabir Letter Lab. All computations are deterministic and based on traditional Jabirian letter systems. The analysis should be interpreted within the historical and theoretical context of medieval Islamic alchemy.\n\n`;
  
  report += `---\n\n`;
  report += `*Generated by Jabir Letter Lab - مختبر ميزان الحروف*\n`;
  report += `*Computational reconstruction of Jabirian theory for research purposes*\n`;

  return report;
}

function generateHTMLReport(config: ReportConfig, data: ReportData): string {
  const markdownContent = generateMarkdownReport(config, data);
  
  const html = `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${config.title}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
            line-height: 1.7;
            color: #1a1a1a;
            background: #ffffff;
            padding: 2rem;
            max-width: 900px;
            margin: 0 auto;
        }
        h1 { 
            font-size: 2.5rem; 
            margin-bottom: 0.5rem; 
            color: #2c3e50;
            border-bottom: 3px solid #3498db;
            padding-bottom: 0.5rem;
        }
        h2 { 
            font-size: 1.8rem; 
            margin-top: 2rem; 
            margin-bottom: 1rem; 
            color: #34495e;
            border-bottom: 2px solid #ecf0f1;
            padding-bottom: 0.3rem;
        }
        h3 { 
            font-size: 1.4rem; 
            margin-top: 1.5rem; 
            margin-bottom: 0.8rem; 
            color: #34495e;
        }
        h4 { 
            font-size: 1.1rem; 
            margin-top: 1rem; 
            margin-bottom: 0.5rem; 
            color: #555;
        }
        p { margin-bottom: 1rem; }
        hr { 
            border: none; 
            border-top: 1px solid #ddd; 
            margin: 2rem 0; 
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 1.5rem 0;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        th, td {
            padding: 0.75rem;
            text-align: left;
            border-bottom: 1px solid #e0e0e0;
        }
        th {
            background: #3498db;
            color: white;
            font-weight: 600;
        }
        tr:hover { background: #f8f9fa; }
        strong { color: #2c3e50; font-weight: 600; }
        ul, ol { margin-left: 2rem; margin-bottom: 1rem; }
        li { margin-bottom: 0.5rem; }
        code {
            background: #f4f4f4;
            padding: 0.2rem 0.4rem;
            border-radius: 3px;
            font-family: 'Monaco', 'Courier New', monospace;
            font-size: 0.9em;
        }
        .arabic {
            font-family: 'Amiri', 'Traditional Arabic', serif;
            direction: rtl;
            font-size: 1.1em;
        }
        .footer {
            margin-top: 3rem;
            padding-top: 2rem;
            border-top: 2px solid #ecf0f1;
            text-align: center;
            color: #7f8c8d;
            font-size: 0.9rem;
        }
        @media print {
            body { padding: 0; }
            h1 { page-break-after: avoid; }
            table { page-break-inside: avoid; }
        }
    </style>
</head>
<body>
<article>
${markdownContent
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/^# (.+)$/gm, '<h1>$1</h1>')
  .replace(/^## (.+)$/gm, '<h2>$1</h2>')
  .replace(/^### (.+)$/gm, '<h3>$1</h3>')
  .replace(/^#### (.+)$/gm, '<h4>$1</h4>')
  .replace(/^---$/gm, '<hr>')
  .replace(/^\| (.+) \|$/gm, (match) => {
    if (match.includes('---')) return '';
    return `<tr>${match.split('|').filter(Boolean).map(cell => `<td>${cell.trim()}</td>`).join('')}</tr>`;
  })
  .replace(/\n\n/g, '</p><p>')
  .replace(/^- (.+)$/gm, '<li>$1</li>')
  .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
  .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
}
</article>
<div class="footer">
    <p><em>Generated by Jabir Letter Lab - مختبر ميزان الحروف</em></p>
    <p><em>Computational reconstruction of Jabirian theory for research purposes</em></p>
</div>
</body>
</html>`;

  return html;
}

function generateLaTeXReport(config: ReportConfig, data: ReportData): string {
  const stats = generateStatistics(data.records);
  const now = new Date();
  
  let latex = `\\documentclass[11pt,a4paper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[english,arabic]{babel}
\\usepackage{arabxetex}
\\usepackage{booktabs}
\\usepackage{geometry}
\\usepackage{hyperref}
\\usepackage{graphicx}
\\geometry{margin=1in}

\\title{${config.title.replace(/_/g, '\\_')}}
\\author{${config.author.replace(/_/g, '\\_')}}
\\date{${format(now, 'MMMM dd, yyyy')}}

\\begin{document}

\\maketitle

\\begin{abstract}
This report presents an analysis of ${stats.totalAnalyses} alchemical letter balance computations performed on ${stats.uniqueSubstances} unique substances using the Jabir Letter Lab research console.
\\end{abstract}

\\section{Statistical Summary}

\\begin{table}[h]
\\centering
\\begin{tabular}{@{}ll@{}}
\\toprule
\\textbf{Metric} & \\textbf{Value} \\\\
\\midrule
Total Analyses & ${stats.totalAnalyses} \\\\
Unique Substances & ${stats.uniqueSubstances} \\\\
Average Distance from Ideal & ${stats.avgDistanceFromIdeal.toFixed(3)} \\\\
Average Hot/Cold & ${stats.avgHotCold.toFixed(3)} \\\\
Average Moist/Dry & ${stats.avgMoistDry.toFixed(3)} \\\\
\\bottomrule
\\end{tabular}
\\caption{Overall Analysis Metrics}
\\end{table}

\\section{Methodology}

This analysis employs the traditional Jabirian letter balance (mīzān al-ḥurūf) system, a computational method attributed to the medieval alchemist Jābir ibn Ḥayyān.

\\section{Conclusion}

This report provides a comprehensive overview of alchemical letter balance analyses conducted using the Jabir Letter Lab. All computations are deterministic and based on traditional Jabirian letter systems.

\\end{document}`;

  return latex;
}

export function generateReport(config: ReportConfig, data: ReportData): string {
  switch (config.format) {
    case 'html':
      return generateHTMLReport(config, data);
    case 'latex':
      return generateLaTeXReport(config, data);
    case 'markdown':
    default:
      return generateMarkdownReport(config, data);
  }
}

export function downloadReport(content: string, filename: string, format: 'markdown' | 'html' | 'latex'): void {
  const mimeTypes = {
    markdown: 'text/markdown',
    html: 'text/html',
    latex: 'application/x-latex',
  };

  const extensions = {
    markdown: '.md',
    html: '.html',
    latex: '.tex',
  };

  const blob = new Blob([content], { type: mimeTypes[format] });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}${extensions[format]}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
