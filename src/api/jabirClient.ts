import type {
  HealthResponse,
  LetterSystem,
  LetterBalanceResponse,
  AnalysisRequest,
  ErrorDetail,
  ErrorType,
} from '@/types/api';
import { getDemoLetterSystems, getDemoLetterBalance } from './demoData';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const DEFAULT_TIMEOUT = 8000;
const USE_DEMO_FALLBACK = true;

export class JabirAPIError extends Error {
  public errorType: ErrorType;

  constructor(
    message: string,
    errorType: ErrorType = 'UNKNOWN_ERROR',
    public status?: number,
    public statusText?: string,
    public detail?: string
  ) {
    super(message);
    this.name = 'JabirAPIError';
    this.errorType = errorType;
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
        'HTTP_ERROR',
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
        'HTTP_ERROR',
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
          `Request timeout after ${timeout}ms - server may be unavailable`,
          'TIMEOUT_ERROR'
        );
      }

      if (error.message.includes('fetch') || error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
        throw new JabirAPIError(
          `Unable to connect to the API server at ${API_BASE_URL}. Please ensure the backend is running.`,
          'NETWORK_ERROR'
        );
      }

      throw new JabirAPIError(error.message, 'UNKNOWN_ERROR');
    }

    throw new JabirAPIError('An unexpected error occurred', 'UNKNOWN_ERROR');
  }
}

export async function checkHealth(): Promise<HealthResponse> {
  return request<HealthResponse>('/health');
}

export async function getLetterSystems(): Promise<LetterSystem[]> {
  if (USE_DEMO_FALLBACK) {
    try {
      return await request<LetterSystem[]>('/api/letter-systems');
    } catch (error) {
      if (error instanceof JabirAPIError && (error.errorType === 'NETWORK_ERROR' || error.errorType === 'TIMEOUT_ERROR')) {
        console.warn('API unavailable, using demo data for letter systems');
        return getDemoLetterSystems();
      }
      throw error;
    }
  }
  return request<LetterSystem[]>('/api/letter-systems');
}

export async function analyzeSubstance(
  name: string,
  system: string
): Promise<LetterBalanceResponse> {
  const requestBody: AnalysisRequest = { name, system };
  
  if (USE_DEMO_FALLBACK) {
    try {
      const result = await request<LetterBalanceResponse>('/api/letter-balance', {
        method: 'POST',
        body: JSON.stringify(requestBody),
      });
      return { ...result, source: 'live' };
    } catch (error) {
      if (error instanceof JabirAPIError && (error.errorType === 'NETWORK_ERROR' || error.errorType === 'TIMEOUT_ERROR')) {
        console.warn(`API unavailable, using demo data for substance: ${name}`);
        return getDemoLetterBalance(name);
      }
      throw error;
    }
  }
  
  const result = await request<LetterBalanceResponse>('/api/letter-balance', {
    method: 'POST',
    body: JSON.stringify(requestBody),
  });
  return { ...result, source: 'live' };
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

export function isDemoModeEnabled(): boolean {
  return USE_DEMO_FALLBACK;
}
