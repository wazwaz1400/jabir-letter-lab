import { useState, useEffect, useCallback } from 'react';
import type { KnowledgeMap, ConceptNode, AnalysisRecord } from '@/types/api';
import { createDefaultMap, generateNodeId, enrichMapWithRecords } from '@/lib/knowledgeMaps';

const STORAGE_KEY = 'jabir-knowledge-maps';

function generateMapId(): string {
  return `map-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function loadMapsFromStorage(): KnowledgeMap[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const defaultMap = {
        ...createDefaultMap(),
        id: generateMapId(),
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString()
      };
      return [defaultMap];
    }
    
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to load knowledge maps from localStorage:', error);
    return [];
  }
}

function saveMapsToStorage(maps: KnowledgeMap[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(maps));
  } catch (error) {
    console.warn('Failed to save knowledge maps to localStorage:', error);
  }
}

export function useKnowledgeMaps(records: AnalysisRecord[]) {
  const [maps, setMaps] = useState<KnowledgeMap[]>(() => loadMapsFromStorage());
  const [activeMapId, setActiveMapId] = useState<string | null>(() => 
    loadMapsFromStorage()[0]?.id || null
  );

  useEffect(() => {
    saveMapsToStorage(maps);
  }, [maps]);

  const activeMap = maps.find(m => m.id === activeMapId) || maps[0] || null;

  const enrichedActiveMap = activeMap ? enrichMapWithRecords(activeMap, records) : null;

  const addMap = useCallback((map: Omit<KnowledgeMap, 'id' | 'createdAt' | 'lastModified'>) => {
    const now = new Date().toISOString();
    const newMap: KnowledgeMap = {
      ...map,
      id: generateMapId(),
      createdAt: now,
      lastModified: now
    };
    setMaps(prev => [...prev, newMap]);
    return newMap;
  }, []);

  const updateMap = useCallback((id: string, updates: Partial<KnowledgeMap>) => {
    setMaps(prev =>
      prev.map(m =>
        m.id === id
          ? { ...m, ...updates, lastModified: new Date().toISOString() }
          : m
      )
    );
  }, []);

  const deleteMap = useCallback((id: string) => {
    setMaps(prev => prev.filter(m => m.id !== id));
    if (activeMapId === id) {
      const remaining = maps.filter(m => m.id !== id);
      setActiveMapId(remaining[0]?.id || null);
    }
  }, [activeMapId, maps]);

  const addNode = useCallback((mapId: string, node: Omit<ConceptNode, 'id'>) => {
    setMaps(prev =>
      prev.map(m => {
        if (m.id !== mapId) return m;
        
        const newNode: ConceptNode = {
          ...node,
          id: generateNodeId()
        };
        
        return {
          ...m,
          nodes: [...m.nodes, newNode],
          lastModified: new Date().toISOString()
        };
      })
    );
  }, []);

  const updateNode = useCallback((mapId: string, nodeId: string, updates: Partial<ConceptNode>) => {
    setMaps(prev =>
      prev.map(m => {
        if (m.id !== mapId) return m;
        
        return {
          ...m,
          nodes: m.nodes.map(n => (n.id === nodeId ? { ...n, ...updates } : n)),
          lastModified: new Date().toISOString()
        };
      })
    );
  }, []);

  const deleteNode = useCallback((mapId: string, nodeId: string) => {
    setMaps(prev =>
      prev.map(m => {
        if (m.id !== mapId) return m;
        
        return {
          ...m,
          nodes: m.nodes.filter(n => n.id !== nodeId),
          lastModified: new Date().toISOString()
        };
      })
    );
  }, []);

  return {
    maps,
    activeMap: enrichedActiveMap,
    activeMapId,
    setActiveMapId,
    addMap,
    updateMap,
    deleteMap,
    addNode,
    updateNode,
    deleteNode
  };
}
