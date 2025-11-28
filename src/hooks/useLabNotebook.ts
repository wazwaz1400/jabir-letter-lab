import { useState, useEffect, useCallback } from 'react';

const NOTEBOOK_STORAGE_KEY = 'jabir-lab-notebook';
const SESSION_NAME_STORAGE_KEY = 'jabir-session-name';

interface NotebookData {
  content: string;
  sessionName: string;
  lastModified: string;
}

interface UseLabNotebookResult {
  content: string;
  sessionName: string;
  lastModified: string | null;
  updateContent: (newContent: string) => void;
  updateSessionName: (name: string) => void;
  clearNotebook: () => void;
  insertText: (text: string) => void;
}

function loadNotebookFromStorage(): NotebookData {
  try {
    const stored = localStorage.getItem(NOTEBOOK_STORAGE_KEY);
    if (!stored) {
      return {
        content: '',
        sessionName: `Session ${new Date().toLocaleDateString()}`,
        lastModified: new Date().toISOString()
      };
    }
    
    const parsed = JSON.parse(stored);
    return {
      content: parsed.content || '',
      sessionName: parsed.sessionName || `Session ${new Date().toLocaleDateString()}`,
      lastModified: parsed.lastModified || new Date().toISOString()
    };
  } catch (error) {
    console.warn('Failed to load notebook from localStorage:', error);
    return {
      content: '',
      sessionName: `Session ${new Date().toLocaleDateString()}`,
      lastModified: new Date().toISOString()
    };
  }
}

function saveNotebookToStorage(data: NotebookData): void {
  try {
    localStorage.setItem(NOTEBOOK_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to save notebook to localStorage:', error);
  }
}

export function useLabNotebook(): UseLabNotebookResult {
  const [notebookData, setNotebookData] = useState<NotebookData>(() => loadNotebookFromStorage());

  useEffect(() => {
    saveNotebookToStorage(notebookData);
  }, [notebookData]);

  const updateContent = useCallback((newContent: string) => {
    setNotebookData(prev => ({
      ...prev,
      content: newContent,
      lastModified: new Date().toISOString()
    }));
  }, []);

  const updateSessionName = useCallback((name: string) => {
    setNotebookData(prev => ({
      ...prev,
      sessionName: name,
      lastModified: new Date().toISOString()
    }));
  }, []);

  const clearNotebook = useCallback(() => {
    setNotebookData({
      content: '',
      sessionName: `Session ${new Date().toLocaleDateString()}`,
      lastModified: new Date().toISOString()
    });
  }, []);

  const insertText = useCallback((text: string) => {
    setNotebookData(prev => ({
      ...prev,
      content: prev.content ? `${prev.content}\n\n${text}` : text,
      lastModified: new Date().toISOString()
    }));
  }, []);

  return {
    content: notebookData.content,
    sessionName: notebookData.sessionName,
    lastModified: notebookData.lastModified,
    updateContent,
    updateSessionName,
    clearNotebook,
    insertText
  };
}
