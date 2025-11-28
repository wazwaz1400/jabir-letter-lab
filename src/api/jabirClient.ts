import type {
  HealthResponse,
  LetterSystem,
  LetterBalanceResponse,
  AnalysisRequest,
  ErrorDetail,
} from '@/types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const DEFAULT_TIMEOUT = 10000;

export class JabirAPIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public statusText?: string,
    public detail?: string
  ) {
    super(message);
    this.name = 'JabirAPIError';
    Object.setPrototypeOf(this, JabirAPIError.prototype);
  }
}

async function request<T>(
  path: string,
  options?: RequestInit,
  timeout: number = DEFAULT_TIMEOUT
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      let errorDetail: string | undefined;

      try {
        const errorBody = await response.json() as ErrorDetail;
        if (errorBody.detail) {
          errorDetail = errorBody.detail;
          errorMessage = `${errorMessage} - ${errorDetail}`;
        }
      } catch {
        const errorText = await response.text().catch(() => '');
        if (errorText) {
          errorDetail = errorText;
          errorMessage = `${errorMessage} - ${errorText}`;
        }
      }

      throw new JabirAPIError(
        errorMessage,
        response.status,
        response.statusText,
        errorDetail
      );
    }

    try {
      const data = await response.json();
      return data as T;
    } catch (parseError) {
      throw new JabirAPIError(
        'Failed to parse JSON response from server',
        response.status,
        'Invalid JSON'
      );
    }
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof JabirAPIError) {
      throw error;
    }

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new JabirAPIError(
          `Request timeout after ${timeout}ms - server may be unavailable`
        );
      }

      if (error.message.includes('fetch') || error.message.includes('NetworkError')) {
        throw new JabirAPIError(
          `Unable to connect to the API server at ${API_BASE_URL}. Please ensure the backend is running.`
        );
      }

      throw new JabirAPIError(error.message);
    }

    throw new JabirAPIError('An unexpected error occurred');
  }
}

export async function checkHealth(): Promise<HealthResponse> {
  return request<HealthResponse>('/health');
}

export async function getLetterSystems(): Promise<LetterSystem[]> {
  return request<LetterSystem[]>('/api/letter-systems');
}

export async function analyzeSubstance(
  name: string,
  system: string
): Promise<LetterBalanceResponse> {
  const requestBody: AnalysisRequest = { name, system };
  return request<LetterBalanceResponse>('/api/letter-balance', {
    method: 'POST',
    body: JSON.stringify(requestBody),
  });
}
