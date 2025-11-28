import type { NameDataset } from '@/types/api';
import type { GroundTruthRecord } from '@/types/validation';

export interface DatasetStats {
  totalNames: number;
  uniqueNames: number;
  elementDistribution: Record<string, number>;
  avgHotCold: number;
  avgMoistDry: number;
  avgDistanceFromIdeal: number;
}

const STORAGE_KEY = "jabir_datasets";

export function normalizeArabicName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function getAllDatasets(): NameDataset[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function saveDatasets(datasets: NameDataset[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(datasets));
}

export function getDatasetById(id: string): NameDataset | undefined {
  const datasets = getAllDatasets();
  return datasets.find(d => d.id === id);
}

export function createDataset(
  label: string,
  names: string[],
  options: Partial<Omit<NameDataset, 'id' | 'label' | 'names' | 'createdAt' | 'updatedAt'>> = {}
): NameDataset {
  const now = new Date().toISOString();
  const uniqueNames = Array.from(new Set(names.map(normalizeArabicName))).filter(n => n.length > 0);
  
  const dataset: NameDataset = {
    id: `dataset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    label,
    names: uniqueNames,
    createdAt: now,
    updatedAt: now,
    tags: options.tags || [],
    source: options.source || "manual",
    systemId: options.systemId,
    description: options.description,
  };

  const datasets = getAllDatasets();
  datasets.push(dataset);
  saveDatasets(datasets);
  
  return dataset;
}

export function updateDataset(id: string, updates: Partial<Omit<NameDataset, 'id' | 'createdAt'>>): NameDataset | null {
  const datasets = getAllDatasets();
  const index = datasets.findIndex(d => d.id === id);
  
  if (index === -1) return null;
  
  const updated: NameDataset = {
    ...datasets[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  if (updates.names) {
    updated.names = Array.from(new Set(updates.names.map(normalizeArabicName))).filter(n => n.length > 0);
  }
  
  datasets[index] = updated;
  saveDatasets(datasets);
  
  return updated;
}

export function deleteDataset(id: string): boolean {
  const datasets = getAllDatasets();
  const filtered = datasets.filter(d => d.id !== id);
  
  if (filtered.length === datasets.length) return false;
  
  saveDatasets(filtered);
  return true;
}

export function duplicateDataset(id: string, newLabel: string): NameDataset | null {
  const original = getDatasetById(id);
  if (!original) return null;
  
  return createDataset(newLabel, original.names, {
    description: original.description,
    source: "manual",
    systemId: original.systemId,
    tags: [...original.tags],
  });
}

export function createDatasetFromText(text: string, label: string, systemId?: string): NameDataset {
  const lines = text.split(/[\n,،]+/).map(l => l.trim()).filter(l => l.length > 0);
  return createDataset(label, lines, {
    source: "text_import",
    systemId,
  });
}

export function searchDatasets(query: string): NameDataset[] {
  const datasets = getAllDatasets();
  const lowerQuery = query.toLowerCase();
  
  return datasets.filter(d =>
    d.label.toLowerCase().includes(lowerQuery) ||
    d.description?.toLowerCase().includes(lowerQuery) ||
    d.tags.some(t => t.toLowerCase().includes(lowerQuery)) ||
    d.names.some(n => n.includes(query))
  );
}

export function datasetToGroundTruth(dataset: NameDataset): GroundTruthRecord[] {
  if (dataset.kind !== "groundTruth" || !dataset.groundTruthData) {
    return [];
  }

  return dataset.groundTruthData.map((item, idx) => ({
    id: `${dataset.id}-gt-${idx}`,
    name: item.name,
    systemId: dataset.systemId || "balance_of_letters",
    dominantElementLabel: item.dominantElement,
    expectedHotCold: item.expectedHotCold,
    expectedWetDry: item.expectedWetDry,
    tags: dataset.tags,
  }));
}

export function getGroundTruthDatasets(): NameDataset[] {
  return getAllDatasets().filter(d => d.kind === "groundTruth");
}

