import { useState, useEffect, useCallback } from 'react';
import { getLetterSystems, JabirAPIError } from '@/api/jabirClient';
import type { LetterSystem } from '@/types/api';

interface UseLetterSystemsResult {
  systems: LetterSystem[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useLetterSystems(): UseLetterSystemsResult {
  const [systems, setSystems] = useState<LetterSystem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSystems = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await getLetterSystems();
      setSystems(data);
    } catch (err) {
      if (err instanceof JabirAPIError) {
        setError(err.message);
      } else {
        setError('Failed to load letter systems. Please try again.');
      }
      setSystems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSystems();
  }, [fetchSystems]);

  return {
    systems,
    isLoading,
    error,
    reload: fetchSystems,
  };
}
