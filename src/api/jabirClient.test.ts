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
    new TypeError('Network request failed')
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

    it('should throw JabirAPIError on network error', async () => {
      mockFetchError();

      await expect(getLetterSystems()).rejects.toThrow(JabirAPIError);
      await expect(getLetterSystems()).rejects.toThrow(/Unable to connect/);
    });

    it('should throw JabirAPIError on 404', async () => {
      const mockResponse = { detail: 'Endpoint not found' };
      mockFetch(mockResponse, 404, false);

      await expect(getLetterSystems()).rejects.toThrow(JabirAPIError);
      await expect(getLetterSystems()).rejects.toThrow('404');
    });
  });

  describe('analyzeSubstance', () => {
    it('should return analysis result on success', async () => {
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

      expect(result).toEqual(mockResponse);
      expect(result.substance_name).toBe('ذهب');
      expect(result.dominant_element).toBe('Fire');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/letter-balance'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ name: 'ذهب', system: 'abjad' }),
        })
      );
    });

    it('should throw JabirAPIError on validation error', async () => {
      const mockResponse = { detail: 'Invalid substance name' };
      mockFetch(mockResponse, 400, false);

      await expect(analyzeSubstance('', 'abjad')).rejects.toThrow(JabirAPIError);
      await expect(analyzeSubstance('', 'abjad')).rejects.toThrow('400');
    });

    it('should throw JabirAPIError on server error', async () => {
      const mockResponse = { detail: 'Internal server error' };
      mockFetch(mockResponse, 500, false);

      await expect(analyzeSubstance('ذهب', 'abjad')).rejects.toThrow(JabirAPIError);
      await expect(analyzeSubstance('ذهب', 'abjad')).rejects.toThrow('500');
    });

    it('should throw JabirAPIError on network timeout', async () => {
      mockFetchTimeout();

      await expect(analyzeSubstance('ذهب', 'abjad')).rejects.toThrow(JabirAPIError);
      await expect(analyzeSubstance('ذهب', 'abjad')).rejects.toThrow(/timeout/);
    });
  });

  describe('JabirAPIError', () => {
    it('should create error with message and status', () => {
      const error = new JabirAPIError('Test error', 404, 'Not Found');

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('JabirAPIError');
      expect(error.message).toBe('Test error');
      expect(error.status).toBe(404);
      expect(error.statusText).toBe('Not Found');
    });

    it('should create error with detail', () => {
      const error = new JabirAPIError('Test error', 400, 'Bad Request', 'Invalid input');

      expect(error.detail).toBe('Invalid input');
    });
  });
});
