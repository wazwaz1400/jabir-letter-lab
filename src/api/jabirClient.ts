import type {
  HealthResponse,
  LetterSystemsResponse,
  LetterBalanceResponse,
  AnalysisRequest,
} from '@/types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

class JabirAPIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public statusText?: string
  ) {
    super(message);
    this.name = 'JabirAPIError';
  }
}

async function fetchJSON<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new JabirAPIError(
        `API request failed: ${response.statusText}`,
        response.status,
        errorText
      );
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    if (error instanceof JabirAPIError) {
      throw error;
    }
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new JabirAPIError(
        'Unable to connect to the API server. Please ensure the server is running at ' + API_BASE_URL
      );
    }
    
    throw new JabirAPIError(
      error instanceof Error ? error.message : 'An unexpected error occurred'
    );
  }
}

export async function checkHealth(): Promise<HealthResponse> {
  return fetchJSON<HealthResponse>('/health');
}

export async function getLetterSystems(): Promise<string[]> {
  const response = await fetchJSON<LetterSystemsResponse>('/api/letter-systems');
  return response.systems;
}

export async function analyzeLetterBalance(
  request: AnalysisRequest
): Promise<LetterBalanceResponse> {
  return fetchJSON<LetterBalanceResponse>('/api/letter-balance', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export { JabirAPIError };
