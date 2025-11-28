import { useState, useEffect } from 'react';
import type { HypothesisTag } from '@/types/api';

const HYPOTHESES_STORAGE_KEY = 'jabir-lab-hypotheses';
const RECORD_HYPOTHESES_KEY = 'jabir-lab-record-hypotheses';
const WORKSPACE_HYPOTHESES_KEY = 'jabir-lab-workspace-hypotheses';

export function useHypotheses() {
  const [allTags, setAllTags] = useState<HypothesisTag[]>([]);
  const [recordTagMap, setRecordTagMap] = useState<Record<string, string[]>>({});
  const [workspaceTagMap, setWorkspaceTagMap] = useState<Record<string, string[]>>({});

  useEffect(() => {
    try {
      const storedTags = localStorage.getItem(HYPOTHESES_STORAGE_KEY);
      if (storedTags) {
        setAllTags(JSON.parse(storedTags));
      }

      const storedRecordTags = localStorage.getItem(RECORD_HYPOTHESES_KEY);
      if (storedRecordTags) {
        setRecordTagMap(JSON.parse(storedRecordTags));
      }

      const storedWorkspaceTags = localStorage.getItem(WORKSPACE_HYPOTHESES_KEY);
      if (storedWorkspaceTags) {
        setWorkspaceTagMap(JSON.parse(storedWorkspaceTags));
      }
    } catch (error) {
      console.error('Failed to load hypotheses from localStorage:', error);
    }
  }, []);

  const saveTags = (tags: HypothesisTag[]) => {
    try {
      localStorage.setItem(HYPOTHESES_STORAGE_KEY, JSON.stringify(tags));
      setAllTags(tags);
    } catch (error) {
      console.error('Failed to save hypotheses to localStorage:', error);
    }
  };

  const saveRecordTagMap = (map: Record<string, string[]>) => {
    try {
      localStorage.setItem(RECORD_HYPOTHESES_KEY, JSON.stringify(map));
      setRecordTagMap(map);
    } catch (error) {
      console.error('Failed to save record tag map to localStorage:', error);
    }
  };

  const saveWorkspaceTagMap = (map: Record<string, string[]>) => {
    try {
      localStorage.setItem(WORKSPACE_HYPOTHESES_KEY, JSON.stringify(map));
      setWorkspaceTagMap(map);
    } catch (error) {
      console.error('Failed to save workspace tag map to localStorage:', error);
    }
  };

  const createTag = (label: string, description?: string, color?: string): HypothesisTag => {
    const newTag: HypothesisTag = {
      id: `hyp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      label,
      description,
      color: color || generateTagColor(label),
    };
    saveTags([...allTags, newTag]);
    return newTag;
  };

  const updateTag = (id: string, updates: Partial<Omit<HypothesisTag, 'id'>>) => {
    const updatedTags = allTags.map(tag =>
      tag.id === id ? { ...tag, ...updates } : tag
    );
    saveTags(updatedTags);
  };

  const deleteTag = (id: string) => {
    const updatedTags = allTags.filter(tag => tag.id !== id);
    saveTags(updatedTags);

    const newRecordMap = { ...recordTagMap };
    Object.keys(newRecordMap).forEach(recordId => {
      newRecordMap[recordId] = newRecordMap[recordId].filter(tagId => tagId !== id);
    });
    saveRecordTagMap(newRecordMap);

    const newWorkspaceMap = { ...workspaceTagMap };
    Object.keys(newWorkspaceMap).forEach(rowId => {
      newWorkspaceMap[rowId] = newWorkspaceMap[rowId].filter(tagId => tagId !== id);
    });
    saveWorkspaceTagMap(newWorkspaceMap);
  };

  const attachTagToRecord = (recordId: string, tagId: string) => {
    const currentTags = recordTagMap[recordId] || [];
    if (!currentTags.includes(tagId)) {
      const updated = { ...recordTagMap, [recordId]: [...currentTags, tagId] };
      saveRecordTagMap(updated);
    }
  };

  const detachTagFromRecord = (recordId: string, tagId: string) => {
    const currentTags = recordTagMap[recordId] || [];
    const updated = { ...recordTagMap, [recordId]: currentTags.filter(id => id !== tagId) };
    saveRecordTagMap(updated);
  };

  const attachTagToWorkspaceRow = (rowId: string, tagId: string) => {
    const currentTags = workspaceTagMap[rowId] || [];
    if (!currentTags.includes(tagId)) {
      const updated = { ...workspaceTagMap, [rowId]: [...currentTags, tagId] };
      saveWorkspaceTagMap(updated);
    }
  };

  const detachTagFromWorkspaceRow = (rowId: string, tagId: string) => {
    const currentTags = workspaceTagMap[rowId] || [];
    const updated = { ...workspaceTagMap, [rowId]: currentTags.filter(id => id !== tagId) };
    saveWorkspaceTagMap(updated);
  };

  const getRecordTags = (recordId: string): HypothesisTag[] => {
    const tagIds = recordTagMap[recordId] || [];
    return allTags.filter(tag => tagIds.includes(tag.id));
  };

  const getWorkspaceRowTags = (rowId: string): HypothesisTag[] => {
    const tagIds = workspaceTagMap[rowId] || [];
    return allTags.filter(tag => tagIds.includes(tag.id));
  };

  const getTagById = (id: string): HypothesisTag | undefined => {
    return allTags.find(tag => tag.id === id);
  };

  return {
    allTags,
    createTag,
    updateTag,
    deleteTag,
    attachTagToRecord,
    detachTagFromRecord,
    attachTagToWorkspaceRow,
    detachTagFromWorkspaceRow,
    getRecordTags,
    getWorkspaceRowTags,
    getTagById,
  };
}

function generateTagColor(label: string): string {
  const colors = [
    'oklch(0.65 0.15 75)',
    'oklch(0.6 0.2 150)',
    'oklch(0.55 0.18 200)',
    'oklch(0.6 0.16 280)',
    'oklch(0.62 0.17 330)',
    'oklch(0.64 0.19 40)',
  ];
  const hash = label.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}
