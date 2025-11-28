import type { AnalysisRecord } from '@/types/api';

export function exportHistoryAsJSON(records: AnalysisRecord[]): string {
  return JSON.stringify(records, null, 2);
}

export function exportHistoryAsCSV(records: AnalysisRecord[]): string {
  const headers = [
    'timestamp',
    'name',
    'systemId',
    'dominantElement',
    'hotColdValue',
    'wetDryValue',
    'distanceFromIdeal',
    'source',
    'tags',
    'notesSummary'
  ];

  const rows = records.map(record => {
    const { result, timestamp, name, systemId, source, tags, notes } = record;
    
    return [
      timestamp,
      name,
      systemId,
      result.dominant_element,
      result.nature.hot_cold.value.toString(),
      result.nature.wet_dry.value.toString(),
      result.balance_assessment.distance_from_ideal.toFixed(2),
      source,
      tags?.join('; ') || '',
      notes ? notes.substring(0, 50).replace(/[\n\r]/g, ' ') : ''
    ].map(field => `"${field.replace(/"/g, '""')}"`).join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export async function copyToClipboard(text: string): Promise<void> {
  if (!navigator.clipboard) {
    throw new Error('Clipboard API not available');
  }
  await navigator.clipboard.writeText(text);
}
