export interface AnalysisParams {
  name?: string;
  system?: string;
}

export function parseAnalysisParams(): AnalysisParams {
  if (typeof window === 'undefined') return {};
  
  const searchParams = new URLSearchParams(window.location.search);
  
  return {
    name: searchParams.get('name') || undefined,
    system: searchParams.get('system') || undefined,
  };
}

export function setAnalysisParams(params: AnalysisParams): void {
  if (typeof window === 'undefined') return;
  
  const url = new URL(window.location.href);
  
  if (params.name) {
    url.searchParams.set('name', params.name);
  } else {
    url.searchParams.delete('name');
  }
  
  if (params.system) {
    url.searchParams.set('system', params.system);
  } else {
    url.searchParams.delete('system');
  }
  
  window.history.replaceState({}, '', url);
}

export function clearAnalysisParams(): void {
  if (typeof window === 'undefined') return;
  
  const url = new URL(window.location.href);
  url.searchParams.delete('name');
  url.searchParams.delete('system');
  
  window.history.replaceState({}, '', url);
}

export function validateAnalysisParams(
  params: AnalysisParams, 
  validSystems: string[]
): { valid: boolean; error?: string } {
  if (!params.name || !params.system) {
    return { valid: false, error: 'Missing required parameters' };
  }
  
  if (params.name.trim().length === 0) {
    return { valid: false, error: 'Substance name cannot be empty' };
  }
  
  if (!validSystems.includes(params.system)) {
    return { valid: false, error: `Invalid system "${params.system}"` };
  }
  
  return { valid: true };
}
