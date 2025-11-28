import { useState, useEffect } from 'react';
import { getLetterSystems, JabirAPIError } from '@/api/jabirClient';

interface UseLetterSystemsResult {
  systems: string[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useLetterSystems(): UseLetterSystemsResult {
  const [systems, setSystems] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSystems = async () => {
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
  };

  useEffect(() => {
    fetchSystems();
  }, []);

  return {
    systems,
    isLoading,
    error,
    refetch: fetchSystems,
  };
}
