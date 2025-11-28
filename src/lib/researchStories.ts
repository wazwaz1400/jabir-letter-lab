import type { AnalysisRecord } from '@/types/api';

export interface StoryEvent {
  timestamp: string;
  kind: "analysis" | "dataset" | "hypothesis" | "pipeline" | "quiz";
  title: string;
  summary: string;
}

export interface ResearchStory {
  sessionId: string;
  events: StoryEvent[];
  keyFindings: string[];
}

export function generateResearchStory(
  sessionId: string,
  analyses: AnalysisRecord[]
): ResearchStory {
  const events: StoryEvent[] = [];
  const keyFindings: string[] = [];

  if (analyses.length === 0) {
    return { sessionId, events, keyFindings: ['No analyses in this session'] };
  }

  const sortedAnalyses = [...analyses].sort((a, b) => 
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  events.push({
    timestamp: sortedAnalyses[0].timestamp,
    kind: 'analysis',
    title: 'Session started',
    summary: `First analysis: "${sortedAnalyses[0].name}" (${sortedAnalyses[0].result.dominant_element}-dominant)`,
  });

  const elementCounts = new Map<string, number>();
  for (const analysis of sortedAnalyses) {
    const elem = analysis.result.dominant_element;
    elementCounts.set(elem, (elementCounts.get(elem) || 0) + 1);
  }

  const dominantElements = Array.from(elementCounts.entries())
    .sort((a, b) => b[1] - a[1]);

  if (dominantElements.length > 0) {
    const [topElement, topCount] = dominantElements[0];
    const percentage = Math.round((topCount / sortedAnalyses.length) * 100);
    keyFindings.push(`${percentage}% of analyses were ${topElement}-dominant (${topCount}/${sortedAnalyses.length})`);
  }

  const avgDistance = sortedAnalyses.reduce((sum, a) => sum + a.result.distance_from_ideal, 0) / sortedAnalyses.length;
  const balancedCount = sortedAnalyses.filter(a => a.result.distance_from_ideal < 3).length;

  keyFindings.push(`Average distance from ideal: ${avgDistance.toFixed(2)}`);
  keyFindings.push(`${balancedCount} of ${sortedAnalyses.length} names were relatively balanced (distance < 3)`);

  if (sortedAnalyses.length >= 5) {
    const midPoint = Math.floor(sortedAnalyses.length / 2);
    const firstHalfAvg = sortedAnalyses.slice(0, midPoint)
      .reduce((sum, a) => sum + a.result.distance_from_ideal, 0) / midPoint;
    const secondHalfAvg = sortedAnalyses.slice(midPoint)
      .reduce((sum, a) => sum + a.result.distance_from_ideal, 0) / (sortedAnalyses.length - midPoint);

    if (Math.abs(firstHalfAvg - secondHalfAvg) > 1.0) {
      events.push({
        timestamp: sortedAnalyses[midPoint].timestamp,
        kind: 'analysis',
        title: 'Pattern shift detected',
        summary: `Average distance changed from ${firstHalfAvg.toFixed(2)} to ${secondHalfAvg.toFixed(2)}`,
      });
      keyFindings.push(`Pattern shift observed midway through session`);
    }
  }

  if (sortedAnalyses.length > 1) {
    events.push({
      timestamp: sortedAnalyses[sortedAnalyses.length - 1].timestamp,
      kind: 'analysis',
      title: 'Session concluded',
      summary: `Last analysis: "${sortedAnalyses[sortedAnalyses.length - 1].name}" (${sortedAnalyses[sortedAnalyses.length - 1].result.dominant_element}-dominant)`,
    });
  }

  return { sessionId, events, keyFindings };
}

export function exportStoryToMarkdown(story: ResearchStory): string {
  const lines: string[] = [];

  lines.push(`# Research Session Story`);
  lines.push(`Session ID: ${story.sessionId}`);
  lines.push(``);

  lines.push(`## Key Findings`);
  for (const finding of story.keyFindings) {
    lines.push(`- ${finding}`);
  }
  lines.push(``);

  lines.push(`## Timeline`);
  for (const event of story.events) {
    const date = new Date(event.timestamp).toLocaleString();
    lines.push(`### ${event.title}`);
    lines.push(`**Time:** ${date}`);
    lines.push(`**Type:** ${event.kind}`);
    lines.push(`${event.summary}`);
    lines.push(``);
  }

  return lines.join('\n');
}
