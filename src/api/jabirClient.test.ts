import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getLetterSystems, analyzeSubstance, checkHealth, JabirAPIError } from './jabirClient';
import type { LetterSystem, LetterBalanceResponse, HealthResponse } from '@/types/api';

global.fetch = vi.fn();

function mockFetch(response: unknown, status: number = 200, ok: boolean = true) {
  (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
    ok,
    status,
    statusText: ok ? 'OK' : 'Error',
    json: async () => response,
    text: async () => JSON.stringify(response),
  });
}

function mockFetchError() {
  (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
    new TypeError('Failed to fetch')
  );
}

function mockFetchTimeout() {
  (global.fetch as ReturnType<typeof vi.fn>).mockImplementationOnce(
    () => new Promise((_, reject) => {
      const error = new Error('The operation was aborted');
      error.name = 'AbortError';
      setTimeout(() => reject(error), 100);
    })
  );
}

describe('jabirClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('checkHealth', () => {
    it('should return health status on success', async () => {
      const mockResponse: HealthResponse = {
        status: 'healthy',
        service: 'mawazin-lab',
      };
      mockFetch(mockResponse);

      const result = await checkHealth();

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/health'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
    });

    it('should throw JabirAPIError on HTTP error', async () => {
      const mockResponse = { detail: 'Service unavailable' };
      mockFetch(mockResponse, 503, false);

      await expect(checkHealth()).rejects.toThrow(JabirAPIError);
      await expect(checkHealth()).rejects.toThrow('503');
    });

    it('should set errorType to HTTP_ERROR on HTTP error', async () => {
      const mockResponse = { detail: 'Service unavailable' };
      mockFetch(mockResponse, 503, false);

      try {
        await checkHealth();
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error).toBeInstanceOf(JabirAPIError);
        if (error instanceof JabirAPIError) {
          expect(error.errorType).toBe('HTTP_ERROR');
          expect(error.status).toBe(503);
        }
      }
    });
  });

  describe('getLetterSystems', () => {
    it('should return array of letter systems on success', async () => {
      const mockSystems: LetterSystem[] = [
        {
          id: 'abjad',
          name: 'Abjad System',
          description: 'Traditional Arabic letter value system',
        },
        {
          id: 'kabir',
          name: 'Al-Kabir System',
          description: 'Greater letter value system',
        },
      ];
      mockFetch(mockSystems);

      const result = await getLetterSystems();

      expect(result).toEqual(mockSystems);
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('name');
      expect(result[0]).toHaveProperty('description');
    });

    it('should return demo data on network error', async () => {
      mockFetchError();

      const result = await getLetterSystems();

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('name');
    });

    it('should return demo data on timeout error', async () => {
      mockFetchTimeout();

      const result = await getLetterSystems();

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should throw JabirAPIError on 404 (not network error)', async () => {
      const mockResponse = { detail: 'Endpoint not found' };
      mockFetch(mockResponse, 404, false);

      await expect(getLetterSystems()).rejects.toThrow(JabirAPIError);
      await expect(getLetterSystems()).rejects.toThrow('404');
    });
  });

  describe('analyzeSubstance', () => {
    it('should return analysis result on success with source: live', async () => {
      const mockResponse: LetterBalanceResponse = {
        substance_name: 'ذهب',
        system: 'abjad',
        total_numeric_value: 1010,
        letter_count: 3,
        dominant_element: 'Fire',
        nature: {
          hot_cold: {
            value: 2,
            description: 'Hot in the second degree',
          },
          wet_dry: {
            value: -1,
            description: 'Dry in the first degree',
          },
        },
        element_distribution: {
          Fire: 2,
          Air: 0,
          Water: 0,
          Earth: 1,
        },
        balance_assessment: {
          status: 'Moderately balanced',
          quality: 'Good',
          distance_from_ideal: 1.5,
        },
        letter_analysis: [],
      };
      mockFetch(mockResponse);

      const result = await analyzeSubstance('ذهب', 'abjad');

      expect(result.substance_name).toBe('ذهب');
      expect(result.dominant_element).toBe('Fire');
      expect(result.source).toBe('live');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/letter-balance'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ name: 'ذهب', system: 'abjad' }),
        })
      );
    });

    it('should return demo data on network error with source: demo', async () => {
      mockFetchError();

      const result = await analyzeSubstance('ذهب', 'abjad');

      expect(result).toBeDefined();
      expect(result.source).toBe('demo');
      expect(result.substance_name).toBeDefined();
      expect(result.dominant_element).toBeDefined();
    });

    it('should return demo data on timeout error', async () => {
      mockFetchTimeout();

      const result = await analyzeSubstance('ذهب', 'abjad');

      expect(result).toBeDefined();
      expect(result.source).toBe('demo');
    });

    it('should throw JabirAPIError on validation error (not network)', async () => {
      const mockResponse = { detail: 'Invalid substance name' };
      mockFetch(mockResponse, 400, false);

      await expect(analyzeSubstance('', 'abjad')).rejects.toThrow(JabirAPIError);
      await expect(analyzeSubstance('', 'abjad')).rejects.toThrow('400');
    });

    it('should throw JabirAPIError on server error (not network)', async () => {
      const mockResponse = { detail: 'Internal server error' };
      mockFetch(mockResponse, 500, false);

      await expect(analyzeSubstance('ذهب', 'abjad')).rejects.toThrow(JabirAPIError);
      await expect(analyzeSubstance('ذهب', 'abjad')).rejects.toThrow('500');
    });
  });

  describe('JabirAPIError', () => {
    it('should create error with message and errorType', () => {
      const error = new JabirAPIError('Test error', 'NETWORK_ERROR', 404, 'Not Found');

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('JabirAPIError');
      expect(error.message).toBe('Test error');
      expect(error.errorType).toBe('NETWORK_ERROR');
      expect(error.status).toBe(404);
      expect(error.statusText).toBe('Not Found');
    });

    it('should create error with detail', () => {
      const error = new JabirAPIError('Test error', 'HTTP_ERROR', 400, 'Bad Request', 'Invalid input');

      expect(error.detail).toBe('Invalid input');
      expect(error.errorType).toBe('HTTP_ERROR');
    });

    it('should default to UNKNOWN_ERROR if errorType not provided', () => {
      const error = new JabirAPIError('Test error');

      expect(error.errorType).toBe('UNKNOWN_ERROR');
    });
  });
});
