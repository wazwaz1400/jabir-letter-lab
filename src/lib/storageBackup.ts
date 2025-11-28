import type { WorkspaceBackup, ImportResult, ResearchSession, AnalysisRecord, HypothesisTag } from '@/types/api';

const BACKUP_VERSION = '1.0.0';

export function exportFullState(): string {
  const backup: WorkspaceBackup = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    sessions: loadSessions(),
    history: loadHistory(),
    hypothesisTags: loadHypothesisTags(),
    preferences: loadPreferences()
  };
  
  return JSON.stringify(backup, null, 2);
}

export function importFullState(jsonString: string): ImportResult {
  const result: ImportResult = {
    success: false,
    sessionsImported: 0,
    recordsImported: 0,
    tagsImported: 0,
    errors: []
  };
  
  try {
    const backup: WorkspaceBackup = JSON.parse(jsonString);
    
    if (!backup.version || !backup.exportedAt) {
      result.errors.push('Invalid backup format: missing version or exportedAt');
      return result;
    }
    
    if (backup.sessions && Array.isArray(backup.sessions)) {
      try {
        saveSessions(backup.sessions);
        result.sessionsImported = backup.sessions.length;
      } catch (error) {
        result.errors.push(`Failed to import sessions: ${error}`);
      }
    }
    
    if (backup.history && Array.isArray(backup.history)) {
      try {
        saveHistory(backup.history);
        result.recordsImported = backup.history.length;
      } catch (error) {
        result.errors.push(`Failed to import history: ${error}`);
      }
    }
    
    if (backup.hypothesisTags && Array.isArray(backup.hypothesisTags)) {
      try {
        saveHypothesisTags(backup.hypothesisTags);
        result.tagsImported = backup.hypothesisTags.length;
      } catch (error) {
        result.errors.push(`Failed to import hypothesis tags: ${error}`);
      }
    }
    
    if (backup.preferences) {
      try {
        savePreferences(backup.preferences);
      } catch (error) {
        result.errors.push(`Failed to import preferences: ${error}`);
      }
    }
    
    result.success = result.errors.length === 0;
    return result;
    
  } catch (error) {
    result.errors.push(`Failed to parse backup file: ${error}`);
    return result;
  }
}

function loadSessions(): ResearchSession[] {
  try {
    const stored = localStorage.getItem('jabir-research-sessions');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function loadHistory(): AnalysisRecord[] {
  try {
    const stored = localStorage.getItem('jabir-analysis-history');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function loadHypothesisTags(): HypothesisTag[] {
  try {
    const stored = localStorage.getItem('jabir-hypothesis-tags');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function loadPreferences(): Record<string, any> {
  try {
    const theme = localStorage.getItem('jabir-theme');
    const preferences: Record<string, any> = {};
    
    if (theme) {
      preferences.theme = theme;
    }
    
    return preferences;
  } catch {
    return {};
  }
}

function saveSessions(sessions: ResearchSession[]): void {
  localStorage.setItem('jabir-research-sessions', JSON.stringify(sessions));
}

function saveHistory(history: AnalysisRecord[]): void {
  localStorage.setItem('jabir-analysis-history', JSON.stringify(history));
}

function saveHypothesisTags(tags: HypothesisTag[]): void {
  localStorage.setItem('jabir-hypothesis-tags', JSON.stringify(tags));
}

function savePreferences(preferences: Record<string, any>): void {
  if (preferences.theme) {
    localStorage.setItem('jabir-theme', preferences.theme);
  }
}

export function downloadBackup(): void {
  const backup = exportFullState();
  const blob = new Blob([backup], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jabirlab-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
