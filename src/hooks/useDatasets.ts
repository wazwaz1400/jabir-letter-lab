import { useState, useCallback } from 'react';
import type { NameDataset } from '@/types/api';
import * as datasetLib from '@/lib/datasets';

export function useDatasets() {
  const [datasets, setDatasets] = useState<NameDataset[]>(() => datasetLib.getAllDatasets());

  const refresh = useCallback(() => {
    setDatasets(datasetLib.getAllDatasets());
  }, []);

  const createDataset = useCallback((
    label: string,
    names: string[],
    options?: Partial<Omit<NameDataset, 'id' | 'label' | 'names' | 'createdAt' | 'updatedAt'>>
  ): NameDataset => {
    const newDataset = datasetLib.createDataset(label, names, options);
    refresh();
    return newDataset;
  }, [refresh]);

  const updateDataset = useCallback((
    id: string,
    updates: Partial<Omit<NameDataset, 'id' | 'createdAt'>>
  ): NameDataset | null => {
    const updated = datasetLib.updateDataset(id, updates);
    if (updated) refresh();
    return updated;
  }, [refresh]);

  const deleteDataset = useCallback((id: string): boolean => {
    const success = datasetLib.deleteDataset(id);
    if (success) refresh();
    return success;
  }, [refresh]);

  const duplicateDataset = useCallback((id: string, newLabel: string): NameDataset | null => {
    const duplicated = datasetLib.duplicateDataset(id, newLabel);
    if (duplicated) refresh();
    return duplicated;
  }, [refresh]);

  const createFromText = useCallback((
    text: string,
    label: string,
    systemId?: string
  ): NameDataset => {
    const newDataset = datasetLib.createDatasetFromText(text, label, systemId);
    refresh();
    return newDataset;
  }, [refresh]);

  const searchDatasets = useCallback((query: string): NameDataset[] => {
    return datasetLib.searchDatasets(query);
  }, []);

  return {
    datasets,
    createDataset,
    updateDataset,
    deleteDataset,
    duplicateDataset,
    createFromText,
    searchDatasets,
    refresh,
  };
}
