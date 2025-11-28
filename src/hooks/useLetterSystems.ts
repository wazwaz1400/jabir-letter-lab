import { useState, useEffect, useCallback } from 'react';
import { getLetterSystems, JabirAPIError } from '@/api/jabirClient';
import type { LetterSystem } from '@/types/api';

interface UseLetterSystemsResult {
  systems: LetterSystem[];
  isLoading: boolean;
  isDemo: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useLetterSystems(): UseLetterSystemsResult {
  const [systems, setSystems] = useState<LetterSystem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSystems = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await getLetterSystems();
      setSystems(data);
      setIsDemo(data.length > 0 && data[0].id === 'abjad' && data.length === 2);
    } catch (err) {
      if (err instanceof JabirAPIError) {
        setError(err.message);
        setIsDemo(false);
      } else {
        setError('Failed to load letter systems. Please try again.');
        setIsDemo(false);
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
    isDemo,
    error,
    reload: fetchSystems,
  };
}

